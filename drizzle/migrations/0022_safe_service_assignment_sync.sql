CREATE OR REPLACE FUNCTION public.sync_service_roster_entry(_id uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE r public.roster_entries; matches uuid[]; sid uuid; p uuid; st text; BEGIN
 SELECT * INTO r FROM public.roster_entries WHERE id=_id; IF r.id IS NULL THEN RETURN; END IF;
 SELECT array_agg(x.id) INTO matches FROM public.service_instance_slots x JOIN public.service_instances i ON i.id=x.instance_id LEFT JOIN public.team_role_types t ON t.id=x.role_type_id WHERE i.status='draft' AND x.team_id=r.team_id AND i.service_date=r.scheduled_date AND (r.event_id IS NULL OR i.roster_event_id=r.event_id) AND CASE WHEN r.service_slot_id IS NOT NULL THEN x.id=r.service_slot_id ELSE lower(trim(x.title))=lower(trim(coalesce(r.role_description,''))) OR lower(trim(t.name))=lower(trim(coalesce(r.role_description,''))) END;
 DELETE FROM public.service_slot_assignments a USING public.service_instance_slots x,public.service_instances i WHERE a.roster_entry_id=_id AND x.id=a.slot_id AND i.id=x.instance_id AND i.status='draft' AND NOT (x.id=ANY(coalesce(matches,'{}')));
 IF coalesce(array_length(matches,1),0)<>1 THEN RETURN; END IF; sid:=matches[1];
 SELECT id INTO p FROM public.profiles WHERE user_id=r.user_id; IF p IS NULL THEN RETURN; END IF;
 st := CASE r.response_status WHEN 'accepted' THEN 'accepted' WHEN 'declined' THEN 'declined' ELSE 'invited' END;
 UPDATE public.service_slot_assignments SET profile_id=p, role_label=r.role_description, status=st WHERE slot_id=sid AND roster_entry_id=r.id;
 IF FOUND THEN RETURN; END IF;
 -- Same person already on this item without a link: attach it instead of adding a duplicate
 UPDATE public.service_slot_assignments SET roster_entry_id=r.id, role_label=coalesce(role_label,r.role_description), status=st WHERE id=(SELECT id FROM public.service_slot_assignments WHERE slot_id=sid AND profile_id=p AND roster_entry_id IS NULL LIMIT 1);
 IF FOUND THEN RETURN; END IF;
 BEGIN
   INSERT INTO public.service_slot_assignments(slot_id,assignee_type,profile_id,role_label,status,roster_entry_id) VALUES(sid,'profile',p,r.role_description,st,r.id);
 EXCEPTION WHEN unique_violation THEN
   UPDATE public.service_slot_assignments SET profile_id=p, role_label=r.role_description, status=st WHERE slot_id=sid AND roster_entry_id=r.id;
 END;
 END $function$;

CREATE OR REPLACE FUNCTION public.assign_service_person(_slot_id uuid, _kind text, _person_id uuid DEFAULT NULL::uuid, _guest_name text DEFAULT NULL::text, _role text DEFAULT NULL::text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE s public.service_instance_slots; i public.service_instances; uid uuid; rid uuid; BEGIN
 SELECT * INTO s FROM public.service_instance_slots WHERE id=_slot_id; SELECT * INTO i FROM public.service_instances WHERE id=s.instance_id FOR UPDATE;
 IF s.id IS NULL OR NOT(public.has_role(auth.uid(),'admin') OR (i.status='draft' AND public.is_team_lead(auth.uid(),s.team_id))) THEN RAISE EXCEPTION 'Not allowed to assign this duty'; END IF;
 IF _kind='profile' THEN SELECT user_id INTO uid FROM public.profiles WHERE id=_person_id; IF uid IS NULL THEN RAISE EXCEPTION 'Person not found'; END IF;
 IF NOT public.has_role(auth.uid(),'admin') AND NOT public.is_team_member(uid,s.team_id) THEN RAISE EXCEPTION 'Choose a member of this team'; END IF;
 IF EXISTS(SELECT 1 FROM public.volunteer_blocked_dates WHERE user_id=uid AND i.service_date BETWEEN blocked_date AND coalesce(end_date,blocked_date)) THEN RAISE EXCEPTION 'This volunteer is unavailable on this date'; END IF;
 IF EXISTS(SELECT 1 FROM public.service_slot_assignments WHERE slot_id=s.id AND profile_id=_person_id) THEN RAISE EXCEPTION 'This person is already on this item'; END IF;
 IF s.team_id IS NOT NULL THEN INSERT INTO public.roster_entries(team_id,user_id,event_id,scheduled_date,role_description,service_slot_id)VALUES(s.team_id,uid,i.roster_event_id,i.service_date,coalesce(nullif(trim(_role),''),s.title),s.id) RETURNING id INTO rid;
 IF NOT EXISTS(SELECT 1 FROM public.service_slot_assignments WHERE slot_id=s.id AND roster_entry_id=rid) THEN INSERT INTO public.service_slot_assignments(slot_id,assignee_type,profile_id,role_label,roster_entry_id)VALUES(s.id,'profile',_person_id,_role,rid); END IF;
 ELSE INSERT INTO public.service_slot_assignments(slot_id,assignee_type,profile_id,role_label)VALUES(s.id,'profile',_person_id,_role); END IF;
 ELSIF _kind='guest' AND length(trim(_guest_name)) BETWEEN 1 AND 255 THEN INSERT INTO public.service_slot_assignments(slot_id,assignee_type,guest_name,role_label)VALUES(s.id,'guest',trim(_guest_name),_role);
 ELSIF _kind='attendee' AND public.has_role(auth.uid(),'admin') THEN INSERT INTO public.service_slot_assignments(slot_id,assignee_type,attendee_id,role_label)VALUES(s.id,'attendee',_person_id,_role);
 ELSE RAISE EXCEPTION 'Invalid assignment'; END IF;
 END $function$;