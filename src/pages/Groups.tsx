import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { TableRowActions } from "@/components/ui/table-row-actions";
import { PersonPicker, GroupPerson } from "@/components/groups/PersonPicker";
import { affinityCategorySchema, capacityState, childLevel, eligibleLeaders, GroupLevel, groupNameSchema, groupLevels, associationParents, formationPrompts, structuralChildren, nextLifeGroupName } from "@/lib/groups";
import { toast } from "sonner";
import { Plus, ChevronRight, UsersRound, Pencil, Search, AlertTriangle, ChevronLeft, Trash2 } from "lucide-react";

type LifeGroup = Tables<"life_groups">;
type AffinityGroup = Tables<"affinity_groups">;
type Editor = { kind: "life" | "affinity"; group?: LifeGroup | AffinityGroup; parent?: LifeGroup; level?: GroupLevel; childrenToAssociate?: LifeGroup[] };
type Access = { id: string; kind: string; can_manage: boolean; can_appoint: boolean; leader_name: string | null };
async function allRows<T>(fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const rows: T[] = [];
  for (let from = 0; ; from += 500) { const { data, error } = await fetchPage(from, from + 499); if (error) throw new Error(error.message); rows.push(...(data ?? [])); if ((data?.length ?? 0) < 500) return rows; }
}

