-- Run with a privileged database session. The block creates only random test rows,
-- asserts the routing rules, and removes every created row before committing.
DO $$
DECLARE
  v_admin uuid;
  v_pastor uuid;
  v_campus uuid := gen_random_uuid();
  v_household uuid := gen_random_uuid();
  v_member uuid := gen_random_uuid();
  v_associated_member uuid := gen_random_uuid();
BEGIN
  SELECT user_id INTO v_admin FROM public.user_roles WHERE role = 'admin' LIMIT 1;
  IF v_admin IS NULL THEN RAISE EXCEPTION 'Test requires an existing admin recipient'; END IF;
  SELECT user_id INTO v_pastor FROM public.profiles WHERE user_id <> v_admin ORDER BY created_at DESC LIMIT 1;
  IF v_pastor IS NULL THEN RAISE EXCEPTION 'Test requires a second existing account for campus pastor'; END IF;
  PERFORM set_config('request.jwt.claim.sub', v_admin::text, true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_admin, 'role', 'authenticated')::text, true);

  INSERT INTO public.life_groups (id, name, level, pastor_user_id)
  VALUES (v_campus, 'TEST notification campus', 'campus', v_pastor);
  INSERT INTO public.life_groups (id, name, level)
  VALUES (v_household, 'TEST notification household', 'household');
  INSERT INTO public.attendees (id, first_name, last_name, address, is_member)
  VALUES (v_member, 'TEST Nearby', 'Member', '123 Test Neighborhood', false);
  INSERT INTO public.life_group_members (household_id, person_key)
  VALUES (v_household, 'a:' || v_member::text);

  UPDATE public.attendees SET is_member = true WHERE id = v_member;
  IF NOT EXISTS (SELECT 1 FROM public.notifications WHERE recipient_id = v_admin AND type = 'member_promoted' AND data ->> 'attendee_id' = v_member::text) THEN
    RAISE EXCEPTION 'Admin was not notified at promotion';
  END IF;
  IF EXISTS (SELECT 1 FROM public.notifications WHERE recipient_id = v_pastor AND data ->> 'attendee_id' = v_member::text) THEN
    RAISE EXCEPTION 'Campus pastor was notified before campus association';
  END IF;

  UPDATE public.life_groups SET parent_id = v_campus WHERE id = v_household;
  IF NOT EXISTS (SELECT 1 FROM public.notifications WHERE recipient_id = v_pastor AND type = 'member_promoted' AND data ->> 'attendee_id' = v_member::text AND body LIKE '%123 Test Neighborhood%' AND url = '/groups?tab=life&group=' || v_campus::text) THEN
    RAISE EXCEPTION 'Campus pastor did not receive nearby-household context after association';
  END IF;

  UPDATE public.attendees SET is_member = false WHERE id = v_member;
  UPDATE public.attendees SET is_member = true WHERE id = v_member;
  IF (SELECT count(*) FROM public.notifications WHERE recipient_id = v_admin AND type = 'member_promoted' AND data ->> 'attendee_id' = v_member::text) <> 1 THEN
    RAISE EXCEPTION 'Admin notification was duplicated';
  END IF;
  IF (SELECT count(*) FROM public.notifications WHERE recipient_id = v_pastor AND type = 'member_promoted' AND data ->> 'attendee_id' = v_member::text) <> 1 THEN
    RAISE EXCEPTION 'Campus pastor notification was duplicated';
  END IF;

  INSERT INTO public.attendees (id, first_name, last_name, is_member)
  VALUES (v_associated_member, 'TEST Associated', 'Member', false);
  INSERT INTO public.life_group_members (household_id, person_key)
  VALUES (v_household, 'a:' || v_associated_member::text);
  UPDATE public.attendees SET is_member = true WHERE id = v_associated_member;
  IF NOT EXISTS (SELECT 1 FROM public.notifications WHERE recipient_id = v_admin AND type = 'member_promoted' AND data ->> 'attendee_id' = v_associated_member::text) THEN
    RAISE EXCEPTION 'Admin was not notified for an associated member';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.notifications WHERE recipient_id = v_pastor AND type = 'member_promoted' AND data ->> 'attendee_id' = v_associated_member::text) THEN
    RAISE EXCEPTION 'Campus pastor was not notified for an associated member';
  END IF;

  DELETE FROM public.notifications WHERE data ->> 'attendee_id' IN (v_member::text, v_associated_member::text);
  DELETE FROM public.life_group_members WHERE household_id = v_household;
  DELETE FROM public.life_groups WHERE id = v_household;
  DELETE FROM public.life_groups WHERE id = v_campus;
  DELETE FROM public.attendees WHERE id IN (v_member, v_associated_member);
END;
$$;
