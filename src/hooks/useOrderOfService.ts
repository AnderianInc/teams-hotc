import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export interface ServiceTemplate {
  id: string;
  name: string;
  description: string | null;
  default_start_time: string | null;
  default_duration_minutes: number | null;
  is_active: boolean;
  is_default?: boolean;
  created_at: string;
}

export interface TemplateSlot {
  id: string;
  template_id: string;
  order_index: number;
  title: string;
  duration_minutes: number;
  notes: string | null;
  default_team_id: string | null;
  default_role_type_id: string | null;
  default_profile_ids: string[];
  songs: string[];
  song_items?: Json;
  is_song_slot: boolean;
}

export interface ServiceInstance {
  id: string;
  template_id: string | null;
  roster_event_id: string | null;
  service_date: string;
  start_time: string | null;
  title: string;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at?: string;
  published_at?: string | null;
}

export interface InstanceSlot {
  id: string;
  instance_id: string;
  order_index: number;
  title: string;
  duration_minutes: number;
  notes: string | null;
  team_id: string | null;
  role_type_id: string | null;
  songs: string[];
  song_items?: Json;
  is_song_slot: boolean;
}

export interface SlotAssignment {
  id: string;
  slot_id: string;
  assignee_type: "profile" | "attendee" | "guest";
  guest_name: string | null;
  profile_id: string | null;
  attendee_id: string | null;
  role_label: string | null;
  status: string;
  roster_entry_id: string | null;
}

export function useTemplates() {
  return useQuery({
    queryKey: ["service-templates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_templates")
        .select("*")
        .order("name");
      if (error) throw error;
      return data as ServiceTemplate[];
    },
  });
}

export function useTemplateSlots(templateId: string | null) {
  return useQuery({
    queryKey: ["service-template-slots", templateId],
    enabled: !!templateId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_template_slots")
        .select("*")
        .eq("template_id", templateId || "")
        .order("order_index");
      if (error) throw error;
      return data as TemplateSlot[];
    },
  });
}

export function useInstances() {
  return useQuery({
    queryKey: ["service-instances"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_instances")
        .select("*")
        .order("service_date", { ascending: false });
      if (error) throw error;
      return data as ServiceInstance[];
    },
  });
}

export function useInstance(instanceId: string | null) {
  return useQuery({
    queryKey: ["service-instance", instanceId],
    enabled: !!instanceId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_instances")
        .select("*")
        .eq("id", instanceId || "")
        .single();
      if (error) throw error;
      return data as ServiceInstance;
    },
  });
}

export function useInstanceSlots(instanceId: string | null) {
  return useQuery({
    queryKey: ["service-instance-slots", instanceId],
    enabled: !!instanceId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_instance_slots")
        .select("*")
        .eq("instance_id", instanceId || "")
        .order("order_index");
      if (error) throw error;
      return data as InstanceSlot[];
    },
  });
}

export function useSlotAssignments(instanceId: string | null) {
  return useQuery({
    queryKey: ["service-slot-assignments", instanceId],
    enabled: !!instanceId,
    queryFn: async () => {
      // Fetch all assignments for slots in this instance
      const { data: slots } = await supabase
        .from("service_instance_slots")
        .select("id")
        .eq("instance_id", instanceId || "");
      const ids = (slots || []).map((s: any) => s.id);
      if (!ids.length) return [] as SlotAssignment[];
      const { data, error } = await supabase
        .from("service_slot_assignments")
        .select("*")
        .in("slot_id", ids);
      if (error) throw error;
      return data as SlotAssignment[];
    },
  });
}

export function useInvalidateOoS() {
  const qc = useQueryClient();
  return (instanceId?: string | null) => {
    qc.invalidateQueries({ queryKey: ["service-templates"] });
    qc.invalidateQueries({ queryKey: ["service-template-slots"] });
    qc.invalidateQueries({ queryKey: ["service-instances"] });
    qc.invalidateQueries({ queryKey: ["service-instance-slots"] });
    qc.invalidateQueries({ queryKey: ["service-slot-assignments"] });
    qc.invalidateQueries({ queryKey: ["team-service-planning"] });
    qc.invalidateQueries({ queryKey: ["roster"] });
    qc.invalidateQueries({ queryKey: ["roster-assignments-calendar"] });
    if (instanceId) {
      qc.invalidateQueries({ queryKey: ["service-instance", instanceId] });
    }
  };
}

/**
 * Generate a service instance from a template on a given date.
 * Creates the instance + slots, and creates/links a roster_event for that date.
 */
export async function generateServiceFromTemplate(
  templateId: string,
  serviceDate: string,
  options: {
    rosterEventId?: string | null;
    title?: string;
    startTime?: string | null;
    createRosterEvent?: boolean;
  } = {},
) {
  const { data, error } = await supabase.rpc("create_service_draft", {
    _date: serviceDate, _template_id: templateId, _title: options.title,
    _time: options.startTime || undefined, _event_id: options.rosterEventId || undefined,
    _copy_notes: true, _copy_people: true, _copy_songs: true,
  });
  if (error) throw error;
  return data as ServiceInstance;
}

export async function deleteServiceInstance(instanceId: string) {
  const { data: slotRows, error: slotErr } = await supabase
    .from("service_instance_slots")
    .select("id")
    .eq("instance_id", instanceId);
  if (slotErr) throw slotErr;

  const slotIds = (slotRows || []).map((slot: any) => slot.id).filter(Boolean);
  if (slotIds.length) {
    const { data: assignmentRows, error: assignmentErr } = await supabase
      .from("service_slot_assignments")
      .select("roster_entry_id")
      .in("slot_id", slotIds);
    if (assignmentErr) throw assignmentErr;

    const rosterEntryIds = Array.from(
      new Set((assignmentRows || []).map((row: any) => row.roster_entry_id).filter(Boolean)),
    );
    if (rosterEntryIds.length) {
      const { error: rosterErr } = await supabase
        .from("roster_entries")
        .delete()
        .in("id", rosterEntryIds);
      if (rosterErr) throw rosterErr;
    }
  }

  const { error } = await supabase.from("service_instances").delete().eq("id", instanceId);
  if (error) throw error;
}
