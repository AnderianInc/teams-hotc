import { it, expect } from 'vitest';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const secret = process.env.LOVABLE_CRON_SECRET;
const run = url && key && secret ? it : it.skip;

run('managed service reminder callbacks authenticate and never send outside Tuesday 09:00 Pacific', async () => {
  const call = (credential: string) => fetch(`${url}/functions/v1/service-weekly-planning`, {
    method: 'POST', headers: { apikey: key || '', Authorization: `Bearer ${credential}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'remind', scheduled: true }),
  });
  expect((await call('invalid')).status).toBe(401);
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const value = (type: string) => parts.find(p => p.type === type)?.value;
  // Avoid sending any live messages if this test is run at the actual delivery time.
  if (value('weekday') === 'Tue' && value('hour') === '09' && value('minute') === '00') return;
  const response = await call(secret || '');
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ skipped: 'Reminder not due' });
});