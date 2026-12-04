import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { format, addWeeks } from 'date-fns';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useTemplates, useInstances, useInvalidateOoS, type ServiceInstance } from '@/hooks/useOrderOfService';
import { upcomingSunday } from '../../../supabase/functions/_shared/servicePlanning';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

export default function ServiceCreateDialog({ open, onOpenChange, replace }: { open: boolean; onOpenChange: (open: boolean) => void; replace?: ServiceInstance }) {
  const { data: templates = [] } = useTemplates();
  const { data: instances = [] } = useInstances();
  const invalidate = useInvalidateOoS();
  const navigate = useNavigate();
  const sunday = upcomingSunday(format(new Date(), 'yyyy-MM-dd'));
  const [mode, setMode] = useState('template');
  const [source, setSource] = useState('');
  const [date, setDate] = useState(replace?.service_date || sunday);
  const [time, setTime] = useState(replace?.start_time?.slice(0, 5) || '10:00');
  const [title, setTitle] = useState(replace?.title || '');
  const [notes, setNotes] = useState(true);
  const [people, setPeople] = useState(false);
  const [songs, setSongs] = useState(false);
  const [eventId, setEventId] = useState('');
  const { data: events = [] } = useQuery({ queryKey: ['service-create-events'], queryFn: async () => {
    const { data, error } = await supabase.from('roster_events').select('id,name,event_date,event_time').gte('event_date', format(new Date(), 'yyyy-MM-dd')).order('event_date').limit(250);
    if (error) throw error;
    return data || [];
  } });
  const create = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('create_service_draft', {
        _date: date, _template_id: mode === 'template' ? source : undefined,
        _source_id: mode === 'past' ? source : undefined, _title: title || undefined,
        _time: time || undefined, _copy_notes: notes, _copy_people: people, _copy_songs: songs,
        _replace_id: replace?.id,
        _event_id: eventId || undefined,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (result) => { invalidate(result.id); onOpenChange(false); toast.success(replace ? 'Draft reset' : 'Service created'); navigate(`/admin/order-of-service/${result.id}`); },
    onError: (e: Error) => toast.error(e.message),
  });
  const pick = (id: string) => {
    setSource(id);
    const tpl = templates.find(t => t.id === id);
    const past = instances.find(i => i.id === id);
    setTitle(tpl?.name || past?.title || '');
    setTime((tpl?.default_start_time || past?.start_time || '10:00').slice(0, 5));
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{replace ? 'Reset draft' : 'Create run sheet'}</DialogTitle></DialogHeader>
    <div className="space-y-4">
      <div className="flex gap-2"><Button variant={mode === 'template' ? 'default' : 'outline'} onClick={() => { setMode('template'); setSource(''); }}>From template</Button><Button variant={mode === 'past' ? 'default' : 'outline'} onClick={() => { setMode('past'); setSource(''); }}>From past service</Button></div>
      <Label>Source<Select value={source} onValueChange={pick}><SelectTrigger><SelectValue placeholder="Choose a source" /></SelectTrigger><SelectContent>{mode === 'template' ? templates.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>) : instances.filter(i => i.id !== replace?.id).map(i => <SelectItem key={i.id} value={i.id}>{i.service_date} · {i.title}</SelectItem>)}</SelectContent></Select></Label>
      {!replace && <div className="flex flex-wrap gap-2">{[0, 1, 2, 3].map(w => <Button key={w} size="sm" variant={date === format(addWeeks(new Date(sunday + 'T12:00:00'), w), 'yyyy-MM-dd') ? 'secondary' : 'outline'} onClick={() => setDate(format(addWeeks(new Date(sunday + 'T12:00:00'), w), 'yyyy-MM-dd'))}>{format(addWeeks(new Date(sunday + 'T12:00:00'), w), 'MMM d')}</Button>)}</div>}
      <div className="grid grid-cols-2 gap-3"><Label>Date<Input type="date" value={date} onChange={e => setDate(e.target.value)} disabled={!!replace} /></Label><Label>Start time<Input type="time" value={time} onChange={e => setTime(e.target.value)} /></Label></div>
      <Label>Service name<Input value={title} onChange={e => setTitle(e.target.value)} /></Label>
      {!replace && <Label>Master schedule event<Select value={eventId || 'auto'} onValueChange={id => {
        setEventId(id === 'auto' ? '' : id);
        const event = events.find(e => e.id === id);
        if (event) { setDate(event.event_date); setTime(event.event_time?.slice(0, 5) || time); setTitle(event.name); }
      }}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="auto">Create or match scheduled service</SelectItem>{events.filter(e => !instances.some(i => i.roster_event_id === e.id)).map(e => <SelectItem key={e.id} value={e.id}>{e.event_date} · {e.name}</SelectItem>)}</SelectContent></Select></Label>}
      <div className="space-y-2">{[{ label: 'Include notes', value: notes, set: setNotes }, { label: 'Include people', value: people, set: setPeople }, { label: 'Include songs', value: songs, set: setSongs }].map(o => <Label key={o.label} className="flex items-center gap-2"><Checkbox checked={o.value} onCheckedChange={v => o.set(v === true)} />{o.label}</Label>)}</div>
      {replace && <p className="text-sm text-destructive">This replaces the draft’s current slots and assignments.</p>}
    </div><DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button disabled={!source || !date || create.isPending} onClick={() => { if (!replace || confirm('Replace all slots and assignments in this draft?')) create.mutate(); }}>{create.isPending ? 'Saving…' : replace ? 'Reset draft' : 'Create run sheet'}</Button></DialogFooter>
  </DialogContent></Dialog>;
}