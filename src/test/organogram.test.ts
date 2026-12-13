import { describe, expect, it } from 'vitest';
import { canReportTo, layoutRoles, type OrgRole } from '@/lib/organogram';
const role = (id: string, parent_id: string | null): OrgRole => ({ id, parent_id, title: id, team_id: null, full_name: null, x: null, y: null });
const roles = [role('pastor', null), role('director', 'pastor'), role('coordinator', 'director'), role('other', null)];
describe('organogram reporting', () => {
  it('prevents reporting to yourself', () => expect(canReportTo(roles, 'pastor', 'pastor')).toBe(false));
  it('prevents reporting to a descendant', () => expect(canReportTo(roles, 'pastor', 'coordinator')).toBe(false));
  it('allows moving under another branch', () => expect(canReportTo(roles, 'director', 'other')).toBe(true));
  it('allows a role to become top-level', () => expect(canReportTo(roles, 'director', null)).toBe(true));
  it('places supervisors above their direct reports', () => {
    const p = layoutRoles(roles);
    expect(p.get('pastor').y).toBeLessThan(p.get('director').y);
    expect(p.get('director').y).toBeLessThan(p.get('coordinator').y);
  });
});
