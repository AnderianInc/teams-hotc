import { describe, it, expect } from 'vitest';
import { canPlanSlot, reminderDue, upcomingSunday } from '../../supabase/functions/_shared/servicePlanning';

describe('Collaborative service planning', () => {
  it('targets the upcoming Sunday for Monday automatic drafts', () => {
    expect(upcomingSunday('2026-12-07')).toBe('2026-12-13');
  });
  it('allows a team lead to edit only their own draft slots', () => {
    expect(canPlanSlot(false, 'draft', 'worship', ['worship'])).toBe(true);
    expect(canPlanSlot(false, 'draft', 'ushers', ['worship'])).toBe(false);
  });
  it('freezes team changes after publication', () => {
    expect(canPlanSlot(false, 'published', 'worship', ['worship'])).toBe(false);
  });
  it('keeps full admin control after publication', () => {
    expect(canPlanSlot(true, 'published', 'ushers', [])).toBe(true);
  });
  it('sends the Tuesday 09:00 reminder in UK winter time', () => {
    const step = { offset_minutes: -7200, send_at_local_time: '09:00:00' };
    expect(reminderDue(new Date('2026-12-08T09:00:00Z'), 'Europe/London', step, '2026-12-13')).toBe(true);
    expect(reminderDue(new Date('2026-12-08T08:00:00Z'), 'Europe/London', step, '2026-12-13')).toBe(false);
  });
  it('keeps Tuesday 09:00 across British summer time', () => {
    expect(reminderDue(new Date('2026-07-07T08:00:00Z'), 'Europe/London', { offset_minutes: -7200, send_at_local_time: '09:00' }, '2026-07-12')).toBe(true);
  });
  it('supports Tuesday 09:00 Pacific reminders', () => {
    expect(reminderDue(new Date('2026-12-08T17:00:00Z'), 'America/Los_Angeles', { offset_minutes: -7200, send_at_local_time: '09:00' }, '2026-12-13')).toBe(true);
  });
});