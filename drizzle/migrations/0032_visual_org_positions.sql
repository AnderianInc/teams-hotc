CREATE TABLE public.org_positions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 160),
 parent_id uuid REFERENCES public.org_positions(id) ON DELETE SET NULL,
 profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
 team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL,
 x double precision, y double precision,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((x IS NULL AND y IS NULL) OR (x BETWEEN -100000 AND 100000 AND y BETWEEN -100000 AND 100000))
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.org_positions TO authenticated;
GRANT ALL ON public.org_positions TO service_role;
ALTER TABLE public.org_positions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage organogram" ON public.org_positions FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE INDEX org_positions_parent_idx ON public.org_positions(parent_id);
CREATE INDEX org_positions_profile_idx ON public.org_positions(profile_id);
CREATE INDEX org_positions_team_idx ON public.org_positions(team_id);
INSERT INTO public.org_positions(id,title,profile_id,team_id) SELECT p.user_id,coalesce(nullif(trim(p.staff_title),''),r.name,'Staff'),p.id,p.org_team_id FROM public.profiles p LEFT JOIN public.staff_roles r ON r.id=p.staff_role_id WHERE p.is_staff;
UPDATE public.org_positions o SET parent_id=p.reports_to_user_id FROM public.profiles p WHERE o.profile_id=p.id AND p.reports_to_user_id IN (SELECT id FROM public.org_positions) AND p.reports_to_user_id<>o.id;
CREATE FUNCTION public.guard_org_position() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(9183462);
 IF NEW.parent_id IS NOT NULL AND EXISTS (WITH RECURSIVE ancestors AS (SELECT id,parent_id FROM public.org_positions WHERE id=NEW.parent_id UNION SELECT o.id,o.parent_id FROM public.org_positions o JOIN ancestors a ON o.id=a.parent_id) SELECT 1 FROM ancestors WHERE id=NEW.id) THEN RAISE EXCEPTION 'A role cannot report to itself or one of its descendants'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_org_position BEFORE INSERT OR UPDATE ON public.org_positions FOR EACH ROW EXECUTE FUNCTION public.guard_org_position();
CREATE FUNCTION public.organogram_chart() RETURNS TABLE(id uuid,title text,parent_id uuid,team_id uuid,x double precision,y double precision,full_name text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT o.id,o.title,o.parent_id,o.team_id,o.x,o.y,p.full_name FROM public.org_positions o LEFT JOIN public.profiles p ON p.id=o.profile_id ORDER BY o.created_at,o.id $$;
REVOKE ALL ON FUNCTION public.organogram_chart() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.organogram_chart() TO anon,authenticated,service_role;
CREATE FUNCTION public.save_org_position(_id uuid,_title text,_parent_id uuid,_profile_id uuid,_team_id uuid,_above_id uuid DEFAULT NULL) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE result_id uuid; previous_parent uuid;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only admins can change the organogram'; END IF;
 PERFORM pg_advisory_xact_lock(9183462);
 IF _above_id IS NOT NULL THEN
  IF _id IS NOT NULL THEN RAISE EXCEPTION 'Only new roles may be inserted above another role'; END IF;
  SELECT parent_id INTO previous_parent FROM public.org_positions WHERE id=_above_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'The selected role no longer exists'; END IF;
  INSERT INTO public.org_positions(title,parent_id,profile_id,team_id) VALUES(trim(_title),previous_parent,_profile_id,_team_id) RETURNING id INTO result_id;
  UPDATE public.org_positions SET parent_id=result_id WHERE id=_above_id;
 ELSIF _id IS NULL THEN
  INSERT INTO public.org_positions(title,parent_id,profile_id,team_id) VALUES(trim(_title),_parent_id,_profile_id,_team_id) RETURNING id INTO result_id;
 ELSE
  UPDATE public.org_positions SET title=trim(_title),parent_id=_parent_id,profile_id=_profile_id,team_id=_team_id WHERE id=_id RETURNING id INTO result_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'The selected role no longer exists'; END IF;
 END IF;
 RETURN result_id;
END $$;
REVOKE ALL ON FUNCTION public.save_org_position(uuid,text,uuid,uuid,uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_org_position(uuid,text,uuid,uuid,uuid,uuid) TO authenticated,service_role;