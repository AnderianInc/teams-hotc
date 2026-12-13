import { afterAll, describe, expect, it } from 'vitest';
const url = process.env.ORG_TEST_URL;
const key = process.env.ORG_TEST_KEY;
const token = process.env.ORG_TEST_TOKEN;
const suite = url && key && token ? describe : describe.skip;
suite('organogram database safeguards', () => {
  const ids: string[] = [];
  async function call(path: string, method = 'POST', body?: unknown, signedIn = true) {
    return fetch(`${url}/rest/v1/${path}`, { method, headers: { apikey: key!, ...(signedIn ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type': 'application/json', Prefer: 'return=representation' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  }
  async function create(parent: string | null, above: string | null = null) {
    const r = await call('rpc/save_org_position', 'POST', { _id: null, _title: 'QA Integration Role', _parent_id: parent, _profile_id: null, _team_id: null, _above_id: above });
    expect(r.ok).toBe(true);
    const id = await r.json() as string; ids.push(id); return id;
  }
  afterAll(async () => { for (const id of ids.reverse()) expect((await call(`org_positions?id=eq.${id}`, 'DELETE')).ok).toBe(true); });
  it('creates a vacant role at any level and atomically inserts above it', async () => {
    const root = await create(null);
    const child = await create(root);
    const above = await create(null, root);
    const r = await call(`org_positions?id=in.(${root},${child},${above})`, 'GET');
    const rows = await r.json() as { id: string; parent_id: string | null; profile_id: string | null }[];
    expect(rows.find(r => r.id === root)?.parent_id).toBe(above);
    expect(rows.find(r => r.id === child)?.parent_id).toBe(root);
    expect(rows.find(r => r.id === above)?.parent_id).toBe(null);
    expect(rows.every(r => r.profile_id === null)).toBe(true);
  });
  it('rejects circular reporting relationships on direct writes', async () => {
    const [root, child] = ids;
    const r = await call(`org_positions?id=eq.${root}`, 'PATCH', { parent_id: child });
    expect(r.ok).toBe(false);
    expect((await r.json()).message).toContain('descendants');
  });
  it('deleting a parent preserves its direct reports', async () => {
    const [root, child] = ids;
    expect((await call(`org_positions?id=eq.${root}`, 'DELETE')).ok).toBe(true);
    const r = await call(`org_positions?id=eq.${child}`, 'GET');
    expect((await r.json())[0].parent_id).toBe(null);
  });
  it('rejects signed-out creation and chart reads', async () => {
    expect((await call('rpc/save_org_position', 'POST', { _id: null, _title: 'Unauthorized Role', _parent_id: null, _profile_id: null, _team_id: null, _above_id: null }, false)).ok).toBe(false);
    expect((await call('rpc/organogram_chart', 'POST', {}, false)).ok).toBe(false);
  });
});
