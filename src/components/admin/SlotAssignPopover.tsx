import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { UserPlus, Users, Search } from "lucide-react";
import { useAllTeams } from "@/hooks/useTeams";
import { useInvalidateOoS, type InstanceSlot } from "@/hooks/useOrderOfService";
import { guestAssignment } from "@/lib/serviceGuests";

interface Props {
  slot: InstanceSlot;
  rosterEventId: string | null;
  serviceDate: string;
  allowedTeamIds?: string[];
}

interface Candidate {
  kind: "profile" | "attendee";
  id: string;
  name: string;
  team_id?: string | null;
}

export default function SlotAssignPopover({ slot, rosterEventId, serviceDate, allowedTeamIds }: Props) {
  const invalidate = useInvalidateOoS();
  const { data: teams = [] } = useAllTeams();
  const [open, setOpen] = useState(false);
  const [teamId, setTeamIdState] = useState<string>(slot.team_id || "");
  const [mode, setMode] = useState<"team" | "everyone" | "guest">(slot.team_id ? "team" : "everyone");
  const [guestName, setGuestName] = useState("");
  const [search, setSearch] = useState("");
  const [roleLabel, setRoleLabel] = useState("");

  // Always follow the slot's current team
  useEffect(() => {
    setTeamIdState(slot.team_id || "");
    setMode(slot.team_id ? "team" : "everyone");
  }, [slot.team_id, open]);

  const setTeamId = async (value: string) => {
    setTeamIdState(value);
    if (!slot.team_id && value) {
      const { error } = await supabase
        .from("service_instance_slots")
        .update({ team_id: value })
        .eq("id", slot.id);
      if (!error) invalidate();
    }
  };
  const restrictedTeams = allowedTeamIds && allowedTeamIds.length > 0
    ? teams.filter((team) => allowedTeamIds.includes(team.id))
    : teams;

  // Load candidates
  const { data: candidates = [] } = useQuery({
    queryKey: ["slot-candidates", mode, teamId, search],
    enabled: open && mode !== "guest",
    queryFn: async (): Promise<Candidate[]> => {
      if (mode === "team" && teamId) {
        if (allowedTeamIds?.length && !allowedTeamIds.includes(teamId)) return [];
        const { data: members } = await supabase
          .from("team_members")
          .select("user_id")
          .eq("team_id", teamId);
        const ids = (members || []).map((m: any) => m.user_id);
        if (!ids.length) return [];
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, user_id, full_name, email")
          .in("user_id", ids)
          .order("full_name");
        return (profiles || []).map((p: any) => ({
          kind: "profile" as const,
          id: p.id,
          name: p.full_name || p.email || "Unknown",
          team_id: teamId,
        }));
      }
      // everyone: search whole directory (profiles + attendees)
      const q = search.trim();
      if (q.length < 2) return [];
      const [{ data: profiles }, { data: attendees }] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, email")
          .or(`full_name.ilike.%${q}%,email.ilike.%${q}%`)
          .limit(25),
        supabase
          .from("attendees")
          .select("id, first_name, last_name, email")
          .or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%`)
          .limit(25),
      ]);

      return [
        ...(profiles || []).map((p: any) => ({
          kind: "profile" as const,
          id: p.id,
          name: p.full_name || p.email || "Unknown",
        })),
        ...(attendees || []).map((a: any) => ({
          kind: "attendee" as const,
          id: a.id,
          name: `${a.first_name} ${a.last_name}`,
        })),
      ];
    },
  });

  const assign = useMutation({
    mutationFn: async (c: Candidate) => {
      const { error } = await supabase.rpc("assign_service_person", {
        _slot_id: slot.id, _kind: c.kind, _person_id: c.id, _role: roleLabel || undefined,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      setOpen(false);
      setRoleLabel("");
      toast.success("Assigned");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addGuest = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("assign_service_person", {
        _slot_id: slot.id, _kind: "guest", _guest_name: guestName, _role: roleLabel || undefined,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      setOpen(false);
      setGuestName("");
      setRoleLabel("");
      toast.success("Guest assigned");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button size="sm" variant="outline">
          <UserPlus className="h-3 w-3 mr-1" /> Assign
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(90vw,20rem)] max-h-[75dvh] overflow-y-auto" align="end">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1">
            <Button
              size="sm"
              variant={mode === "team" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setMode("team")}
            >
              <Users className="h-3 w-3 mr-1" /> By team
            </Button>
            <Button
              size="sm"
              variant={mode === "everyone" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setMode("everyone")}
            >
              <Search className="h-3 w-3 mr-1" /> Search directory
            </Button>

            <Button size="sm" variant={mode === "guest" ? "default" : "outline"}
              className="w-full" onClick={() => setMode("guest")}>
              <UserPlus className="h-3 w-3 mr-1" /> Guest name
            </Button>
          </div>

          {mode === "guest" ? (
            <div>
              <Label htmlFor={`guest-name-${slot.id}`} className="text-xs">Guest name</Label>
              <Input id={`guest-name-${slot.id}`} value={guestName}
                onChange={(e) => setGuestName(e.target.value)} placeholder="Full name" />
            </div>
          ) : mode === "team" ? (
            <Select value={teamId} onValueChange={setTeamId}>
              <SelectTrigger>
                <SelectValue placeholder="Pick a team" />
              </SelectTrigger>
              <SelectContent>
                {restrictedTeams.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              placeholder="Search name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          )}

          <div>
            <Label className="text-xs">Role label (optional)</Label>
            <Input
              placeholder={`e.g. "${slot.title}"`}
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
            />
          </div>

          {mode === "guest" ? (
            <Button className="w-full" disabled={!guestName.trim() || addGuest.isPending}
              onClick={() => addGuest.mutate()}>
              <UserPlus className="h-4 w-4 mr-1" /> {addGuest.isPending ? "Adding…" : "Add guest"}
            </Button>
          ) : <div className="max-h-60 overflow-y-auto space-y-1 border-t pt-2">
            {candidates.length === 0 ? (
              <p className="text-xs text-muted-foreground p-2">
                {mode === "team" ? "Pick a team to see members" : "Type at least 2 characters"}
              </p>
            ) : (
              candidates.map((c) => (
                <button
                  key={`${c.kind}-${c.id}`}
                  onClick={() => assign.mutate(c)}
                  disabled={assign.isPending}
                  className="w-full text-left px-2 py-1.5 rounded text-sm hover:bg-accent flex items-center justify-between"
                >
                  <span>{c.name}</span>
                  <span className="text-xs text-muted-foreground">{c.kind}</span>
                </button>
              ))
            )}
          </div>}
        </div>
      </PopoverContent>
    </Popover>
  );
}
