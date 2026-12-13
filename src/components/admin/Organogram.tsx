import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ReactFlow, Background, Controls, Handle, Position, useNodesState, useNodesInitialized, useReactFlow, type Node, type NodeProps, type ReactFlowInstance } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { TableRowActions } from "@/components/ui/table-row-actions";
import { Network, Plus, LayoutGrid, UserRound, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { canReportTo, layoutRoles, reportingBranch, moveBranch, type OrgRole } from "@/lib/organogram";

type Action = "above" | "below" | "edit" | "delete";
type RoleNode = Node<{ role: OrgRole; team: string; editable: boolean; action: (role: OrgRole, action: Action) => void }, "role">;
function RoleCard({ data, selected }: NodeProps<RoleNode>) {
  const { role, editable, action } = data;
  return <div className={`group w-[250px] rounded-xl border bg-card text-card-foreground shadow-sm ${selected ? 'ring-2 ring-primary' : ''}`} data-testid={`org-role-${role.id}`}>
    <Handle type="target" position={Position.Top} isConnectable={editable} aria-label={`Reports-to connection for ${role.title}`} />
    <div className="flex items-center gap-2 border-b bg-primary/5 px-3 py-2 rounded-t-xl">
      <Network className="h-4 w-4 shrink-0 text-primary" /><p className="flex-1 text-sm font-semibold break-words">{role.title}</p>
      {editable && <div className="nodrag nopan"><TableRowActions label={role.title} actions={[
        { label: 'Add role above', onSelect: () => action(role, 'above') },
        { label: 'Add role below', onSelect: () => action(role, 'below') },
        { label: 'Edit role', onSelect: () => action(role, 'edit') },
        { label: 'Delete role', destructive: true, onSelect: () => action(role, 'delete') },
      ]} /></div>}
    </div>
    <div className="flex gap-2 items-center px-3 py-3"><UserRound className="h-5 w-5 shrink-0 text-muted-foreground" /><div className="min-w-0 flex-1"><p className="text-sm break-words">{role.full_name || 'Vacant — not yet assigned'}</p>{data.team && <p className="text-xs text-muted-foreground mt-1 break-words">{data.team}</p>}</div>{editable && <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />}</div>
    <Handle type="source" position={Position.Bottom} isConnectable={editable} aria-label={`Direct reports connection for ${role.title}`} />
  </div>;
}
const nodeTypes = { role: RoleCard };
const EMPTY_ROLES: OrgRole[] = [];
const EMPTY_NAMES: { id: string; name: string }[] = [];
const EMPTY_PEOPLE: { id: string; full_name: string }[] = [];
function InitialFit({ signature }: { signature: string }) {
  const initialized = useNodesInitialized();
  const { fitView } = useReactFlow();
  useEffect(() => { if (initialized) fitView({ padding: 0.25, maxZoom: 1 }); }, [initialized, signature, fitView]);
  return null;
}
type Editor = { mode: 'new' | 'above' | 'below' | 'edit'; anchor?: OrgRole };

export default function Organogram() {
  const { isAdmin, isLoading: authLoading } = useAuth();
  const qc = useQueryClient();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [deleting, setDeleting] = useState<OrgRole | null>(null);
  const [flow, setFlow] = useState<ReactFlowInstance<RoleNode> | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<RoleNode>([]);
  const dragPositions = useRef(new Map<string, { x: number; y: number }>());
  const { data: roles = EMPTY_ROLES, isLoading, error } = useQuery({
    queryKey: ['organogram', isAdmin], enabled: !authLoading,
    queryFn: async () => {
      if (isAdmin) {
        const { data, error } = await supabase.from('org_positions').select('id,title,parent_id,profile_id,team_id,x,y,created_at').order('created_at');
        if (error) throw error;
        return data.map(r => ({ ...r, full_name: null })) as OrgRole[];
      }
      const { data, error } = await supabase.rpc('organogram_chart');
      if (error) throw error;
      return data as OrgRole[];
    },
  });
  const { data: people = EMPTY_PEOPLE } = useQuery({ queryKey: ['organogram-people'], enabled: isAdmin, queryFn: async () => {
    const { data, error } = await supabase.from('profiles').select('id,full_name').order('full_name');
    if (error) throw error;
    return data;
  }});
  const { data: teams = EMPTY_NAMES } = useQuery({ queryKey: ['org-teams-public'], queryFn: async () => {
    const { data, error } = await supabase.from('teams').select('id,name').order('name');
    if (error) throw error;
    return data;
  }});
  const invalidate = () => qc.invalidateQueries({ queryKey: ['organogram'] });
  const change = useMutation({ mutationFn: async ({ id, patch }: { id: string; patch: { parent_id?: string | null; x?: number; y?: number } }) => {
    const { error } = await supabase.from('org_positions').update(patch).eq('id', id).select('id').single();
    if (error) throw error;
  }, onSuccess: invalidate, onError: (e: Error) => { toast.error(e.message); invalidate(); } });
  const saveBranch = useMutation({ mutationFn: async ({ positions, root, parent }: { positions: Map<string, { x: number; y: number }>; root: string; parent?: string }) => {
    const results = await Promise.all([...positions].map(async ([id, position]) => {
      const patch = id === root && parent ? { ...position, parent_id: parent } : position;
      const { error } = await supabase.from('org_positions').update(patch).eq('id', id).select('id').single();
      return error;
    }));
    const error = results.find(Boolean);
    if (error) throw error;
  }, onSuccess: (_, { parent }) => { invalidate(); if (parent) toast.success('Reporting line updated'); }, onError: (e: Error) => { toast.error(e.message); invalidate(); } });
  const save = useMutation({ mutationFn: async (values: { title: string; parent: string; person: string; team: string }) => {
    const { data, error } = await supabase.rpc('save_org_position', {
      _id: editor?.mode === 'edit' ? editor.anchor.id : null,
      _title: values.title, _parent_id: values.parent || null, _profile_id: values.person || null, _team_id: values.team || null,
      _above_id: editor?.mode === 'above' ? editor.anchor.id : null,
    });
    if (error) throw error;
    return data;
  }, onSuccess: () => { invalidate(); setEditor(null); toast.success('Role saved'); }, onError: (e: Error) => toast.error(e.message) });
  const remove = useMutation({ mutationFn: async (id: string) => {
    const { error } = await supabase.from('org_positions').delete().eq('id', id).select('id').single();
    if (error) throw error;
  }, onSuccess: () => { invalidate(); setDeleting(null); toast.success('Role deleted; direct reports are now top-level roles'); }, onError: (e: Error) => toast.error(e.message) });
  const arrange = useMutation({ mutationFn: async () => {
    const positions = layoutRoles(roles);
    for (const [id, position] of positions) {
      const { error } = await supabase.from('org_positions').update(position).eq('id', id).select('id').single();
      if (error) throw error;
    }
  }, onSuccess: () => { invalidate(); toast.success('Chart arranged'); }, onError: (e: Error) => { invalidate(); toast.error(e.message); } });
  const action = (role: OrgRole, mode: Action) => mode === 'delete' ? setDeleting(role) : setEditor({ mode, anchor: role });
  useEffect(() => {
    const positions = layoutRoles(roles);
    setNodes(previous => roles.map(role => ({ ...previous.find(n => n.id === role.id), id: role.id, type: 'role', initialWidth: 250, initialHeight: 128, position: role.x !== null && role.y !== null ? { x: role.x, y: role.y } : positions.get(role.id),
      data: { role: { ...role, full_name: isAdmin ? people.find(p => p.id === role.profile_id)?.full_name ?? null : role.full_name }, team: teams.find(t => t.id === role.team_id)?.name ?? '', editable: isAdmin, action } })));
  }, [roles, people, teams, isAdmin]);
  const edges = useMemo(() => roles.filter(r => r.parent_id && roles.some(p => p.id === r.parent_id)).map(r => ({ id: `${r.parent_id}-${r.id}`, source: r.parent_id, target: r.id, type: 'smoothstep', zIndex: -1, style: { stroke: 'hsl(var(--primary))', strokeWidth: 2 } })), [roles]);
  const reparent = (id: string, parent: string) => {
    if (!canReportTo(roles, id, parent)) { toast.error('A role cannot report to itself or one of its descendants'); return; }
    change.mutate({ id, patch: { parent_id: parent } }, { onSuccess: () => toast.success('Reporting line updated') });
  };
  return <section className="space-y-3 min-w-0">
    <div className="flex flex-wrap justify-between items-center gap-3"><div><h2 className="text-xl font-display font-semibold">Organogram</h2><p className="text-sm text-muted-foreground">{roles.length} roles · {roles.filter(r => isAdmin ? r.profile_id : r.full_name).length} filled</p></div><div className="flex gap-2 flex-wrap">
      <Button variant="outline" size="sm" onClick={() => flow?.fitView({ padding: 0.25, maxZoom: 1 })}>Fit chart</Button>
      {isAdmin && <><Button variant="outline" size="sm" disabled={arrange.isPending || !roles.length} onClick={() => arrange.mutate()}><LayoutGrid className="h-4 w-4 mr-2" />Auto-arrange</Button><Button size="sm" onClick={() => setEditor({ mode: 'new' })}><Plus className="h-4 w-4 mr-2" />Add role</Button></>}
    </div></div>
    <p className="text-sm text-muted-foreground">{isAdmin ? 'Drag a role to move it and everyone beneath it together; drop it onto another role to change who it reports to. Use the dots to add roles above or below. You can also connect the bottom dot of a supervisor to the top dot of a direct report.' : 'Explore our leadership structure. Drag the background to pan, or use the zoom controls.'}</p>
    {error ? <p className="text-destructive" role="alert">Unable to load the chart: {error.message}</p> : isLoading || authLoading ? <p>Loading organogram…</p> : <div className="relative h-[min(72dvh,850px)] min-h-[400px] w-full overflow-hidden rounded-xl border bg-muted/30" data-testid="organogram-canvas" style={{ '--xy-background-color': 'hsl(var(--muted) / 0.3)', '--xy-controls-button-background-color': 'hsl(var(--card))', '--xy-controls-button-color': 'hsl(var(--foreground))' } as React.CSSProperties}>
      <ReactFlow<RoleNode> nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onInit={setFlow} fitView fitViewOptions={{ padding: 0.3, maxZoom: 1 }} minZoom={0.15} maxZoom={1.8} nodesDraggable={isAdmin} nodesConnectable={isAdmin} elementsSelectable={isAdmin} deleteKeyCode={null} zoomOnScroll zoomOnPinch panOnDrag preventScrolling
        onConnect={c => isAdmin && reparent(c.target, c.source)} isValidConnection={c => isAdmin && canReportTo(roles, c.target, c.source)}
        onNodeDragStart={(_, node) => {
          if (!isAdmin) return;
          const branch = reportingBranch(roles, node.id);
          dragPositions.current = new Map((flow?.getNodes() ?? nodes).filter(n => branch.has(n.id)).map(n => [n.id, { ...n.position }]));
        }}
        onNodeDrag={(_, node) => {
          if (!isAdmin) return;
          const positions = moveBranch(dragPositions.current, node.id, node.position);
          setNodes(current => current.map(n => positions.has(n.id) ? { ...n, position: positions.get(n.id) } : n));
        }}
        onNodeDragStop={(_, node) => {
          if (!isAdmin) return;
          const positions = moveBranch(dragPositions.current, node.id, node.position);
          const target = (flow?.getNodes() ?? nodes).find(n => !positions.has(n.id) && Math.abs(n.position.x - node.position.x) < 110 && Math.abs(n.position.y - node.position.y) < 75);
          setNodes(current => current.map(n => positions.has(n.id) ? { ...n, position: positions.get(n.id) } : n));
          saveBranch.mutate({ positions, root: node.id, parent: target?.id });
          dragPositions.current = new Map();
        }}>
        <InitialFit signature={roles.map(r => r.id).join(',')} /><Background gap={24} color="hsl(var(--border))" /><Controls showInteractive={false} />
      </ReactFlow>
      {!roles.length && <div className="absolute inset-0 flex items-center justify-center pointer-events-none"><div className="text-center p-6"><Network className="h-10 w-10 mx-auto text-primary mb-3" /><p className="font-semibold">Start with any role</p><p className="text-sm text-muted-foreground">Build up or down as your community grows.</p></div></div>}
    </div>}
    {editor && <RoleEditor key={`${editor.mode}-${editor.anchor?.id}`} editor={editor} roles={roles} people={people} teams={teams} pending={save.isPending} onClose={() => setEditor(null)} onSave={v => save.mutate(v)} />}
    <Dialog open={!!deleting} onOpenChange={o => !o && !remove.isPending && setDeleting(null)}><DialogContent><DialogHeader><DialogTitle>Delete {deleting?.title}?</DialogTitle></DialogHeader><p className="text-sm text-muted-foreground">Only this role is removed. Its direct reports become top-level roles, and the assigned person's directory record and account are unchanged.</p><DialogFooter><Button variant="outline" disabled={remove.isPending} onClick={() => setDeleting(null)}>Cancel</Button><Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>Delete role</Button></DialogFooter></DialogContent></Dialog>
  </section>;
}

function RoleEditor({ editor, roles, people, teams, pending, onClose, onSave }: { editor: Editor; roles: OrgRole[]; people: { id: string; full_name: string }[]; teams: { id: string; name: string }[]; pending: boolean; onClose: () => void; onSave: (v: { title: string; parent: string; person: string; team: string }) => void }) {
  const [title, setTitle] = useState(editor.mode === 'edit' ? editor.anchor.title : '');
  const [parent, setParent] = useState(editor.mode === 'below' ? editor.anchor.id : editor.anchor?.parent_id || '');
  const [person, setPerson] = useState(editor.mode === 'edit' ? editor.anchor.profile_id || '' : '');
  const [team, setTeam] = useState(editor.anchor?.team_id || '');
  const heading = editor.mode === 'edit' ? 'Edit role' : editor.mode === 'above' ? `Add role above ${editor.anchor.title}` : editor.mode === 'below' ? `Add role below ${editor.anchor.title}` : 'Add role';
  const selectClass = 'flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm';
  return <Dialog open onOpenChange={o => !o && !pending && onClose()}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{heading}</DialogTitle></DialogHeader><form className="space-y-4" onSubmit={e => { e.preventDefault(); if (title.trim()) onSave({ title: title.trim(), parent, person, team }); }}>
    <div className="space-y-1"><Label htmlFor="org-role-title">Role title</Label><Input id="org-role-title" autoFocus maxLength={160} value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g. Community Care Director" /></div>
    {editor.mode === 'above' ? <p className="text-sm text-muted-foreground">This role takes {editor.anchor.title}'s current place in the hierarchy. {editor.anchor.title} will report to it.</p> : <div className="space-y-1"><Label htmlFor="org-role-parent">Reports to</Label><select id="org-role-parent" className={selectClass} value={parent} onChange={e => setParent(e.target.value)}><option value="">Top-level — no supervisor</option>{roles.filter(r => editor.mode !== 'edit' || canReportTo(roles, editor.anchor.id, r.id)).map(r => <option key={r.id} value={r.id}>{r.title}</option>)}</select></div>}
    <div className="space-y-1"><Label htmlFor="org-role-person">Assigned person</Label><select id="org-role-person" className={selectClass} value={person} onChange={e => setPerson(e.target.value)}><option value="">Vacant — assign later</option>{people.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select></div>
    <div className="space-y-1"><Label htmlFor="org-role-team">Department / Team</Label><select id="org-role-team" className={selectClass} value={team} onChange={e => setTeam(e.target.value)}><option value="">No department</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
    <p className="text-xs text-muted-foreground">Chart roles describe responsibilities. They do not grant app permissions or change a person's account.</p>
    <DialogFooter><Button variant="outline" type="button" disabled={pending} onClick={onClose}>Cancel</Button><Button type="submit" disabled={pending || !title.trim()}>{pending ? 'Saving…' : 'Save role'}</Button></DialogFooter>
  </form></DialogContent></Dialog>;
}
