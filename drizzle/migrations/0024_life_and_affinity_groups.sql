CREATE TABLE public.life_groups (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 120),level text NOT NULL CHECK(level IN ('campus','hub','network','community','household')),parent_id uuid REFERENCES public.life_groups(id),leader_person_key text,pastor_user_id uuid,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.life_groups TO authenticated; GRANT ALL ON public.life_groups TO service_role; ALTER TABLE public.life_groups ENABLE ROW LEVEL SECURITY;
CREATE INDEX life_groups_parent_idx ON public.life_groups(parent_id); CREATE INDEX life_groups_pastor_idx ON public.life_groups(pastor_user_id);
CREATE TABLE public.life_group_members (person_key text PRIMARY KEY,household_id uuid NOT NULL REFERENCES public.life_groups(id),joined_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.life_group_members TO authenticated; GRANT ALL ON public.life_group_members TO service_role; ALTER TABLE public.life_group_members ENABLE ROW LEVEL SECURITY; CREATE INDEX life_group_members_household_idx ON public.life_group_members(household_id);
CREATE TABLE public.affinity_groups (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 120),category text NOT NULL DEFAULT 'General' CHECK(length(trim(category)) BETWEEN 1 AND 80),description text NOT NULL DEFAULT '' CHECK(length(description)<=2000),leader_user_id uuid,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.affinity_groups TO authenticated; GRANT ALL ON public.affinity_groups TO service_role; ALTER TABLE public.affinity_groups ENABLE ROW LEVEL SECURITY; CREATE INDEX affinity_groups_leader_idx ON public.affinity_groups(leader_user_id);
CREATE TABLE public.affinity_group_members (group_id uuid NOT NULL REFERENCES public.affinity_groups(id),person_key text NOT NULL,joined_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(group_id,person_key));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.affinity_group_members TO authenticated; GRANT ALL ON public.affinity_group_members TO service_role; ALTER TABLE public.affinity_group_members ENABLE ROW LEVEL SECURITY; CREATE INDEX affinity_group_members_person_idx ON public.affinity_group_members(person_key);
CREATE FUNCTION public.group_person_key(_key text) RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ DECLARE _id uuid; _attendee uuid; BEGIN IF _key IS NULL OR _key !~ '^[ap]:[0-9a-fA-F-]{36}$' THEN RAISE EXCEPTION 'Invalid person'; END IF; _id:=substring(_key from 3)::uuid; IF left(_key,2)='a:' THEN IF NOT EXISTS(SELECT 1 FROM public.attendees WHERE id=_id) THEN RAISE EXCEPTION 'Person not found'; END IF; RETURN 'a:'||_id::text; END IF; SELECT attendee_id INTO _attendee FROM public.profiles WHERE id=_id; IF NOT FOUND THEN RAISE EXCEPTION 'Person not found'; END IF; RETURN CASE WHEN _attendee IS NULL THEN 'p:'||_id::text ELSE 'a:'||_attendee::text END; END $$;
CREATE FUNCTION public.group_person_is_self(_key text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.profiles p WHERE p.user_id=(select auth.uid()) AND (_key='p:'||p.id::text OR _key='a:'||p.attendee_id::text)); $$;
CREATE FUNCTION public.can_manage_life_group(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ WITH RECURSIVE ancestors AS (SELECT id,parent_id,leader_person_key,pastor_user_id FROM public.life_groups WHERE id=_id UNION ALL SELECT g.id,g.parent_id,g.leader_person_key,g.pastor_user_id FROM public.life_groups g JOIN ancestors a ON g.id=a.parent_id) SELECT (select public.has_role((select auth.uid()),'admin')) OR EXISTS(SELECT 1 FROM ancestors WHERE pastor_user_id=(select auth.uid()) OR public.group_person_is_self(leader_person_key)); $$;
CREATE FUNCTION public.can_view_life_group(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ WITH RECURSIVE mine AS (SELECT g.id,g.parent_id FROM public.life_group_members m JOIN public.life_groups g ON g.id=m.household_id WHERE public.group_person_is_self(m.person_key) UNION ALL SELECT g.id,g.parent_id FROM public.life_groups g JOIN mine m ON g.id=m.parent_id) SELECT public.can_manage_life_group(_id) OR EXISTS(SELECT 1 FROM mine WHERE id=_id); $$;
CREATE FUNCTION public.can_manage_affinity_group(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT (select public.has_role((select auth.uid()),'admin')) OR EXISTS(SELECT 1 FROM public.affinity_groups WHERE id=_id AND leader_user_id=(select auth.uid())); $$;
CREATE FUNCTION public.can_view_affinity_group(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.can_manage_affinity_group(_id) OR EXISTS(SELECT 1 FROM public.affinity_group_members WHERE group_id=_id AND public.group_person_is_self(person_key)); $$;
CREATE POLICY life_groups_read ON public.life_groups FOR SELECT TO authenticated USING(public.can_view_life_group(id));
CREATE POLICY life_groups_insert ON public.life_groups FOR INSERT TO authenticated WITH CHECK((select public.has_role((select auth.uid()),'admin')) OR (level<>'campus' AND public.can_manage_life_group(parent_id)));
CREATE POLICY life_groups_update ON public.life_groups FOR UPDATE TO authenticated USING(public.can_manage_life_group(id)) WITH CHECK(public.can_manage_life_group(id));
CREATE POLICY life_groups_delete ON public.life_groups FOR DELETE TO authenticated USING((select public.has_role((select auth.uid()),'admin')) OR public.can_manage_life_group(parent_id));
CREATE POLICY life_members_read ON public.life_group_members FOR SELECT TO authenticated USING(public.can_view_life_group(household_id));
CREATE POLICY life_members_insert ON public.life_group_members FOR INSERT TO authenticated WITH CHECK(public.can_manage_life_group(household_id));
CREATE POLICY life_members_update ON public.life_group_members FOR UPDATE TO authenticated USING(public.can_manage_life_group(household_id)) WITH CHECK(public.can_manage_life_group(household_id));
CREATE POLICY life_members_delete ON public.life_group_members FOR DELETE TO authenticated USING(public.can_manage_life_group(household_id));
CREATE POLICY affinity_read ON public.affinity_groups FOR SELECT TO authenticated USING(public.can_view_affinity_group(id));
CREATE POLICY affinity_insert ON public.affinity_groups FOR INSERT TO authenticated WITH CHECK((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY affinity_update ON public.affinity_groups FOR UPDATE TO authenticated USING(public.can_manage_affinity_group(id)) WITH CHECK(public.can_manage_affinity_group(id));
CREATE POLICY affinity_delete ON public.affinity_groups FOR DELETE TO authenticated USING((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY affinity_members_read ON public.affinity_group_members FOR SELECT TO authenticated USING(public.can_view_affinity_group(group_id));
CREATE POLICY affinity_members_insert ON public.affinity_group_members FOR INSERT TO authenticated WITH CHECK(public.can_manage_affinity_group(group_id));
CREATE POLICY affinity_members_update ON public.affinity_group_members FOR UPDATE TO authenticated USING(public.can_manage_affinity_group(group_id)) WITH CHECK(public.can_manage_affinity_group(group_id));
CREATE POLICY affinity_members_delete ON public.affinity_group_members FOR DELETE TO authenticated USING(public.can_manage_affinity_group(group_id));
CREATE FUNCTION public.guard_life_group() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE parent_level text; expected_level text; _admin boolean:=coalesce(public.has_role(auth.uid(),'admin'),false);
BEGIN
 IF TG_OP='UPDATE' THEN IF NEW.level IS DISTINCT FROM OLD.level OR NEW.parent_id IS DISTINCT FROM OLD.parent_id THEN RAISE EXCEPTION 'Group level and parent cannot be changed'; END IF; END IF;
 IF NEW.level='campus' THEN
  IF NEW.parent_id IS NOT NULL OR NEW.leader_person_key IS NOT NULL THEN RAISE EXCEPTION 'Campus must be headed by a campus pastor'; END IF;
  IF TG_OP='INSERT' THEN IF NOT _admin THEN RAISE EXCEPTION 'Only administrators appoint campus pastors'; END IF;
  ELSIF NEW.pastor_user_id IS DISTINCT FROM OLD.pastor_user_id AND NOT _admin THEN RAISE EXCEPTION 'Only administrators appoint campus pastors'; END IF;
  IF NEW.pastor_user_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.profiles WHERE user_id=NEW.pastor_user_id) THEN RAISE EXCEPTION 'Choose an existing account for campus pastor'; END IF;
 ELSE
  SELECT level INTO parent_level FROM public.life_groups WHERE id=NEW.parent_id;
  expected_level:=CASE NEW.level WHEN 'hub' THEN 'campus' WHEN 'network' THEN 'hub' WHEN 'community' THEN 'network' WHEN 'household' THEN 'community' END;
  IF parent_level IS DISTINCT FROM expected_level THEN RAISE EXCEPTION 'Invalid hierarchy level'; END IF;
  IF NEW.pastor_user_id IS NOT NULL THEN RAISE EXCEPTION 'Only campuses have a campus pastor'; END IF;
  IF TG_OP='INSERT' THEN IF NOT _admin AND NOT public.can_manage_life_group(NEW.parent_id) THEN RAISE EXCEPTION 'Leadership appointments belong to the parent leader'; END IF;
  ELSIF NEW.leader_person_key IS DISTINCT FROM OLD.leader_person_key AND NOT _admin AND NOT public.can_manage_life_group(NEW.parent_id) THEN RAISE EXCEPTION 'Leadership appointments belong to the parent leader'; END IF;
  IF NEW.leader_person_key IS NOT NULL THEN
   NEW.leader_person_key:=public.group_person_key(NEW.leader_person_key);
   IF NEW.level='household' THEN IF NOT EXISTS(SELECT 1 FROM public.life_group_members WHERE household_id=NEW.id AND person_key=NEW.leader_person_key) THEN RAISE EXCEPTION 'Household leader must be one of its members'; END IF;
   ELSIF NOT EXISTS(SELECT 1 FROM public.life_groups WHERE parent_id=NEW.id AND leader_person_key=NEW.leader_person_key) THEN RAISE EXCEPTION 'Leader must be one of the leaders directly below'; END IF;
  END IF;
 END IF;
 IF TG_OP='UPDATE' THEN IF NEW.leader_person_key IS DISTINCT FROM OLD.leader_person_key AND OLD.leader_person_key IS NOT NULL AND EXISTS(SELECT 1 FROM public.life_groups WHERE id=OLD.parent_id AND leader_person_key=OLD.leader_person_key) THEN RAISE EXCEPTION 'Change the higher-level leader first'; END IF; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_life_group BEFORE INSERT OR UPDATE ON public.life_groups FOR EACH ROW EXECUTE FUNCTION public.guard_life_group();
CREATE FUNCTION public.guard_group_membership() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_OP<>'DELETE' THEN
  NEW.person_key:=public.group_person_key(NEW.person_key);
  IF TG_OP='UPDATE' AND NEW.person_key IS DISTINCT FROM OLD.person_key THEN RAISE EXCEPTION 'Membership identity cannot be changed'; END IF;
  IF TG_TABLE_NAME='life_group_members' THEN IF NOT EXISTS(SELECT 1 FROM public.life_groups WHERE id=NEW.household_id AND level='household') THEN RAISE EXCEPTION 'Members must belong to a household'; END IF; END IF;
 END IF;
 IF TG_TABLE_NAME='life_group_members' THEN
  IF TG_OP='DELETE' THEN IF EXISTS(SELECT 1 FROM public.life_groups WHERE leader_person_key=OLD.person_key) THEN RAISE EXCEPTION 'Replace this person as leader before moving or removing them'; END IF;
  ELSIF TG_OP='UPDATE' THEN IF NEW.household_id IS DISTINCT FROM OLD.household_id AND EXISTS(SELECT 1 FROM public.life_groups WHERE leader_person_key=OLD.person_key) THEN RAISE EXCEPTION 'Replace this person as leader before moving or removing them'; END IF; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER guard_life_membership BEFORE INSERT OR UPDATE OR DELETE ON public.life_group_members FOR EACH ROW EXECUTE FUNCTION public.guard_group_membership();
CREATE TRIGGER guard_affinity_membership BEFORE INSERT OR UPDATE ON public.affinity_group_members FOR EACH ROW EXECUTE FUNCTION public.guard_group_membership();
CREATE FUNCTION public.guard_affinity_leader() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF TG_OP='INSERT' THEN IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only administrators appoint affinity leaders'; END IF;
 ELSIF NEW.leader_user_id IS DISTINCT FROM OLD.leader_user_id AND NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only administrators appoint affinity leaders'; END IF;
 IF NEW.leader_user_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.profiles WHERE user_id=NEW.leader_user_id) THEN RAISE EXCEPTION 'Choose an existing account for leader'; END IF; RETURN NEW; END $$;
CREATE TRIGGER guard_affinity_leader BEFORE INSERT OR UPDATE ON public.affinity_groups FOR EACH ROW EXECUTE FUNCTION public.guard_affinity_leader();
CREATE FUNCTION public.group_directory_search(_search text DEFAULT '',_group_id uuid DEFAULT NULL,_kind text DEFAULT 'life',_unassigned boolean DEFAULT false,_offset integer DEFAULT 0) RETURNS TABLE(person_key text,display_name text,user_id uuid,household_id uuid) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE _admin boolean:=coalesce(public.has_role(auth.uid(),'admin'),false); _allowed boolean;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 _allowed:=CASE WHEN _kind='life' THEN public.can_manage_life_group(_group_id) WHEN _kind='affinity' THEN public.can_manage_affinity_group(_group_id) ELSE false END;
 IF NOT _admin AND NOT _allowed THEN RAISE EXCEPTION 'Group management access required'; END IF;
 RETURN QUERY WITH people AS (SELECT 'a:'||a.id::text AS k,trim(a.first_name||' '||a.last_name) AS n,(SELECT p.user_id FROM public.profiles p WHERE p.attendee_id=a.id ORDER BY p.created_at LIMIT 1) AS u FROM public.attendees a UNION ALL SELECT 'p:'||p.id::text,p.full_name,p.user_id FROM public.profiles p WHERE p.attendee_id IS NULL)
 SELECT p.k,p.n,p.u,m.household_id FROM people p LEFT JOIN public.life_group_members m ON m.person_key=p.k WHERE p.n ILIKE '%'||left(_search,120)||'%' AND (NOT _unassigned OR m.person_key IS NULL) AND (_admin OR _kind='affinity' OR m.person_key IS NULL OR public.can_manage_life_group(m.household_id)) ORDER BY p.n,p.k LIMIT 50 OFFSET greatest(0,least(_offset,100000));
END $$;
CREATE FUNCTION public.group_member_names(_group_id uuid,_kind text DEFAULT 'life') RETURNS TABLE(person_key text,display_name text) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ DECLARE _allowed boolean; BEGIN
 _allowed:=CASE WHEN _kind='life' THEN public.can_view_life_group(_group_id) WHEN _kind='affinity' THEN public.can_view_affinity_group(_group_id) ELSE false END;
 IF auth.uid() IS NULL OR NOT _allowed THEN RAISE EXCEPTION 'Group access required'; END IF;
 RETURN QUERY WITH members AS (SELECT m.person_key AS k FROM public.life_group_members m WHERE _kind='life' AND m.household_id=_group_id UNION ALL SELECT m.person_key FROM public.affinity_group_members m WHERE _kind='affinity' AND m.group_id=_group_id)
 SELECT m.k,coalesce(a.first_name||' '||a.last_name,p.full_name,'Removed contact') FROM members m LEFT JOIN public.attendees a ON m.k='a:'||a.id::text LEFT JOIN public.profiles p ON m.k='p:'||p.id::text ORDER BY 2;
END $$;
CREATE FUNCTION public.group_access_summary() RETURNS TABLE(id uuid,kind text,can_manage boolean,can_appoint boolean,leader_name text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT g.id,'life',public.can_manage_life_group(g.id),(select public.has_role((select auth.uid()),'admin')) OR public.can_manage_life_group(g.parent_id),coalesce(a.first_name||' '||a.last_name,p.full_name,cp.full_name) FROM public.life_groups g LEFT JOIN public.attendees a ON g.leader_person_key='a:'||a.id::text LEFT JOIN public.profiles p ON g.leader_person_key='p:'||p.id::text LEFT JOIN public.profiles cp ON cp.user_id=g.pastor_user_id WHERE public.can_view_life_group(g.id)
 UNION ALL SELECT g.id,'affinity',public.can_manage_affinity_group(g.id),(select public.has_role((select auth.uid()),'admin')),p.full_name FROM public.affinity_groups g LEFT JOIN public.profiles p ON p.user_id=g.leader_user_id WHERE public.can_view_affinity_group(g.id);
$$;
REVOKE ALL ON FUNCTION public.group_person_key(text),public.group_person_is_self(text),public.can_manage_life_group(uuid),public.can_view_life_group(uuid),public.can_manage_affinity_group(uuid),public.can_view_affinity_group(uuid),public.group_directory_search(text,uuid,text,boolean,integer),public.group_member_names(uuid,text),public.group_access_summary(),public.guard_life_group(),public.guard_group_membership(),public.guard_affinity_leader() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.group_person_key(text),public.group_person_is_self(text),public.can_manage_life_group(uuid),public.can_view_life_group(uuid),public.can_manage_affinity_group(uuid),public.can_view_affinity_group(uuid),public.group_directory_search(text,uuid,text,boolean,integer),public.group_member_names(uuid,text),public.group_access_summary() TO authenticated,service_role;