CREATE OR REPLACE FUNCTION public.notify_member_campus_pastors(_attendee_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attendee public.attendees%ROWTYPE;
BEGIN
  SELECT * INTO v_attendee FROM public.attendees WHERE id = _attendee_id AND is_member;
  IF NOT FOUND THEN RETURN; END IF;

  INSERT INTO public.notifications (recipient_id, type, title, body, data, url)
  WITH RECURSIVE ancestry AS (
    SELECT g.id, g.parent_id, g.level, g.pastor_user_id
    FROM public.life_groups g
    JOIN public.life_group_members m ON m.household_id = g.id
    WHERE m.person_key = 'a:' || _attendee_id::text
    UNION ALL
    SELECT p.id, p.parent_id, p.level, p.pastor_user_id
    FROM public.life_groups p
    JOIN ancestry a ON p.id = a.parent_id
  ), campuses AS (
    SELECT DISTINCT id, pastor_user_id FROM ancestry
    WHERE level = 'campus' AND pastor_user_id IS NOT NULL
  )
  SELECT c.pastor_user_id,
    'member_promoted',
    'New member ready for household assignment',
    format('%s was promoted to member. %s Assign them to a household near their location.',
      trim(v_attendee.first_name || ' ' || v_attendee.last_name),
      CASE WHEN NULLIF(btrim(COALESCE(v_attendee.address, '')), '') IS NULL
        THEN 'No address is recorded.'
        ELSE 'Address: ' || btrim(v_attendee.address) || '.'
      END),
    jsonb_build_object(
      'attendee_id', v_attendee.id,
      'member_name', trim(v_attendee.first_name || ' ' || v_attendee.last_name),
      'address', v_attendee.address,
      'campus_id', c.id,
      'assignment_preference', 'nearby_household'
    ),
    '/groups?tab=life&group=' || c.id::text
  FROM campuses c
  WHERE NOT EXISTS (
    SELECT 1 FROM public.notifications n
    WHERE n.recipient_id = c.pastor_user_id
      AND n.type = 'member_promoted'
      AND n.data ->> 'attendee_id' = v_attendee.id::text
  );
END;
$$;

REVOKE ALL ON FUNCTION public.notify_member_campus_pastors(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notify_member_campus_pastors(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.notify_member_promotion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT NEW.is_member OR OLD.is_member IS NOT DISTINCT FROM NEW.is_member THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (recipient_id, type, title, body, data, url)
  SELECT ur.user_id,
    'member_promoted',
    'New member ready for household assignment',
    format('%s was promoted to member. %s Assign them to a household near their location.',
      trim(NEW.first_name || ' ' || NEW.last_name),
      CASE WHEN NULLIF(btrim(COALESCE(NEW.address, '')), '') IS NULL
        THEN 'No address is recorded.'
        ELSE 'Address: ' || btrim(NEW.address) || '.'
      END),
    jsonb_build_object(
      'attendee_id', NEW.id,
      'member_name', trim(NEW.first_name || ' ' || NEW.last_name),
      'address', NEW.address,
      'campus_id', NULL,
      'assignment_preference', 'nearby_household'
    ),
    '/groups?tab=unassigned'
  FROM public.user_roles ur
  WHERE ur.role = 'admin'
    AND NOT EXISTS (
      SELECT 1 FROM public.notifications n
      WHERE n.recipient_id = ur.user_id
        AND n.type = 'member_promoted'
        AND n.data ->> 'attendee_id' = NEW.id::text
    );

  PERFORM public.notify_member_campus_pastors(NEW.id);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_campus_pastor_on_member_household_assignment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.person_key LIKE 'a:%' THEN
    PERFORM public.notify_member_campus_pastors(substring(NEW.person_key FROM 3)::uuid);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notify_campus_pastor_on_member_household_assignment ON public.life_group_members;
CREATE TRIGGER notify_campus_pastor_on_member_household_assignment
AFTER INSERT ON public.life_group_members
FOR EACH ROW
EXECUTE FUNCTION public.notify_campus_pastor_on_member_household_assignment();

CREATE OR REPLACE FUNCTION public.notify_campus_pastors_on_group_association()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attendee_id uuid;
BEGIN
  FOR v_attendee_id IN
    WITH RECURSIVE branch AS (
      SELECT NEW.id
      UNION ALL
      SELECT g.id FROM public.life_groups g JOIN branch b ON g.parent_id = b.id
    )
    SELECT DISTINCT substring(m.person_key FROM 3)::uuid
    FROM public.life_group_members m
    JOIN public.attendees a ON a.id = substring(m.person_key FROM 3)::uuid AND a.is_member
    WHERE m.household_id IN (SELECT id FROM branch) AND m.person_key LIKE 'a:%'
  LOOP
    PERFORM public.notify_member_campus_pastors(v_attendee_id);
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notify_campus_pastors_on_group_association ON public.life_groups;
CREATE TRIGGER notify_campus_pastors_on_group_association
AFTER UPDATE OF parent_id, pastor_user_id ON public.life_groups
FOR EACH ROW
WHEN (OLD.parent_id IS DISTINCT FROM NEW.parent_id OR OLD.pastor_user_id IS DISTINCT FROM NEW.pastor_user_id)
EXECUTE FUNCTION public.notify_campus_pastors_on_group_association();