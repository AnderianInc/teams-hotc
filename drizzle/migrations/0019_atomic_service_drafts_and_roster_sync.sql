CREATE OR REPLACE FUNCTION public.sync_service_roster_entry(_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r public.roster_entries; matches uuid[]; sid uuid; p uuid; BEGIN
 SELECT * INTO r FROM public.roster_entries WHERE id=_id; IF r.id IS NULL THEN RETURN; END IF;
 SELECT array_agg(x.id) INTO matches FROM public.service_instance_slots x JOIN public.service_instances i ON i.id=x.instance_id LEFT JOIN public.team_role_types t ON t.id=x.role_type_id WHERE i.status='draft' AND x.team_id=r.team_id AND i.service_date=r.scheduled_date AND (r.event_id IS NULL OR i.roster_event_id=r.event_id) AND CASE WHEN r.service_slot_id IS NOT NULL THEN x.id=r.service_slot_id ELSE lower(trim(x.title))=lower(trim(coalesce(r.role_description,''))) OR lower(trim(t.name))=lower(trim(coalesce(r.role_description,''))) END;
 DELETE FROM public.service_slot_assignments a USING public.service_instance_slots x,public.service_instances i WHERE a.roster_entry_id=_id AND x.id=a.slot_id AND i.id=x.instance_id AND i.status='draft' AND NOT (x.id=ANY(coalesce(matches,'{}')));
 IF coalesce(array_length(matches,1),0)<>1 THEN RETURN; END IF; sid:=matches[1];
 SELECT id INTO p FROM public.profiles WHERE user_id=r.user_id; IF p IS NULL THEN RETURN; END IF;
 INSERT INTO public.service_slot_assignments(slot_id,assignee_type,profile_id,role_label,status,roster_entry_id) VALUES(sid,'profile',p,r.role_description,CASE r.response_status WHEN 'accepted' THEN 'accepted' WHEN 'declined' THEN 'declined' ELSE 'invited' END,r.id) ON CONFLICT(slot_id,roster_entry_id) WHERE roster_entry_id IS NOT NULL DO UPDATE SET profile_id=EXCLUDED.profile_id,role_label=EXCLUDED.role_label,status=EXCLUDED.status;
 END $$;
REVOKE ALL ON FUNCTION public.sync_service_roster_entry(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.sync_service_roster_entry(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.sync_service_roster_trigger() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF TG_OP='DELETE' THEN DELETE FROM public.service_slot_assignments a USING public.service_instance_slots s,public.service_instances i WHERE a.roster_entry_id=OLD.id AND s.id=a.slot_id AND i.id=s.instance_id AND i.status='draft'; RETURN OLD; END IF;
 PERFORM public.sync_service_roster_entry(NEW.id); RETURN NEW; END $$;
CREATE TRIGGER sync_service_roster_changes AFTER INSERT OR UPDATE ON public.roster_entries FOR EACH ROW EXECUTE FUNCTION public.sync_service_roster_trigger();
CREATE TRIGGER sync_service_roster_deletion BEFORE DELETE ON public.roster_entries FOR EACH ROW EXECUTE FUNCTION public.sync_service_roster_trigger();
CREATE OR REPLACE FUNCTION public.create_service_draft(_date date,_template_id uuid DEFAULT NULL,_source_id uuid DEFAULT NULL,_title text DEFAULT NULL,_time time DEFAULT NULL,_event_id uuid DEFAULT NULL,_copy_notes boolean DEFAULT true,_copy_people boolean DEFAULT false,_copy_songs boolean DEFAULT false,_replace_id uuid DEFAULT NULL) RETURNS public.service_instances LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE result public.service_instances; x record; sid uuid; eid uuid; t text; tm time; pid uuid; rid uuid; BEGIN
 IF auth.role()<>'service_role' AND NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
 IF _date IS NULL OR (_template_id IS NULL)=(_source_id IS NULL) THEN RAISE EXCEPTION 'Choose one template or past service and a date'; END IF;
 IF _template_id IS NOT NULL THEN SELECT name,default_start_time INTO t,tm FROM public.service_templates WHERE id=_template_id; ELSE SELECT title,start_time INTO t,tm FROM public.service_instances WHERE id=_source_id; END IF;
 IF t IS NULL THEN RAISE EXCEPTION 'Source not found'; END IF;
 t:=coalesce(nullif(trim(_title),''),t); tm:=coalesce(_time,tm,'10:00');
 PERFORM pg_advisory_xact_lock(hashtextextended(_date::text||tm::text,0));
 IF _replace_id IS NOT NULL THEN SELECT * INTO result FROM public.service_instances WHERE id=_replace_id FOR UPDATE; IF result.id IS NULL OR result.status<>'draft' OR _replace_id=_source_id THEN RAISE EXCEPTION 'Only an existing draft can be reset'; END IF; IF result.service_date<>_date THEN RAISE EXCEPTION 'Reset must retain service date'; END IF;
 DELETE FROM public.roster_entries WHERE service_slot_id IN(SELECT id FROM public.service_instance_slots WHERE instance_id=result.id);
 DELETE FROM public.service_instance_slots WHERE instance_id=result.id;
 UPDATE public.service_instances SET template_id=_template_id,title=t,start_time=tm WHERE id=result.id RETURNING * INTO result; eid:=result.roster_event_id;
 ELSE
 IF EXISTS(SELECT 1 FROM public.service_instances WHERE service_date=_date AND (start_time=tm OR (_event_id IS NOT NULL AND roster_event_id=_event_id))) THEN RAISE EXCEPTION 'A run sheet already exists for this service'; END IF;
 IF _event_id IS NOT NULL THEN SELECT id INTO eid FROM public.roster_events WHERE id=_event_id AND event_date=_date; IF eid IS NULL THEN RAISE EXCEPTION 'Scheduled event date does not match'; END IF;
 ELSE SELECT id INTO eid FROM public.roster_events WHERE event_date=_date AND event_time=tm AND team_id IS NULL ORDER BY created_at LIMIT 1;
 IF eid IS NULL THEN INSERT INTO public.roster_events(name,event_date,event_time)VALUES(t,_date,tm)RETURNING id INTO eid; END IF; END IF;
 INSERT INTO public.service_instances(template_id,roster_event_id,service_date,start_time,title,status,created_by)VALUES(_template_id,eid,_date,tm,t,'draft',auth.uid())RETURNING * INTO result;
 END IF;
 FOR x IN SELECT id,order_index,title,duration_minutes,notes,default_team_id AS team_id,default_role_type_id AS role_type_id,songs,song_items,is_song_slot,default_profile_ids FROM public.service_template_slots WHERE template_id=_template_id UNION ALL SELECT id,order_index,title,duration_minutes,notes,team_id,role_type_id,songs,song_items,is_song_slot,'{}'::uuid[] FROM public.service_instance_slots WHERE instance_id=_source_id ORDER BY order_index LOOP
 INSERT INTO public.service_instance_slots(instance_id,order_index,title,duration_minutes,notes,team_id,role_type_id,songs,song_items,is_song_slot)VALUES(result.id,x.order_index,x.title,x.duration_minutes,CASE WHEN _copy_notes THEN x.notes END,x.team_id,x.role_type_id,CASE WHEN _copy_songs THEN x.songs ELSE '{}' END,CASE WHEN _copy_songs THEN x.song_items ELSE '[]' END,x.is_song_slot)RETURNING id INTO sid;
 IF _copy_people AND _source_id IS NOT NULL THEN INSERT INTO public.service_slot_assignments(slot_id,assignee_type,profile_id,attendee_id,guest_name,role_label,status) SELECT sid,assignee_type,profile_id,attendee_id,guest_name,role_label,'invited' FROM public.service_slot_assignments WHERE slot_id=x.id; END IF;
 IF _copy_people AND _template_id IS NOT NULL THEN FOR pid IN SELECT p.id FROM public.profiles p WHERE p.id=ANY(x.default_profile_ids) OR p.user_id=ANY(x.default_profile_ids) LOOP INSERT INTO public.service_slot_assignments(slot_id,assignee_type,profile_id,status)VALUES(sid,'profile',pid,'invited'); END LOOP; END IF;
 END LOOP;
 INSERT INTO public.roster_event_teams(event_id,team_id)SELECT DISTINCT eid,team_id FROM public.service_instance_slots s WHERE instance_id=result.id AND team_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.roster_event_teams r WHERE r.event_id=eid AND r.team_id=s.team_id);
 FOR rid IN SELECT id FROM public.roster_entries WHERE scheduled_date=_date LOOP PERFORM public.sync_service_roster_entry(rid); END LOOP;
 RETURN result; END $$;
REVOKE ALL ON FUNCTION public.create_service_draft(date,uuid,uuid,text,time,uuid,boolean,boolean,boolean,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_service_draft(date,uuid,uuid,text,time,uuid,boolean,boolean,boolean,uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.assign_service_person(_slot_id uuid,_kind text,_person_id uuid DEFAULT NULL,_guest_name text DEFAULT NULL,_role text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE s public.service_instance_slots; i public.service_instances; uid uuid; rid uuid; BEGIN
 SELECT * INTO s FROM public.service_instance_slots WHERE id=_slot_id; SELECT * INTO i FROM public.service_instances WHERE id=s.instance_id FOR UPDATE;
 IF s.id IS NULL OR NOT(public.has_role(auth.uid(),'admin') OR (i.status='draft' AND public.is_team_lead(auth.uid(),s.team_id))) THEN RAISE EXCEPTION 'Not allowed to assign this duty'; END IF;
 IF _kind='profile' THEN SELECT user_id INTO uid FROM public.profiles WHERE id=_person_id; IF uid IS NULL THEN RAISE EXCEPTION 'Person not found'; END IF;
 IF NOT public.has_role(auth.uid(),'admin') AND NOT public.is_team_member(uid,s.team_id) THEN RAISE EXCEPTION 'Choose a member of this team'; END IF;
 IF EXISTS(SELECT 1 FROM public.volunteer_blocked_dates WHERE user_id=uid AND i.service_date BETWEEN blocked_date AND coalesce(end_date,blocked_date)) THEN RAISE EXCEPTION 'This volunteer is unavailable on this date'; END IF;
 IF EXISTS(SELECT 1 FROM public.service_slot_assignments WHERE slot_id=s.id AND profile_id=_person_id) THEN RAISE EXCEPTION 'Already assigned'; END IF;
 IF s.team_id IS NOT NULL THEN INSERT INTO public.roster_entries(team_id,user_id,event_id,scheduled_date,role_description,service_slot_id)VALUES(s.team_id,uid,i.roster_event_id,i.service_date,coalesce(nullif(trim(_role),''),s.title),s.id) RETURNING id INTO rid;
 IF i.status<>'draft' THEN INSERT INTO public.service_slot_assignments(slot_id,assignee_type,profile_id,role_label,roster_entry_id)VALUES(s.id,'profile',_person_id,_role,rid); END IF;
 ELSE INSERT INTO public.service_slot_assignments(slot_id,assignee_type,profile_id,role_label)VALUES(s.id,'profile',_person_id,_role); END IF;
 ELSIF _kind='guest' AND length(trim(_guest_name)) BETWEEN 1 AND 255 THEN INSERT INTO public.service_slot_assignments(slot_id,assignee_type,guest_name,role_label)VALUES(s.id,'guest',trim(_guest_name),_role);
 ELSIF _kind='attendee' AND public.has_role(auth.uid(),'admin') THEN INSERT INTO public.service_slot_assignments(slot_id,assignee_type,attendee_id,role_label)VALUES(s.id,'attendee',_person_id,_role);
 ELSE RAISE EXCEPTION 'Invalid assignment'; END IF;
 END $$;
REVOKE ALL ON FUNCTION public.assign_service_person(uuid,text,uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.assign_service_person(uuid,text,uuid,text,text) TO authenticated;