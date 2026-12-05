CREATE OR REPLACE FUNCTION public.guard_service_assignment()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE s public.service_instance_slots; i public.service_instances; BEGIN
 IF auth.uid() IS NULL OR public.has_role(auth.uid(),'admin') THEN RETURN COALESCE(NEW,OLD); END IF;
 -- Roster sync (nested trigger) mirrors a roster entry the caller was already allowed to change
 IF pg_trigger_depth()>1 AND ((TG_OP='DELETE' AND OLD.roster_entry_id IS NOT NULL) OR (TG_OP<>'DELETE' AND NEW.roster_entry_id IS NOT NULL AND NEW.assignee_type='profile')) THEN RETURN COALESCE(NEW,OLD); END IF;
 IF TG_OP='UPDATE' AND pg_trigger_depth()>1 AND OLD.roster_entry_id IS NOT NULL AND NEW.roster_entry_id IS NULL AND (to_jsonb(NEW)-ARRAY['roster_entry_id','updated_at'])=(to_jsonb(OLD)-ARRAY['roster_entry_id','updated_at']) THEN RETURN NEW; END IF;
 SELECT * INTO s FROM public.service_instance_slots WHERE id=COALESCE(NEW.slot_id,OLD.slot_id);
 SELECT * INTO i FROM public.service_instances WHERE id=s.instance_id;
 IF TG_OP='UPDATE' AND NEW.profile_id IS NOT NULL AND EXISTS(SELECT 1 FROM public.profiles WHERE id=OLD.profile_id AND user_id=auth.uid()) AND (to_jsonb(NEW)-ARRAY['status','updated_at'])=(to_jsonb(OLD)-ARRAY['status','updated_at']) THEN RETURN NEW; END IF;
 IF i.status<>'draft' OR NOT public.is_team_lead(auth.uid(),s.team_id) THEN RAISE EXCEPTION 'Published services are locked for team changes'; END IF;
 IF TG_OP='UPDATE' AND NOT (pg_trigger_depth()>1 AND (to_jsonb(NEW)-ARRAY['profile_id','role_label','status','updated_at'])=(to_jsonb(OLD)-ARRAY['profile_id','role_label','status','updated_at'])) THEN RAISE EXCEPTION 'Remove and reassign a duty instead'; END IF;
 IF TG_OP IN('INSERT','UPDATE') AND NEW.assignee_type='profile' AND NOT EXISTS(SELECT 1 FROM public.profiles p JOIN public.team_members m ON m.user_id=p.user_id WHERE p.id=NEW.profile_id AND m.team_id=s.team_id) THEN RAISE EXCEPTION 'Choose a member of this team'; END IF;
 IF TG_OP='INSERT' AND NEW.assignee_type='attendee' THEN RAISE EXCEPTION 'Only admins may assign directory contacts'; END IF;
 RETURN COALESCE(NEW,OLD); END $function$;