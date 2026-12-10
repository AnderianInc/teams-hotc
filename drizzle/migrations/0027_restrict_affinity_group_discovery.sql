DROP POLICY IF EXISTS affinity_read ON public.affinity_groups;
CREATE POLICY affinity_read ON public.affinity_groups FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()))
  OR EXISTS (SELECT 1 FROM public.team_members tm WHERE tm.user_id = (SELECT auth.uid()))
  OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = (SELECT auth.uid()) AND p.attendee_id IS NOT NULL)
  OR public.can_view_affinity_group(id)
);