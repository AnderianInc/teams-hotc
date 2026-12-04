export function upcomingSunday(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
}

export function reminderDue(now: Date, timezone: string, step: { offset_minutes: number; send_at_local_time: string | null }, sunday: string): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const get = (type: string) => parts.find(p => p.type === type)?.value || '';
  const localDate = `${get('year')}-${get('month')}-${get('day')}`;
  const target = new Date(`${sunday}T12:00:00Z`);
  target.setUTCMinutes(target.getUTCMinutes() + step.offset_minutes);
  return localDate === target.toISOString().slice(0, 10) && `${get('hour')}:${get('minute')}` === (step.send_at_local_time || '').slice(0, 5);
}

export function canPlanSlot(admin: boolean, status: string, teamId: string | null, leadTeamIds: string[]): boolean {
  return admin || (status === 'draft' && teamId !== null && leadTeamIds.includes(teamId));
}