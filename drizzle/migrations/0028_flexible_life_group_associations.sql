ALTER TABLE public.life_groups DROP CONSTRAINT life_groups_parent_id_fkey;
ALTER TABLE public.life_groups ADD CONSTRAINT life_groups_parent_id_fkey FOREIGN KEY(parent_id) REFERENCES public.life_groups(id) ON DELETE SET NULL;
ALTER TABLE public.life_group_members DROP CONSTRAINT life_group_members_household_id_fkey;
ALTER TABLE public.life_group_members ADD CONSTRAINT life_group_members_household_id_fkey FOREIGN KEY(household_id) REFERENCES public.life_groups(id) ON DELETE CASCADE;
CREATE OR REPLACE FUNCTION public.guard_life_group() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _admin boolean:=coalesce(public.has_role(auth.uid(),'admin'),false); _levels text[]:=ARRAY['campus','hub','network','community','household']; _parent_level text; _detaching_deleted_parent boolean:=false;
BEGIN
 IF TG_OP='UPDATE' THEN
  _detaching_deleted_parent:=OLD.parent_id IS NOT NULL AND NEW.parent_id IS NULL AND NOT EXISTS(SELECT 1 FROM public.life_groups WHERE id=OLD.parent_id);
  IF NEW.level IS DISTINCT FROM OLD.level THEN
   IF NOT _admin AND NOT coalesce(public.can_manage_life_group(OLD.parent_id),false) THEN RAISE EXCEPTION 'Only administrators or parent leadership can change a group level'; END IF;
   IF EXISTS(SELECT 1 FROM public.life_groups WHERE parent_id=OLD.id) OR EXISTS(SELECT 1 FROM public.life_group_members WHERE household_id=OLD.id) OR NEW.leader_person_key IS NOT NULL OR NEW.pastor_user_id IS NOT NULL THEN RAISE EXCEPTION 'Only an empty group without leadership can change level'; END IF;
  END IF;
  IF NEW.parent_id IS DISTINCT FROM OLD.parent_id AND NOT _detaching_deleted_parent THEN
   IF NOT _admin AND (NOT coalesce(public.can_manage_life_group(OLD.parent_id),false) OR NEW.parent_id IS NULL OR NOT coalesce(public.can_manage_life_group(NEW.parent_id),false)) THEN RAISE EXCEPTION 'Moving groups requires authority over both associations'; END IF;
   IF OLD.leader_person_key IS NOT NULL AND EXISTS(SELECT 1 FROM public.life_groups WHERE id=OLD.parent_id AND leader_person_key=OLD.leader_person_key) THEN RAISE EXCEPTION 'Replace the higher group leader before moving this group'; END IF;
  END IF;
 END IF;
 IF NEW.parent_id IS NOT NULL THEN
  SELECT level INTO _parent_level FROM public.life_groups WHERE id=NEW.parent_id FOR UPDATE;
  IF NEW.parent_id=NEW.id OR _parent_level IS NULL OR array_position(_levels,_parent_level)>=array_position(_levels,NEW.level) THEN RAISE EXCEPTION 'Choose a higher-level parent'; END IF;
 END IF;
 IF NEW.level='campus' THEN
  IF NEW.parent_id IS NOT NULL OR NEW.leader_person_key IS NOT NULL THEN RAISE EXCEPTION 'Campus must be headed by a campus pastor'; END IF;
  IF TG_OP='INSERT' THEN IF NOT _admin THEN RAISE EXCEPTION 'Only administrators create campuses'; END IF;
  ELSIF NEW.pastor_user_id IS DISTINCT FROM OLD.pastor_user_id AND NOT _admin THEN RAISE EXCEPTION 'Only administrators appoint campus pastors'; END IF;
  IF NEW.pastor_user_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.profiles WHERE user_id=NEW.pastor_user_id) THEN RAISE EXCEPTION 'Choose an existing account for campus pastor'; END IF;
 ELSE
  IF NEW.pastor_user_id IS NOT NULL THEN RAISE EXCEPTION 'Only campuses have a campus pastor'; END IF;
  IF TG_OP='INSERT' THEN IF NOT _admin AND (NEW.parent_id IS NULL OR NOT coalesce(public.can_manage_life_group(NEW.parent_id),false)) THEN RAISE EXCEPTION 'Only administrators create standalone groups'; END IF;
  ELSIF NEW.leader_person_key IS DISTINCT FROM OLD.leader_person_key AND NOT _admin AND NOT coalesce(public.can_manage_life_group(NEW.parent_id),false) THEN RAISE EXCEPTION 'Leadership appointments belong to the parent leader'; END IF;
  IF NEW.leader_person_key IS NOT NULL THEN
   NEW.leader_person_key:=public.group_person_key(NEW.leader_person_key);
   IF NEW.level='household' THEN
    IF NOT EXISTS(SELECT 1 FROM public.life_group_members WHERE household_id=NEW.id AND person_key=NEW.leader_person_key) THEN RAISE EXCEPTION 'Household leader must be one of its members'; END IF;
   ELSIF NOT EXISTS(SELECT 1 FROM public.life_groups WHERE parent_id=NEW.id AND leader_person_key=NEW.leader_person_key) THEN RAISE EXCEPTION 'Leader must lead a directly associated group'; END IF;
  END IF;
 END IF;
 IF TG_OP='UPDATE' THEN IF NEW.leader_person_key IS DISTINCT FROM OLD.leader_person_key AND OLD.leader_person_key IS NOT NULL AND EXISTS(SELECT 1 FROM public.life_groups WHERE id=OLD.parent_id AND leader_person_key=OLD.leader_person_key) THEN RAISE EXCEPTION 'Change the higher-level leader first'; END IF; END IF;
 RETURN NEW;
