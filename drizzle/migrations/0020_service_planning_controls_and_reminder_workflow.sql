CREATE OR REPLACE FUNCTION public.guard_service_assignment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE s public.service_instance_slots; i public.service_instances; BEGIN
 IF auth.uid() IS NULL OR public.has_role(auth.uid(),'admin') THEN RETURN COALESCE(NEW,OLD); END IF;
 IF TG_OP='UPDATE' AND pg_trigger_depth()>1 AND OLD.roster_entry_id IS NOT NULL AND NEW.roster_entry_id IS NULL AND (to_jsonb(NEW)-ARRAY['roster_entry_id','updated_at'])=(to_jsonb(OLD)-ARRAY['roster_entry_id','updated_at']) THEN RETURN NEW; END IF;
 SELECT * INTO s FROM public.service_instance_slots WHERE id=COALESCE(NEW.slot_id,OLD.slot_id);
 SELECT * INTO i FROM public.service_instances WHERE id=s.instance_id;
 IF TG_OP='UPDATE' AND NEW.profile_id IS NOT NULL AND EXISTS(SELECT 1 FROM public.profiles WHERE id=OLD.profile_id AND user_id=auth.uid()) AND (to_jsonb(NEW)-ARRAY['status','updated_at'])=(to_jsonb(OLD)-ARRAY['status','updated_at']) THEN RETURN NEW; END IF;
 IF i.status<>'draft' OR NOT public.is_team_lead(auth.uid(),s.team_id) THEN RAISE EXCEPTION 'Published services are locked for team changes'; END IF;
 IF TG_OP='UPDATE' AND NOT (pg_trigger_depth()>1 AND (to_jsonb(NEW)-ARRAY['profile_id','role_label','status','updated_at'])=(to_jsonb(OLD)-ARRAY['profile_id','role_label','status','updated_at'])) THEN RAISE EXCEPTION 'Remove and reassign a duty instead'; END IF;
 IF TG_OP IN('INSERT','UPDATE') AND NEW.assignee_type='profile' AND NOT EXISTS(SELECT 1 FROM public.profiles p JOIN public.team_members m ON m.user_id=p.user_id WHERE p.id=NEW.profile_id AND m.team_id=s.team_id) THEN RAISE EXCEPTION 'Choose a member of this team'; END IF;
 IF TG_OP='INSERT' AND NEW.assignee_type='attendee' THEN RAISE EXCEPTION 'Only admins may assign directory contacts'; END IF;
 RETURN COALESCE(NEW,OLD); END $$;
CREATE OR REPLACE FUNCTION public.remove_service_assignment(_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE a public.service_slot_assignments; s public.service_instance_slots; i public.service_instances; BEGIN
 SELECT * INTO a FROM public.service_slot_assignments WHERE id=_id; IF a.id IS NULL THEN RETURN; END IF;
 SELECT * INTO s FROM public.service_instance_slots WHERE id=a.slot_id; SELECT * INTO i FROM public.service_instances WHERE id=s.instance_id FOR UPDATE;
 IF NOT(public.has_role(auth.uid(),'admin') OR (i.status='draft' AND public.is_team_lead(auth.uid(),s.team_id))) THEN RAISE EXCEPTION 'Not allowed to remove this assignment'; END IF;
 IF a.roster_entry_id IS NOT NULL THEN DELETE FROM public.roster_entries WHERE id=a.roster_entry_id; END IF;
 DELETE FROM public.service_slot_assignments WHERE id=_id; END $$;
REVOKE ALL ON FUNCTION public.remove_service_assignment(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.remove_service_assignment(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.save_service_automation(_settings jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE tid uuid; old_value jsonb; BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
 IF jsonb_typeof(_settings)<>'object' OR (_settings->>'weeks_ahead')::int NOT BETWEEN 1 AND 12 OR (_settings->>'timezone') NOT IN('Europe/London','America/Los_Angeles') OR jsonb_typeof(_settings->'enabled')<>'boolean' OR jsonb_typeof(_settings->'reminder_enabled')<>'boolean' THEN RAISE EXCEPTION 'Invalid weekly settings'; END IF;
 tid:=(_settings->>'default_template_id')::uuid; IF NOT EXISTS(SELECT 1 FROM public.service_templates WHERE id=tid AND is_active) THEN RAISE EXCEPTION 'Choose an active default template'; END IF;
 SELECT value INTO old_value FROM public.app_settings WHERE key='service_automation' FOR UPDATE;
 UPDATE public.service_templates SET is_default=false WHERE is_default AND id<>tid; UPDATE public.service_templates SET is_default=true WHERE id=tid;
 UPDATE public.app_settings SET value=_settings||jsonb_build_object('event_id',old_value->>'event_id'),updated_at=now(),updated_by=auth.uid() WHERE key='service_automation'; END $$;
REVOKE ALL ON FUNCTION public.save_service_automation(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_service_automation(jsonb) TO authenticated;
INSERT INTO public.email_templates(id,slug,name,subject,body_html,placeholders,category) VALUES('94054904-6014-4416-8da5-f266e4b71870','weekly-service-admin-reminder','Weekly service admin reminder','Order of Service · {{date}} · {{status}}','<p>Hello {{first_name}},</p><p>The Order of Service for {{date}} is <strong>{{status}}</strong>.</p><p>{{readiness}}</p><p><a href="{{service_url}}">Review or create the service plan</a></p>','{first_name,date,status,readiness,service_url}','general');
INSERT INTO public.events(id,slug,name,description,lead_type,status,is_template) VALUES('d081706a-3646-4d32-8138-5024e8826a44','weekly-service-planning','Weekly Service Planning','Admin readiness reminder for the upcoming Sunday.','visit','draft',true);
INSERT INTO public.event_workflow_steps(event_id,order_index,name,channel,email_template_id,anchor,offset_minutes,send_at_local_time,requires_approval,active) VALUES('d081706a-3646-4d32-8138-5024e8826a44',0,'Tuesday admin reminder','email','94054904-6014-4416-8da5-f266e4b71870','event_start',-7200,'09:00',false,true);
UPDATE public.app_settings SET value=value||'{"event_id":"d081706a-3646-4d32-8138-5024e8826a44"}'::jsonb WHERE key='service_automation';