import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { upcomingSunday, reminderDue } from '../_shared/servicePlanning.ts';
import { render } from '../_shared/eventWorkflow.ts';

const schema = z.object({ action: z.enum(['generate', 'remind', 'preview']), scheduled: z.boolean().optional() }).strict();
const escape = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'POST required' }, 405);
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { action, scheduled } = parsed.data;
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const anon = Deno.env.get('SUPABASE_ANON_KEY');
    if (!url || !key || !anon) throw new Error('Service configuration unavailable');
    const sb = createClient(url, key);
    if (scheduled) {
      const denied = authenticateCronRequest(req);
      if (denied) return json({ error: 'Unauthorized schedule' }, denied.status);
    } else {
      const token = req.headers.get('Authorization')?.replace(/^Bearer /, '');
      if (!token) return json({ error: 'Sign in required' }, 401);
      const client = createClient(url, anon);
      const { data, error } = await client.auth.getUser(token);
      if (error || !data.user) return json({ error: 'Invalid session' }, 401);
      const { data: admin, error: roleError } = await sb.from('user_roles').select('id').eq('user_id', data.user.id).eq('role', 'admin').maybeSingle();
      if (roleError || !admin) return json({ error: 'Admin access required' }, 403);
    }
    const { data: setting, error: settingError } = await sb.from('app_settings').select('value').eq('key', 'service_automation').single();
    if (settingError) throw settingError;
    const settings = setting.value;
    const now = new Date();
    const localDate = new Intl.DateTimeFormat('en-CA', { timeZone: settings.timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
    const sunday = upcomingSunday(localDate);
    if (action === 'generate') {
      if (scheduled && !settings.enabled) return json({ skipped: 'Automatic drafts disabled' });
      const { data: template, error: templateError } = await sb.from('service_templates').select('id,default_start_time').eq('id', settings.default_template_id).eq('is_active', true).single();
      if (templateError) throw templateError;
      let created = 0;
      for (let week = 0; week < Math.min(12, Math.max(1, settings.weeks_ahead)); week++) {
        const d = new Date(`${sunday}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + week * 7);
        const date = d.toISOString().slice(0, 10);
        // Any manually-created service for that Sunday wins over automation.
        const { data: existing, error } = await sb.from('service_instances').select('id').eq('service_date', date).limit(1);
        if (error) throw error;
        if (existing?.length) continue;
        const { error: createError } = await sb.rpc('create_service_draft', { _date: date, _template_id: template.id, _copy_notes: true, _copy_people: false, _copy_songs: false });
        if (createError && !createError.message.includes('already exists')) throw createError;
        if (!createError) created++;
      }
      return json({ created });
    }
    const { data: steps, error: stepsError } = await sb.from('event_workflow_steps').select('*,email_templates(*)').eq('event_id', settings.event_id).eq('channel', 'email').eq('active', true).order('order_index');
    if (stepsError) throw stepsError;
    const step = steps?.[0];
    if (!step?.email_templates) throw new Error('Configure the service reminder workflow and email template');
    if (scheduled && (!settings.reminder_enabled || !reminderDue(now, settings.timezone, step, sunday))) return json({ skipped: 'Reminder not due' });
    const { data: services, error: servicesError } = await sb.from('service_instances').select('*').eq('service_date', sunday).order('start_time');
    if (servicesError) throw servicesError;
    const readiness: string[] = [];
    for (const service of services || []) {
      const { data: slots, error } = await sb.from('service_instance_slots').select('id,team_id,is_song_slot,song_items,teams(name),service_slot_assignments(status)').eq('instance_id', service.id);
      if (error) throw error;
      const teams = new Map<string, { filled: number; total: number }>();
      for (const slot of slots || []) {
        const name = slot.teams?.name || 'Unassigned team';
        const count = teams.get(name) || { filled: 0, total: 0 };
        count.total++;
        if (slot.service_slot_assignments.some(a => a.status !== 'declined') && (!slot.is_song_slot || (Array.isArray(slot.song_items) && slot.song_items.length > 0))) count.filled++;
        teams.set(name, count);
      }
      readiness.push(`${service.title}: ${Array.from(teams).map(([name, count]) => `${name} ${count.filled}/${count.total}`).join(' · ') || 'No slots planned'}`);
    }
    const status = !services?.length ? 'missing' : services.every(s => s.status === 'published') ? 'published' : 'draft';
    const context = { date: sunday, status, readiness: escape(readiness.join('\n') || 'No service plan has been created.'), service_url: services?.[0] ? `https://teams.hotc.life/admin/order-of-service/${services[0].id}` : 'https://teams.hotc.life/admin?tab=order-of-service' };
    if (action === 'preview') return json({ sunday, status, readiness, settings, template: step.email_templates.slug });
    const { data: roles, error: rolesError } = await sb.from('user_roles').select('user_id').eq('role', 'admin');
    if (rolesError) throw rolesError;
    const ids = [...new Set((roles || []).map(r => r.user_id))];
    if (!ids.length) return json({ sent: 0 });
    const { data: admins, error: adminsError } = await sb.from('profiles').select('user_id,full_name,email,do_not_contact').in('user_id', ids);
    if (adminsError) throw adminsError;
    let sent = 0;
    for (const admin of admins || []) {
      if (!admin.email || admin.do_not_contact) continue;
      const { data: unsub, error: unsubError } = await sb.from('email_unsubscribes').select('unsubscribed_at').eq('email', admin.email.toLowerCase()).maybeSingle();
      if (unsubError) throw unsubError;
      if (unsub?.unsubscribed_at) continue;
      const { error: insertError } = await sb.from('service_reminder_deliveries').upsert({ service_date: sunday, recipient_id: admin.user_id }, { onConflict: 'service_date,recipient_id', ignoreDuplicates: true });
      if (insertError) throw insertError;
      const { data: claim, error: claimError } = await sb.from('service_reminder_deliveries').update({ status: 'sending', updated_at: now.toISOString() }).eq('service_date', sunday).eq('recipient_id', admin.user_id).in('status', ['pending', 'failed']).select('id').maybeSingle();
      if (claimError) throw claimError;
      if (!claim) continue;
      const ctx = { ...context, first_name: escape(admin.full_name.split(' ')[0]) };
      const { data: result, error } = await sb.functions.invoke('send-email', { body: { to: admin.email, to_name: admin.full_name, subject: render(step.email_templates.subject, ctx, true), html: render(step.email_templates.body_html, ctx) } });
      const failure = error?.message || result?.error;
      const { error: logError } = await sb.from('service_reminder_deliveries').update({ status: failure ? 'failed' : 'sent', error: failure || null, sent_at: failure ? null : new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', claim.id);
      if (logError) throw logError;
      if (failure) throw new Error(failure);
      sent++;
    }
    return json({ sent, sunday });
  } catch (error) {
    console.error('Weekly service planning failed:', error);
    return json({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});