import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useTemplates, useInvalidateOoS } from '@/hooks/useOrderOfService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { toast } from 'sonner';
import { Save, CalendarPlus } from 'lucide-react';

type Settings = { enabled: boolean; default_template_id: string; weeks_ahead: number; reminder_enabled: boolean; timezone: string; event_id?: string };
export default function ServiceAutomationSettings() {
  const { data: templates = [] } = useTemplates();
  const invalidate = useInvalidateOoS();
  const [settings, setSettings] = useState<Settings | null>(null);
  const { data, refetch } = useQuery({ queryKey: ['service-automation'], queryFn: async () => {
    const { data, error } = await supabase.from('app_settings').select('value').eq('key', 'service_automation').single();
    if (error) throw error;
    return data.value as unknown as Settings;
  } });
  useEffect(() => { if (data) setSettings(data); }, [data]);
  const save = useMutation({ mutationFn: async () => {
    if (!settings) return;
    const { error } = await supabase.rpc('save_service_automation', { _settings: settings });
    if (error) throw error;
  }, onSuccess: () => { refetch(); invalidate(); toast.success('Weekly settings saved'); }, onError: (e: Error) => toast.error(e.message) });
  const generate = useMutation({ mutationFn: async () => {
    const { data, error } = await supabase.functions.invoke('service-weekly-planning', { body: { action: 'generate' } });
    if (error) throw new Error(error instanceof FunctionsHttpError ? await error.context.text() : error.message);
    return data;
  }, onSuccess: data => { invalidate(); toast.success(`${data.created} draft(s) created; existing services kept`); }, onError: (e: Error) => toast.error(e.message) });
  if (!settings) return <p className="text-muted-foreground">Loading weekly settings…</p>;
  return <div className="max-w-xl space-y-5 py-4">
    <div className="flex items-center justify-between gap-4"><Label htmlFor="auto-drafts">Monday 06:00 UTC · Automatic drafts</Label><Switch id="auto-drafts" checked={settings.enabled} onCheckedChange={enabled => setSettings({ ...settings, enabled })} /></div>
    <Label>Default template<Select value={settings.default_template_id} onValueChange={default_template_id => setSettings({ ...settings, default_template_id })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{templates.filter(t => t.is_active).map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></Label>
    <Label>Weeks ahead<Input type="number" min={1} max={12} value={settings.weeks_ahead} onChange={e => setSettings({ ...settings, weeks_ahead: Number(e.target.value) })} /></Label>
    <div className="flex items-center justify-between gap-4"><Label htmlFor="service-reminders">Tuesday 09:00 · Admin email reminder</Label><Switch id="service-reminders" checked={settings.reminder_enabled} onCheckedChange={reminder_enabled => setSettings({ ...settings, reminder_enabled })} /></div>
    <Label>Reminder timezone<Select value={settings.timezone} onValueChange={timezone => setSettings({ ...settings, timezone })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Europe/London">UK — Europe/London</SelectItem><SelectItem value="America/Los_Angeles">Pacific — Los Angeles</SelectItem></SelectContent></Select></Label>
    <div className="flex flex-wrap gap-2"><Button onClick={() => save.mutate()} disabled={save.isPending || !Number.isInteger(settings.weeks_ahead) || settings.weeks_ahead < 1 || settings.weeks_ahead > 12}><Save className="h-4 w-4 mr-2" />Save settings</Button><Button variant="outline" onClick={() => generate.mutate()} disabled={generate.isPending}><CalendarPlus className="h-4 w-4 mr-2" />Generate drafts now</Button></div>
    {settings.event_id && <Button variant="link" asChild><a href="/admin?tab=events">Reminder workflow & email templates</a></Button>}
  </div>;
}