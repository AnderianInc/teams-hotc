import { describe, expect, it } from 'vitest';
import { canReportTo, layoutRoles, reportingBranch, moveBranch, type OrgRole } from '@/lib/organogram';
const role = (id: string, parent_id: string | null): OrgRole => ({ id, parent_id, title: id, team_id: null, full_name: null, x: null, y: null });
const roles = [role('pastor', null), role('director', 'pastor'), role('coordinator', 'director'), role('other', null)];
describe('organogram reporting', () => {
  it('moves every descendant with its supervisor, preserving spacing and leaving other branches alone', () => {
    const branch = reportingBranch(roles, 'pastor');
    expect([...branch]).toEqual(['pastor', 'director', 'coordinator']);
    const all = new Map([['pastor', { x: 0, y: 0 }], ['director', { x: 50, y: 190 }], ['coordinator', { x: 80, y: 380 }], ['other', { x: 600, y: 0 }]]);
    const snapshot = new Map([...all].filter(([id]) => branch.has(id)));
    const moved = moveBranch(snapshot, 'pastor', { x: 100, y: -20 });
    expect(moved.get('pastor')).toEqual({ x: 100, y: -20 });
    expect(moved.get('director')).toEqual({ x: 150, y: 170 });
    expect(moved.get('coordinator')).toEqual({ x: 180, y: 360 });
    expect(moved.has('other')).toBe(false);
    expect(all.get('director')).toEqual({ x: 50, y: 190 });
    expect(moveBranch(snapshot, 'pastor', { x: 200, y: 0 }).get('coordinator')).toEqual({ x: 280, y: 380 });
  });
  it('moves a leaf without moving its supervisor or siblings', () => {
    expect([...reportingBranch(roles, 'coordinator')]).toEqual(['coordinator']);
  });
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
