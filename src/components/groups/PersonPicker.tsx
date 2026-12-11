import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, Check, Search } from "lucide-react";

export type GroupPerson = { person_key: string; display_name: string; user_id: string | null; household_id: string | null };
export function PersonPicker({ groupId, kind, accountsOnly = false, unassignedOnly = false, excludedKeys = [], onSelect, selectedKey, selectedKeys = [] }: {
  groupId?: string; kind: "life" | "affinity"; accountsOnly?: boolean; unassignedOnly?: boolean; excludedKeys?: string[]; selectedKey?: string; selectedKeys?: string[]; onSelect: (person: GroupPerson) => void;
}) {
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const query = useQuery({ queryKey: ["groups", "people", groupId, kind, search, offset, unassignedOnly], queryFn: async () => {
    const { data, error } = await supabase.rpc("group_directory_search", { _search: search, _group_id: groupId, _kind: kind, _offset: offset, _unassigned: unassignedOnly });
    if (error) throw error;
    return data;
  } });
  const people = query.data?.filter(p => (!accountsOnly || p.user_id) && !excludedKeys.includes(p.person_key)) ?? [];
  return <div className="space-y-2">
    <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Search people" className="pl-9" value={search} onChange={e => { setSearch(e.target.value); setOffset(0); }} placeholder="Search names" maxLength={120} /></div>
    <div className="max-h-48 overflow-y-auto divide-y rounded-md border">
      {query.isLoading && <p className="p-3 text-sm text-muted-foreground">Loading people…</p>}
      {query.error && <p role="alert" className="p-3 text-sm text-destructive">{query.error.message}</p>}
      {!query.isLoading && !query.error && !people.length && <p className="p-3 text-sm text-muted-foreground">{unassignedOnly ? "No unassigned people found." : `No matching ${accountsOnly ? "accounts" : "people"}.`}</p>}
      {people.map(person => <Button key={person.person_key} variant="ghost" aria-pressed={selectedKeys.includes(person.person_key) || selectedKey === person.person_key} className="h-auto w-full justify-between rounded-none px-3 py-2 text-left whitespace-normal" onClick={() => onSelect(person)}><span className="min-w-0 break-words">{person.display_name}</span>{(selectedKeys.includes(person.person_key) || selectedKey === person.person_key) && <Check className="h-4 w-4 shrink-0" />}</Button>)}
    </div>
    <div className="flex justify-end gap-2"><Button size="icon" variant="outline" title="Previous people" aria-label="Previous people" disabled={offset === 0 || query.isFetching} onClick={() => setOffset(offset - 50)}><ChevronLeft className="h-4 w-4" /></Button><Button size="icon" variant="outline" title="Next people" aria-label="Next people" disabled={(query.data?.length ?? 0) < 50 || query.isFetching} onClick={() => setOffset(offset + 50)}><ChevronRight className="h-4 w-4" /></Button></div>
  </div>;
}