import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { format, addWeeks } from 'date-fns';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useMyTeams } from '@/hooks/useTeams';
import { useInstances, useInstanceSlots, useInvalidateOoS } from '@/hooks/useOrderOfService';
import { SongListDisplay, SongListEditor, toSongItems, type SongItem } from '@/components/oos/SongList';
import SlotAssignPopover from '@/components/admin/SlotAssignPopover';
import { upcomingSunday, canPlanSlot } from '../../../supabase/functions/_shared/servicePlanning';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';

export default function TeamServicePlanning({ teamId }: { teamId: string }) {
  const { isAdmin } = useAuth();
  const { data: myTeams = [] } = useMyTeams();
  const { data: instances = [], isLoading, error } = useInstances();
  const invalidate = useInvalidateOoS();
  const [date, setDate] = useState(upcomingSunday(format(new Date(), 'yyyy-MM-dd')));
  const [selected, setSelected] = useState('');
  const available = instances.filter(i => i.service_date === date);
  const instance = available.find(i => i.id === selected) || available[0];
  const { data: slots = [] } = useInstanceSlots(instance?.id || null);
  const ownSlots = slots.filter(s => s.team_id === teamId);
  const leadTeams = myTeams.filter(t => t.role === 'team_lead' || t.role === 'admin').map(t => t.team_id);
  const canEdit = !!instance && canPlanSlot(isAdmin, instance.status, teamId, leadTeams);
  const { data: assignments = [] } = useQuery({ queryKey: ['team-service-planning', instance?.id, teamId], enabled: ownSlots.length > 0, queryFn: async () => {
    const { data, error } = await supabase.from('service_slot_assignments').select('*, profiles(full_name), attendees(first_name,last_name)').in('slot_id', ownSlots.map(s => s.id));
    if (error) throw error;
    return data || [];
  } });
  const save = useMutation({ mutationFn: async ({ id, title, notes, songs }: { id: string; title?: string; notes?: string; songs?: SongItem[] }) => {
    if (songs) { const { error } = await supabase.rpc('update_service_slot_song_items', { _slot_id: id, _items: songs as unknown as import('@/integrations/supabase/types').Json }); if (error) throw error; }
    else { const { error } = await supabase.from('service_instance_slots').update({ ...(title !== undefined ? { title } : {}), ...(notes !== undefined ? { notes } : {}) }).eq('id', id); if (error) throw error; }
  }, onSuccess: () => invalidate(instance?.id), onError: (e: Error) => toast.error(e.message) });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.rpc('remove_service_assignment', { _id: id }); if (error) throw error; }, onSuccess: () => invalidate(instance?.id), onError: (e: Error) => toast.error(e.message) });
  return <div className="space-y-4 py-3">
    <div className="flex flex-wrap items-center gap-2"><Button size="icon" variant="outline" aria-label="Previous week" onClick={() => { setDate(format(addWeeks(new Date(date + 'T12:00:00'), -1), 'yyyy-MM-dd')); setSelected(''); }}><ChevronLeft className="h-4 w-4" /></Button><Input aria-label="Service date" type="date" className="w-44" value={date} onChange={e => { if (e.target.value) setDate(e.target.value); setSelected(''); }} /><Button size="icon" variant="outline" aria-label="Next week" onClick={() => { setDate(format(addWeeks(new Date(date + 'T12:00:00'), 1), 'yyyy-MM-dd')); setSelected(''); }}><ChevronRight className="h-4 w-4" /></Button>{instance && <Badge variant={instance.status === 'published' ? 'default' : 'secondary'}>{instance.status}</Badge>}</div>
    {available.length > 1 && <Select value={instance?.id} onValueChange={setSelected}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{available.map(i => <SelectItem key={i.id} value={i.id}>{i.title} · {i.start_time?.slice(0, 5)}</SelectItem>)}</SelectContent></Select>}
    {isLoading ? <p>Loading services…</p> : error ? <p className="text-destructive">Could not load service plans.</p> : !instance ? <p className="text-muted-foreground">No service plan for this date.</p> : <>
      <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{instance.title}</h3><Button asChild variant="outline" size="sm"><Link to={`/order-of-service/${instance.id}`}><ExternalLink className="h-4 w-4 mr-2" />Full run sheet</Link></Button></div>
      {ownSlots.length === 0 && <p className="text-muted-foreground">No duties assigned to this team.</p>}
      {ownSlots.map(slot => <section key={slot.id} className="border-t py-4 space-y-3">
        <div className="flex flex-wrap justify-between gap-2"><div className="min-w-0 flex-1">{canEdit ? <Input aria-label="Duty title" defaultValue={slot.title} onBlur={e => e.target.value !== slot.title && save.mutate({ id: slot.id, title: e.target.value })} /> : <h4 className="font-medium">{slot.title}</h4>}</div><span className="text-sm text-muted-foreground">{slot.duration_minutes} min</span></div>
        <div className="flex flex-wrap items-center gap-2">{assignments.filter(a => a.slot_id === slot.id).map(a => <Badge key={a.id} variant="secondary" className="gap-2">{a.guest_name || a.profiles?.full_name || `${a.attendees?.first_name || ''} ${a.attendees?.last_name || ''}`}{a.role_label && ` · ${a.role_label}`}{canEdit && <Button variant="ghost" size="icon" className="h-5 w-5" aria-label="Remove assignment" onClick={() => remove.mutate(a.id)} disabled={remove.isPending}><X className="h-3 w-3" /></Button>}</Badge>)}{canEdit && <SlotAssignPopover slot={slot} rosterEventId={instance.roster_event_id} serviceDate={date} allowedTeamIds={isAdmin ? undefined : [teamId]} />}</div>
        {slot.is_song_slot && (canEdit ? <SongListEditor key={slot.id} items={toSongItems(slot.song_items, slot.songs)} onChange={songs => save.mutate({ id: slot.id, songs })} /> : <SongListDisplay items={toSongItems(slot.song_items, slot.songs)} />)}
        {canEdit ? <Label>Notes<Textarea defaultValue={slot.notes || ''} onBlur={e => e.target.value !== (slot.notes || '') && save.mutate({ id: slot.id, notes: e.target.value })} /></Label> : slot.notes && <p className="text-sm whitespace-pre-wrap text-muted-foreground">{slot.notes}</p>}
      </section>)}
    </>}
  </div>;
}