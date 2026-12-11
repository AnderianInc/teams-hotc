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
  WITH RECURSIVE ancestry AS (
    SELECT g.id, g.parent_id, g.level, g.pastor_user_id
    FROM public.life_groups g
    JOIN public.life_group_members m ON m.household_id = g.id
    WHERE m.person_key = 'a:' || NEW.id::text
    UNION ALL
    SELECT p.id, p.parent_id, p.level, p.pastor_user_id
    FROM public.life_groups p
    JOIN ancestry a ON p.id = a.parent_id
  ), recipients AS (
    SELECT ur.user_id AS recipient_id, NULL::uuid AS campus_id
    FROM public.user_roles ur
    WHERE ur.role = 'admin'
    UNION
    SELECT a.pastor_user_id, a.id
    FROM ancestry a
    WHERE a.level = 'campus' AND a.pastor_user_id IS NOT NULL
  )
  SELECT r.recipient_id,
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
      'campus_id', r.campus_id,
      'assignment_preference', 'nearby_household'
    ),
    CASE WHEN r.campus_id IS NULL
      THEN '/groups?tab=unassigned'
      ELSE '/groups?tab=life&group=' || r.campus_id::text
    END
  FROM (
    SELECT DISTINCT ON (recipient_id) recipient_id, campus_id
    FROM recipients
    ORDER BY recipient_id, campus_id NULLS FIRST
  ) r
  WHERE NOT EXISTS (
    SELECT 1 FROM public.notifications n
    WHERE n.recipient_id = r.recipient_id
      AND n.type = 'member_promoted'
      AND n.data ->> 'attendee_id' = NEW.id::text
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notify_member_promotion_on_attendees ON public.attendees;
CREATE TRIGGER notify_member_promotion_on_attendees
AFTER UPDATE OF is_member ON public.attendees
FOR EACH ROW
WHEN (NEW.is_member = true AND OLD.is_member IS DISTINCT FROM NEW.is_member)
EXECUTE FUNCTION public.notify_member_promotion();