END $$;
CREATE FUNCTION public.prepare_life_group_delete() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _ancestor record;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) AND NOT coalesce(public.can_manage_life_group(OLD.parent_id),false) THEN RAISE EXCEPTION 'Parent leadership or administrator access required to delete'; END IF;
 IF OLD.leader_person_key IS NOT NULL THEN
  FOR _ancestor IN WITH RECURSIVE ancestors AS (SELECT id,parent_id,leader_person_key,1 AS depth FROM public.life_groups WHERE id=OLD.parent_id UNION ALL SELECT g.id,g.parent_id,g.leader_person_key,a.depth+1 FROM public.life_groups g JOIN ancestors a ON g.id=a.parent_id) SELECT id FROM ancestors WHERE leader_person_key=OLD.leader_person_key ORDER BY depth DESC LOOP
   UPDATE public.life_groups SET leader_person_key=NULL WHERE id=_ancestor.id;
  END LOOP;
 END IF;
 RETURN OLD;
END $$;
REVOKE ALL ON FUNCTION public.prepare_life_group_delete() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER prepare_life_group_delete BEFORE DELETE ON public.life_groups FOR EACH ROW EXECUTE FUNCTION public.prepare_life_group_delete();
CREATE FUNCTION public.create_life_group_with_children(_name text,_level text,_parent_id uuid,_child_ids uuid[]) RETURNS public.life_groups LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _group public.life_groups; _child public.life_groups; _admin boolean:=coalesce(public.has_role(auth.uid(),'admin'),false); _levels text[]:=ARRAY['campus','hub','network','community','household'];
BEGIN
 IF auth.uid() IS NULL OR (NOT _admin AND (_parent_id IS NULL OR NOT coalesce(public.can_manage_life_group(_parent_id),false))) THEN RAISE EXCEPTION 'Group creation access required'; END IF;
 IF _level='campus' AND NOT _admin THEN RAISE EXCEPTION 'Only administrators create campuses'; END IF;
 IF cardinality(_child_ids) IS NULL OR cardinality(_child_ids)=0 THEN RAISE EXCEPTION 'Choose groups to associate'; END IF;
 FOR _child IN SELECT * FROM public.life_groups WHERE id=ANY(_child_ids) ORDER BY id FOR UPDATE LOOP
  IF array_position(_levels,_child.level) IS NULL OR array_position(_levels,_child.level)<=array_position(_levels,_level) OR _child.parent_id IS DISTINCT FROM _parent_id OR (NOT _admin AND NOT coalesce(public.can_manage_life_group(_child.parent_id),false)) THEN RAISE EXCEPTION 'Selected groups must share the chosen association and be lower-level groups you can manage'; END IF;
 END LOOP;
 IF (SELECT count(*) FROM public.life_groups WHERE id=ANY(_child_ids))<>(SELECT count(DISTINCT x) FROM unnest(_child_ids) x) THEN RAISE EXCEPTION 'Selected group unavailable'; END IF;
 INSERT INTO public.life_groups(name,level,parent_id) VALUES(_name,_level,_parent_id) RETURNING * INTO _group;
 UPDATE public.life_groups SET parent_id=_group.id WHERE id=ANY(_child_ids);
 RETURN _group;
END $$;
REVOKE ALL ON FUNCTION public.create_life_group_with_children(text,text,uuid,uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_life_group_with_children(text,text,uuid,uuid[]) TO authenticated,service_role;