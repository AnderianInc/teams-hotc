CREATE OR REPLACE FUNCTION public.group_member_names(_group_id uuid, _kind text DEFAULT 'life')
RETURNS TABLE(person_key text, display_name text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE _allowed boolean;
BEGIN
  _allowed := CASE
    WHEN _kind = 'life' THEN public.can_view_life_group(_group_id)
    WHEN _kind = 'affinity' THEN public.can_view_affinity_group(_group_id)
    ELSE false
  END;
  IF auth.uid() IS NULL OR NOT _allowed THEN
    RAISE EXCEPTION 'Group access required';
  END IF;

  RETURN QUERY WITH members AS (
    SELECT m.person_key AS k
    FROM public.life_group_members m
    JOIN public.life_groups g ON g.id = m.household_id
    WHERE _kind = 'life' AND m.household_id = _group_id AND g.level = 'household'
    UNION
    SELECT child.leader_person_key AS k
    FROM public.life_groups child
    JOIN public.life_groups parent ON parent.id = child.parent_id
    WHERE _kind = 'life' AND child.parent_id = _group_id
      AND parent.level <> 'household' AND child.leader_person_key IS NOT NULL
    UNION
    SELECT m.person_key AS k
    FROM public.affinity_group_members m
    WHERE _kind = 'affinity' AND m.group_id = _group_id
  )
  SELECT m.k, coalesce(nullif(trim(a.first_name || ' ' || a.last_name), ''), p.full_name, 'Removed contact')
  FROM members m
  LEFT JOIN public.attendees a ON m.k = 'a:' || a.id::text
  LEFT JOIN public.profiles p ON m.k = 'p:' || p.id::text
  ORDER BY 2;
END;
$$;

REVOKE ALL ON FUNCTION public.group_member_names(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.group_member_names(uuid, text) TO authenticated, service_role;