export default function Groups() {
  const { isAdmin } = useAuth();
  const client = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "life";
  const selectedId = params.get("group");
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [editor, setEditor] = useState<Editor>();
  const [adding, setAdding] = useState(false);
  const [person, setPerson] = useState<GroupPerson>();
  const [selectedPeople, setSelectedPeople] = useState<GroupPerson[]>([]);
  const [destination, setDestination] = useState("");
  const [deleting, setDeleting] = useState<{ id: string; name: string; kind: "life" | "affinity"; personKey?: string }>();
  const [saving, setSaving] = useState(false);
  const [offset, setOffset] = useState(0);
  const refresh = () => client.invalidateQueries({ queryKey: ["groups"] });
  const data = useQuery({ queryKey: ["groups", "overview"], queryFn: async () => {
    const [life, affinity, memberships, access, affinityMemberships, self] = await Promise.all([
      allRows<LifeGroup>((a, b) => supabase.from("life_groups").select("*").order("created_at").order("id").range(a, b)),
      allRows<AffinityGroup>((a, b) => supabase.from("affinity_groups").select("*").order("name").order("id").range(a, b)),
      allRows<Tables<"life_group_members">>((a, b) => supabase.from("life_group_members").select("*").order("person_key").range(a, b)),
      supabase.rpc("group_access_summary"),
      allRows<Tables<"affinity_group_members">>((a, b) => supabase.from("affinity_group_members").select("*").order("group_id").order("person_key").range(a, b)),
      supabase.rpc("current_group_person_key"),
    ]);
    if (access.error) throw access.error;
    if (self.error) throw self.error;
    return { life, affinity, memberships, access: access.data as Access[], affinityMemberships, self: self.data };
  } });
  const life = data.data?.life ?? [];
  const affinity = data.data?.affinity ?? [];
  const currentLife = life.find(g => g.id === selectedId);
  const currentAffinity = affinity.find(g => g.id === selectedId);
  const current = tab === "affinity" ? currentAffinity : currentLife;
  const kind = tab === "affinity" ? "affinity" : "life";
  const accessFor = (id?: string) => data.data?.access.find(a => a.id === id);
  const access = accessFor(selectedId ?? undefined);
  const joinedAffinity = data.data?.affinityMemberships.some(m => m.group_id === selectedId && m.person_key === data.data?.self) ?? false;
  const canReadMembers = kind === "life" || access?.can_manage || joinedAffinity;
  const members = useQuery({ queryKey: ["groups", "members", kind, selectedId], retry: false, enabled: !!current && !!canReadMembers, queryFn: async () => {
    return allRows<{ person_key: string; display_name: string }>((a) => supabase.rpc("group_member_names_page", { _group_id: selectedId ?? "", _kind: kind, _offset: a }));
  } });
  const unassigned = useQuery({ queryKey: ["groups", "unassigned", search, offset], enabled: isAdmin && tab === "unassigned", queryFn: async () => {
    const { data, error } = await supabase.rpc("group_directory_search", { _search: search, _unassigned: true, _offset: offset }); if (error) throw error; return data;
  } });
  const navigate = (newTab: string, id?: string) => { setParams(id ? { tab: newTab, group: id } : { tab: newTab }); setSearch(""); setOffset(0); };
  const trail: LifeGroup[] = [];
  for (let node = currentLife; node; node = life.find(g => g.id === node?.parent_id)) trail.unshift(node);
  const children = currentLife ? life.filter(g => g.parent_id === currentLife.id) : life.filter(g => levelFilter === "all" || levelFilter === "standalone" ? levelFilter !== "standalone" || !g.parent_id : g.level === levelFilter);
  const visible = (kind === "life" ? children : affinity).filter(g => g.name.toLowerCase().includes(search.toLowerCase()));
  const countFor = (g: LifeGroup) => g.level === "household" ? data.data?.memberships.filter(m => m.household_id === g.id).length ?? 0 : structuralChildren(life, g).length;
  const alerts = life.filter(g => accessFor(g.id)?.can_manage && countFor(g) > 5);
  const manageableParents = life.filter(g => g.level !== "household" && (isAdmin || accessFor(g.id)?.can_manage));
  const creationParents = manageableParents;
  const formations = formationPrompts(life).filter(batch => isAdmin || !!batch.parentId && accessFor(batch.parentId)?.can_manage);
  const startLevel = (level: GroupLevel) => {
    const parent = currentLife && associationParents([currentLife], level).length ? currentLife : undefined;
    setEditor({ kind: "life", level, parent });
  };
  const run = async (operation: () => PromiseLike<{ error: { message: string } | null }>, success: string) => {
    setSaving(true);
    try { const { error } = await operation(); if (error) throw new Error(error.message); toast.success(success); setAdding(false); setPerson(undefined); setSelectedPeople([]); setDeleting(undefined); await refresh(); return true; } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save"); return false; } finally { setSaving(false); }
  };
  const assign = async () => {
    if (tab === "unassigned") {
      if (!person || !destination) return;
      await run(() => supabase.from("life_group_members").insert({ household_id: destination, person_key: person.person_key }), "Member assigned");
      return;
    }
    if (!selectedPeople.length) return;
    const rows = selectedPeople.map(p => kind === "affinity" ? { group_id: selectedId ?? "", person_key: p.person_key } : { household_id: selectedId ?? "", person_key: p.person_key });
    await run(() => kind === "affinity" ? supabase.from("affinity_group_members").insert(rows as { group_id: string; person_key: string }[]) : supabase.from("life_group_members").insert(rows as { household_id: string; person_key: string }[]), `${selectedPeople.length} ${selectedPeople.length === 1 ? "member" : "members"} assigned`);
  };
  const togglePerson = (selected: GroupPerson) => setSelectedPeople(current => current.some(p => p.person_key === selected.person_key) ? current.filter(p => p.person_key !== selected.person_key) : [...current, selected]);
  const remove = async () => {
    if (!deleting) return;
    const target = deleting;
    const removed = await run(() => target.personKey ? target.kind === "life" ? supabase.from("life_group_members").delete().eq("person_key", target.personKey) : supabase.from("affinity_group_members").delete().eq("group_id", target.id).eq("person_key", target.personKey) : target.kind === "life" ? supabase.from("life_groups").delete().eq("id", target.id) : supabase.from("affinity_groups").delete().eq("id", target.id), target.personKey ? "Member removed" : "Group deleted");
    if (removed && !target.personKey && selectedId === target.id) navigate(tab);
  };
  return <div className="mx-auto max-w-6xl space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="font-display text-2xl font-bold">Life & Affinity Groups</h1><p className="mt-1 text-sm text-muted-foreground">{isAdmin ? "Campuses, communities and belonging" : "My groups and leadership"}</p></div>
      {(isAdmin || manageableParents.length > 0) && <DropdownMenu><DropdownMenuTrigger asChild><Button aria-label="Add group"><Plus className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Add</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end">
        {[...groupLevels].reverse().filter(level => level !== "campus" || isAdmin).map(level => <DropdownMenuItem key={level} className="capitalize" onSelect={() => startLevel(level)}>{level}</DropdownMenuItem>)}
        {isAdmin && <><DropdownMenuSeparator /><DropdownMenuItem onSelect={() => setEditor({ kind: "affinity" })}>Affinity group</DropdownMenuItem></>}
      </DropdownMenuContent></DropdownMenu>}
    </div>
    <Tabs value={tab} onValueChange={value => navigate(value)}><TabsList className="h-auto flex-wrap justify-start"><TabsTrigger value="life">Life Groups</TabsTrigger><TabsTrigger value="affinity">Affinity Groups</TabsTrigger>{isAdmin && <TabsTrigger value="unassigned">Unassigned members</TabsTrigger>}</TabsList></Tabs>
    {data.isLoading && <p className="text-muted-foreground">Loading groups…</p>}
    {data.error && <div role="alert" className="space-y-2 text-destructive"><p>{data.error.message}</p><Button variant="outline" onClick={() => data.refetch()}>Try again</Button></div>}
    {tab === "life" && alerts.length > 0 && <div className="flex items-center gap-2 border-y py-3 text-sm"><AlertTriangle className="h-4 w-4 text-destructive" /><span>{alerts.length} {alerts.length === 1 ? "group needs" : "groups need"} multiplication.</span></div>}
    {tab === "life" && formations.map(batch => <div key={`${batch.level}:${batch.parentId}`} className="flex flex-wrap items-center justify-between gap-3 border-y py-3">
      <p className="text-sm">{batch.children.length} {childLevel(batch.level)} groups ready to form a {batch.level}{batch.parentId ? ` in ${life.find(g => g.id === batch.parentId)?.name ?? "this association"}` : ""}.</p>
      <Button variant="outline" size="sm" onClick={() => setEditor({ kind: "life", level: batch.level, parent: life.find(g => g.id === batch.parentId), childrenToAssociate: batch.children })}><Plus className="mr-2 h-4 w-4" />Form {batch.level}</Button>
    </div>)}
    {current && <div className="space-y-3 border-b pb-4">
      <nav aria-label="Group hierarchy" className="flex flex-wrap items-center gap-1"><Button variant="ghost" size="sm" onClick={() => navigate(tab)}>{kind === "life" ? "All Life Groups" : "Affinity Groups"}</Button>{kind === "life" ? trail.map(g => <span key={g.id} className="flex items-center"><ChevronRight className="h-4 w-4 text-muted-foreground" /><Button variant="ghost" size="sm" className="h-auto whitespace-normal text-left" onClick={() => navigate(tab, g.id)}>{g.name}</Button></span>) : <><ChevronRight className="h-4 w-4 text-muted-foreground" /><span className="text-sm">{current.name}</span></>}</nav>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-display text-xl font-semibold">{current.name}</h2><p className="mt-1 text-sm text-muted-foreground">{kind === "life" ? currentLife?.level === "campus" ? "Campus pastor" : "Leader" : "Group leader"}: {access?.leader_name || "Not assigned"}</p>{currentAffinity?.description && <p className="mt-2 max-w-2xl whitespace-pre-wrap text-sm">{currentAffinity.description}</p>}</div>{access?.can_manage && <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => setEditor({ kind, group: current })}><Pencil className="mr-2 h-4 w-4" />Edit group</Button>{access.can_appoint && <Button variant="outline" size="icon" aria-label="Delete group" title="Delete group" onClick={() => setDeleting({ id: current.id, name: current.name, kind })}><Trash2 className="h-4 w-4" /></Button>}</div>}</div>
    </div>}
    {selectedId && !current && !data.isLoading && <p className="text-muted-foreground">This group is unavailable or outside your access.</p>}
    {tab === "life" && currentLife && currentLife.level !== "household" && <section aria-labelledby="leadership-members" className="space-y-3">
      <div><h3 id="leadership-members" className="font-semibold">Leadership members {members.data ? `(${members.data.length})` : ""}</h3><p className="mt-1 text-sm text-muted-foreground">Only leaders of directly associated lower-level groups appear here. Associate a group and appoint its leader to add someone.</p></div>
      {members.error && <p role="alert" className="text-destructive">{members.error.message}</p>}
      {members.isLoading && <p className="text-muted-foreground">Loading leadership members…</p>}
      {members.data && <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Leading group</TableHead></TableRow></TableHeader><TableBody>{members.data.map(p => <TableRow key={p.person_key}><TableCell>{p.display_name}</TableCell><TableCell>{life.find(g => g.parent_id === currentLife.id && g.leader_person_key === p.person_key)?.name ?? "Associated group"}</TableCell></TableRow>)}</TableBody></Table>}
      {members.data?.length === 0 && <EmptyState label="No lower-level leaders yet" />}
    </section>}
    {tab === "unassigned" && isAdmin ? <>
      <SearchField value={search} onChange={v => { setSearch(v); setOffset(0); }} />
      <Table><TableHeader><TableRow><TableHead>Member</TableHead><TableHead className="w-12" /></TableRow></TableHeader><TableBody>{unassigned.data?.map(p => <TableRow key={p.person_key} className="group"><TableCell>{p.display_name}</TableCell><TableCell><TableRowActions label={p.display_name} actions={[{ label: "Assign household", onSelect: () => { setPerson(p); setDestination(""); setAdding(true); } }]} /></TableCell></TableRow>)}</TableBody></Table>
      {unassigned.isLoading && <p className="text-sm text-muted-foreground">Loading members…</p>}{unassigned.error && <p role="alert" className="text-destructive">{unassigned.error.message}</p>}{unassigned.data?.length === 0 && <p className="py-8 text-center text-muted-foreground">No unassigned members found.</p>}
      <div className="flex justify-end gap-2"><Button size="icon" variant="outline" aria-label="Previous members" title="Previous members" disabled={!offset || unassigned.isFetching} onClick={() => setOffset(offset - 50)}><ChevronLeft className="h-4 w-4" /></Button><Button size="icon" variant="outline" aria-label="Next members" title="Next members" disabled={(unassigned.data?.length ?? 0) < 50 || unassigned.isFetching} onClick={() => setOffset(offset + 50)}><ChevronRight className="h-4 w-4" /></Button></div>
    </> : tab !== "unassigned" && (!selectedId || current) && <>
      {(kind === "life" && currentLife?.level === "household" || kind === "affinity" && currentAffinity) ? <>
        <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">Members {canReadMembers && members.data ? `(${members.data.length})` : ""}</h3>{currentLife && access?.can_manage && <Badge variant={capacityState(countFor(currentLife)).alert ? "destructive" : "outline"}>{capacityState(countFor(currentLife)).label}</Badge>}</div><div className="flex flex-wrap gap-2">{kind === "affinity" && data.data?.self && <Button variant="outline" size="sm" disabled={saving} onClick={() => joinedAffinity ? setDeleting({ id: selectedId ?? "", name: "You", kind, personKey: data.data?.self ?? undefined }) : run(() => supabase.from("affinity_group_members").insert({ group_id: selectedId ?? "", person_key: data.data?.self ?? "" }), "Joined group")}>{joinedAffinity ? "Leave group" : "Join group"}</Button>}{access?.can_manage && (kind === "affinity" || currentLife?.level === "household") && <Button size="sm" onClick={() => { setSelectedPeople([]); setAdding(true); }}><Plus className="mr-2 h-4 w-4" />Add members</Button>}</div></div>
        {canReadMembers && members.error && <p role="alert" className="text-destructive">{members.error.message}</p>}
        {canReadMembers && members.isLoading && <p className="text-muted-foreground">Loading members…</p>}
        {canReadMembers && <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead>{access?.can_manage && <TableHead className="w-12" />}</TableRow></TableHeader><TableBody>{members.data?.map(p => <TableRow key={p.person_key} className="group"><TableCell>{p.display_name}</TableCell><TableCell>{currentLife?.leader_person_key === p.person_key ? <Badge variant="secondary">Household leader</Badge> : "Member"}</TableCell>{access?.can_manage && <TableCell><TableRowActions label={p.display_name} actions={[{ label: "Remove member", destructive: true, onSelect: () => setDeleting({ id: selectedId ?? "", name: p.display_name, kind, personKey: p.person_key }) }]} /></TableCell>}</TableRow>)}</TableBody></Table>}
        {canReadMembers && members.data?.length === 0 && <EmptyState label="No members yet" />}
      </> : <>
        <div className="flex flex-wrap items-center gap-3"><SearchField value={search} onChange={setSearch} />{kind === "life" && !currentLife && <Select value={levelFilter} onValueChange={setLevelFilter}><SelectTrigger className="w-48" aria-label="Group level filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All levels</SelectItem><SelectItem value="standalone">Standalone groups</SelectItem>{[...groupLevels].reverse().map(level => <SelectItem key={level} value={level} className="capitalize">{level}</SelectItem>)}</SelectContent></Select>}</div>
        <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Leader</TableHead><TableHead>{kind === "life" ? "Capacity" : "Category"}</TableHead><TableHead className="w-12" /></TableRow></TableHeader><TableBody>{visible.map(g => {
          const rowAccess = accessFor(g.id);
          const capacity = kind === "life" ? capacityState(countFor(g as LifeGroup)) : undefined;
          return <TableRow key={g.id} className="group"><TableCell><Button variant="link" className="h-auto max-w-full justify-start whitespace-normal p-0 text-left" onClick={() => navigate(tab, g.id)}>{g.name}</Button>{kind === "life" && <div className="text-xs capitalize text-muted-foreground">{(g as LifeGroup).level}</div>}</TableCell><TableCell>{rowAccess?.leader_name || "Not assigned"}</TableCell><TableCell>{kind === "life" ? rowAccess?.can_manage ? <Badge variant={capacity?.alert ? "destructive" : "outline"} className="whitespace-normal">{capacity?.label}</Badge> : "—" : (g as AffinityGroup).category}</TableCell><TableCell>{rowAccess?.can_manage && <TableRowActions label={g.name} actions={[{ label: "Edit group", onSelect: () => setEditor({ kind, group: g }) }, ...(rowAccess.can_appoint ? [{ label: "Delete group", destructive: true, onSelect: () => setDeleting({ id: g.id, name: g.name, kind }) }] : [])]} />}</TableCell></TableRow>;
        })}</TableBody></Table>
        {!data.isLoading && !data.error && visible.length === 0 && <EmptyState label={search ? "No matching groups" : kind === "life" ? currentLife ? `No ${childLevel(currentLife.level as GroupLevel)} groups yet` : isAdmin ? "No Life Groups yet" : "No Life Group assignment yet" : "No Affinity Groups yet"} />}
      </>}
    </>}
    {editor && <GroupEditor key={`${editor.group?.id ?? "new"}-${editor.level ?? editor.kind}-${editor.parent?.id ?? "choose"}`} editor={editor} life={life} creationParents={creationParents} access={accessFor(editor.group?.id)} accessFor={accessFor} onClose={() => setEditor(undefined)} onSaved={refresh} onCreated={group => { setEditor(undefined); navigate("life", group.id); }} isAdmin={isAdmin} />}
    <Dialog open={adding} onOpenChange={v => { if (!saving) setAdding(v); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{tab === "unassigned" ? "Assign member" : "Add members"}</DialogTitle><DialogDescription>{tab === "unassigned" ? "Choose a household." : `${current?.name} · Select one or more people`}</DialogDescription></DialogHeader>{tab !== "unassigned" && <PersonPicker groupId={selectedId ?? undefined} kind={kind} unassignedOnly={kind === "life"} excludedKeys={kind === "affinity" ? data.data?.affinityMemberships.filter(m => m.group_id === selectedId).map(m => m.person_key) : []} selectedKeys={selectedPeople.map(p => p.person_key)} onSelect={togglePerson} />}{tab === "unassigned" && person && <p className="font-medium">{person.display_name}</p>}{tab !== "unassigned" && selectedPeople.length > 0 && <div className="space-y-2"><p className="text-sm font-medium">Selected ({selectedPeople.length})</p><div className="flex flex-wrap gap-2">{selectedPeople.map(p => <Badge key={p.person_key} variant="secondary">{p.display_name}</Badge>)}</div></div>}{tab === "unassigned" && <Select value={destination} onValueChange={setDestination}><SelectTrigger aria-label="Household"><SelectValue placeholder="Choose household" /></SelectTrigger><SelectContent>{life.filter(g => g.level === "household").map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent></Select>}<DialogFooter><Button variant="outline" disabled={saving} onClick={() => setAdding(false)}>Cancel</Button><Button disabled={saving || (tab === "unassigned" ? !person || !destination : selectedPeople.length === 0)} onClick={assign}>{saving ? "Saving…" : tab === "unassigned" ? "Save assignment" : `Add ${selectedPeople.length || ""} ${selectedPeople.length === 1 ? "member" : "members"}`}</Button></DialogFooter></DialogContent></Dialog>
    <Dialog open={!!deleting} onOpenChange={v => { if (!saving && !v) setDeleting(undefined); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{deleting?.personKey ? "Remove member?" : "Delete group?"}</DialogTitle><DialogDescription>{deleting?.name}{deleting?.personKey ? " will be removed from this group." : deleting?.kind === "life" ? " will be deleted. Child groups stay intact as standalone groups; household members return to the unassigned list. Any higher leadership relying on this group will be cleared." : " can only be deleted when it has no members."}</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" disabled={saving} onClick={() => setDeleting(undefined)}>Cancel</Button><Button variant="destructive" disabled={saving} onClick={remove}>{saving ? "Removing…" : "Confirm removal"}</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}

function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <div className="relative max-w-md"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" aria-label="Search groups or members" placeholder="Search names" value={value} onChange={e => onChange(e.target.value)} maxLength={120} /></div>;
}
function EmptyState({ label }: { label: string }) { return <div className="flex flex-col items-center gap-3 py-12 text-muted-foreground"><UsersRound className="h-8 w-8" /><p>{label}</p></div>; }

function GroupEditor({ editor, life, creationParents, access, accessFor, onClose, onSaved, onCreated, isAdmin }: { editor: Editor; life: LifeGroup[]; creationParents: LifeGroup[]; access?: Access; accessFor: (id?: string) => Access | undefined; onClose: () => void; onSaved: () => Promise<unknown>; onCreated: (group: LifeGroup) => void; isAdmin: boolean }) {
  const existingLife = editor.kind === "life" ? editor.group as LifeGroup | undefined : undefined;
  const existingAffinity = editor.kind === "affinity" ? editor.group as AffinityGroup | undefined : undefined;
  const [level, setLevel] = useState<GroupLevel>((existingLife?.level ?? editor.level ?? "campus") as GroupLevel);
  const [parentId, setParentId] = useState(existingLife?.parent_id ?? editor.parent?.id ?? "none");
  const parents = associationParents(creationParents, level, existingLife?.id);
  const [associatedIds, setAssociatedIds] = useState(editor.childrenToAssociate?.slice(0, 5).map(g => g.id) ?? []);
  const [name, setName] = useState(editor.group?.name ?? (editor.kind === "life" ? nextLifeGroupName(life, level) : ""));
  const [category, setCategory] = useState(existingAffinity?.category ?? "");
  const [description, setDescription] = useState(existingAffinity?.description ?? "");
  const [leader, setLeader] = useState(existingLife?.leader_person_key ?? "none");
  const [account, setAccount] = useState<string | null>(existingLife?.pastor_user_id ?? existingAffinity?.leader_user_id ?? null);
  const [chosenName, setChosenName] = useState(access?.leader_name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const canAppoint = editor.group ? access?.can_appoint : isAdmin || parentId !== "none" && accessFor(parentId)?.can_manage;
  const memberQuery = useQuery({ queryKey: ["groups", "members", "life", existingLife?.id], enabled: !!existingLife && level === "household", queryFn: async () => { const { data, error } = await supabase.rpc("group_member_names", { _group_id: existingLife?.id ?? "" }); if (error) throw error; return data; } });
  const childGroups = life.filter(g => g.parent_id === existingLife?.id);
  const keys = eligibleLeaders(level, memberQuery.data ?? [], childGroups);
  const save = async () => {
    setSaving(true); setError("");
    try {
      const validatedName = groupNameSchema.parse(name);
      let result;
      if (editor.kind === "life") {
        const values = { name: validatedName, level, parent_id: parentId === "none" ? null : parentId, ...(canAppoint ? level === "campus" ? { pastor_user_id: account } : { leader_person_key: leader === "none" ? null : leader } : {}) };
        if (!existingLife) {
          const created = editor.childrenToAssociate ? await supabase.rpc("create_life_group_with_children", { _name: validatedName, _level: level, _parent_id: parentId === "none" ? null : parentId, _child_ids: associatedIds }) : await supabase.from("life_groups").insert(values).select().single();
          if (created.error) throw new Error(created.error.message);
          await onSaved(); toast.success(`${level === "household" ? "Household" : "Group"} created`); if (!created.data) throw new Error("Created group could not be read back"); onCreated(created.data); return;
        }
        result = await supabase.from("life_groups").update(values).eq("id", existingLife.id).select().single();
      } else {
        const values = { name: validatedName, category: affinityCategorySchema.parse(category), description, ...(canAppoint ? { leader_user_id: account } : {}) };
        result = existingAffinity ? await supabase.from("affinity_groups").update(values).eq("id", existingAffinity.id) : await supabase.from("affinity_groups").insert(values);
      }
      if (result.error) throw new Error(result.error.message);
      await onSaved(); toast.success("Group saved"); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save group"); } finally { setSaving(false); }
  };
  return <Dialog open onOpenChange={v => { if (!v && !saving) onClose(); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{editor.group ? "Edit" : "New"} {editor.kind === "life" ? level : "affinity group"}</DialogTitle><DialogDescription>{editor.group?.name ?? editor.parent?.name ?? "Standalone group"}</DialogDescription></DialogHeader>
    {editor.kind === "life" && <>
      {existingLife && canAppoint && <div className="space-y-2"><Label>Level</Label><Select value={level} onValueChange={value => { setLevel(value as GroupLevel); setParentId("none"); setLeader("none"); setAccount(null); }}><SelectTrigger aria-label="Group level"><SelectValue /></SelectTrigger><SelectContent>{[...groupLevels].reverse().filter(v => v !== "campus" || isAdmin).map(v => <SelectItem key={v} value={v} className="capitalize">{v}</SelectItem>)}</SelectContent></Select></div>}
      {level !== "campus" && <div className="space-y-2"><Label>Parent association (optional)</Label><Select value={parentId} onValueChange={setParentId} disabled={!!editor.childrenToAssociate || !!existingLife && !canAppoint}><SelectTrigger aria-label="Parent association"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">None · Standalone</SelectItem>{parents.map(g => <SelectItem key={g.id} value={g.id}>{g.name} · {g.level}</SelectItem>)}</SelectContent></Select></div>}
      {editor.childrenToAssociate && <fieldset className="space-y-2"><legend className="mb-2 text-sm font-medium">Groups to associate ({associatedIds.length})</legend>{editor.childrenToAssociate.map(g => <label key={g.id} className="flex items-center gap-2 text-sm"><Checkbox checked={associatedIds.includes(g.id)} onCheckedChange={checked => setAssociatedIds(ids => checked ? [...ids, g.id] : ids.filter(id => id !== g.id))} />{g.name}</label>)}</fieldset>}
    </>}
    <div className="space-y-4"><div className="space-y-2"><Label htmlFor="group-name">Name</Label><Input id="group-name" value={name} onChange={e => setName(e.target.value)} maxLength={120} /></div>
      {editor.kind === "affinity" && <><div className="space-y-2"><Label htmlFor="group-category">Category</Label><Input id="group-category" value={category} onChange={e => setCategory(e.target.value)} maxLength={80} list="affinity-categories" /><datalist id="affinity-categories">{["Singles", "Married", "Empty nesters", "Professionals"].map(v => <option key={v} value={v} />)}</datalist></div><div className="space-y-2"><Label htmlFor="group-description">Description</Label><Textarea id="group-description" value={description} onChange={e => setDescription(e.target.value)} maxLength={2000} /></div></>}
      {canAppoint && (level === "campus" || editor.kind === "affinity") && <div className="space-y-2"><Label>{editor.kind === "life" ? "Campus pastor" : "Group leader"}</Label><p className="text-sm">{chosenName || "Not assigned"}</p><PersonPicker kind={editor.kind} groupId={editor.group?.id} accountsOnly onSelect={p => { setAccount(p.user_id); setChosenName(p.display_name); }} />{account && <Button variant="ghost" size="sm" onClick={() => { setAccount(null); setChosenName(""); }}>Clear leader</Button>}</div>}
      {canAppoint && editor.kind === "life" && level !== "campus" && editor.group && <div className="space-y-2"><Label>Leader</Label><Select value={leader} onValueChange={setLeader}><SelectTrigger aria-label="Group leader"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Not assigned</SelectItem>{keys.map(key => <SelectItem key={key} value={key}>{level === "household" ? memberQuery.data?.find(m => m.person_key === key)?.display_name : accessFor(childGroups.find(g => g.leader_person_key === key)?.id)?.leader_name ?? "Leader"}</SelectItem>)}</SelectContent></Select>{memberQuery.error && <p role="alert" className="text-sm text-destructive">{memberQuery.error.message}</p>}</div>}
      {error && <p role="alert" className="text-sm text-destructive break-words">{error}</p>}
    </div><DialogFooter><Button variant="outline" disabled={saving} onClick={onClose}>Cancel</Button><Button disabled={saving || !name.trim() || editor.kind === "affinity" && !category.trim() || !!editor.childrenToAssociate && associatedIds.length === 0} onClick={save}>{saving ? "Saving…" : "Save group"}</Button></DialogFooter>
  </DialogContent></Dialog>;
}