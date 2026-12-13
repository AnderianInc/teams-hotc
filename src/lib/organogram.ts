export type OrgRole = { id: string; title: string; parent_id: string | null; team_id: string | null; x: number | null; y: number | null; full_name: string | null; profile_id?: string | null };

export function reportingBranch(roles: Pick<OrgRole, 'id' | 'parent_id'>[], root: string): Set<string> {
  const branch = new Set<string>([root]);
  const queue = [root];
  for (let i = 0; i < queue.length; i++) {
    for (const role of roles) {
      if (role.parent_id === queue[i] && !branch.has(role.id)) {
        branch.add(role.id);
        queue.push(role.id);
      }
    }
  }
  return branch;
}

export function moveBranch(positions: Map<string, { x: number; y: number }>, root: string, destination: { x: number; y: number }) {
  const origin = positions.get(root);
  if (!origin) return new Map<string, { x: number; y: number }>();
  return new Map([...positions].map(([id, position]) => [id, {
    x: position.x + destination.x - origin.x,
    y: position.y + destination.y - origin.y,
  }]));
}

export function canReportTo(roles: Pick<OrgRole, 'id' | 'parent_id'>[], id: string, parent: string | null): boolean {
  const seen = new Set<string>([id]);
  let current = parent;
  while (current) {
    if (seen.has(current)) return false;
    seen.add(current);
    current = roles.find(r => r.id === current)?.parent_id ?? null;
  }
  return true;
}

export function layoutRoles(roles: OrgRole[]) {
  const positions = new Map<string, { x: number; y: number }>();
  const seen = new Set<string>();
  let nextLeaf = 0;
  const visit = (role: OrgRole, depth: number): number => {
    if (seen.has(role.id)) return nextLeaf * 300;
    seen.add(role.id);
    const children = roles.filter(r => r.parent_id === role.id && !seen.has(r.id));
    const xs = children.map(r => visit(r, depth + 1));
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : nextLeaf++ * 300;
    positions.set(role.id, { x, y: depth * 190 });
    return x;
  };
  roles.filter(r => !r.parent_id || !roles.some(p => p.id === r.parent_id)).forEach(r => { visit(r, 0); nextLeaf += 0.3; });
  roles.filter(r => !seen.has(r.id)).forEach(r => visit(r, 0));
  return positions;
}
