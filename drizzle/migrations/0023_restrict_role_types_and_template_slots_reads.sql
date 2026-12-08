DROP POLICY IF EXISTS "Authenticated can read team role types" ON public.team_role_types;
CREATE POLICY "Team members and leaders read team role types" ON public.team_role_types FOR SELECT TO authenticated
USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff') OR public.is_any_team_lead(auth.uid()) OR public.is_team_member(auth.uid(), team_id));
DROP POLICY IF EXISTS "Auth read template slots" ON public.service_template_slots;
CREATE POLICY "Leaders read template slots" ON public.service_template_slots FOR SELECT TO authenticated
USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff') OR public.is_any_team_lead(auth.uid()));