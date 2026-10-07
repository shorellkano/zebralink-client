CREATE OR REPLACE FUNCTION public.enterprise_link_member_profile(
  p_membership_id uuid,
  p_profile_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
  v_profile public.profiles%ROWTYPE;
  v_link_id uuid;
BEGIN
  -- Membership must exist
  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE id = p_membership_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Membership not found';
  END IF;

  -- Membership must still be active
  IF v_member.status <> 'active' THEN
    RAISE EXCEPTION 'Only active members may have enterprise profiles';
  END IF;

  -- Caller must be the member or an organisation Owner/Admin
  IF NOT (
    public.has_org_role(
      v_member.organization_id,
      ARRAY['Owner', 'Admin']
    )
    OR v_member.user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'You are not allowed to link this enterprise profile';
  END IF;

  -- ZebraLink profile must exist
  SELECT *
  INTO v_profile
  FROM public.profiles
  WHERE id = p_profile_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  -- Critical ownership check:
  -- the card/profile must belong to the same user as the membership
  IF v_member.user_id IS NULL
     OR v_profile.user_id <> v_member.user_id THEN
    RAISE EXCEPTION
      'This ZebraLink profile does not belong to the organisation member';
  END IF;

  -- Prevent duplicate active links for the membership
  IF EXISTS (
    SELECT 1
    FROM public.organization_member_profiles
    WHERE membership_id = v_member.id
      AND status = 'active'
  ) THEN
    RAISE EXCEPTION
      'This organisation member already has an active ZebraLink profile';
  END IF;

  INSERT INTO public.organization_member_profiles (
    organization_id,
    membership_id,
    profile_id,
    status,
    created_by
  )
  VALUES (
    v_member.organization_id,
    v_member.id,
    p_profile_id,
    'active',
    auth.uid()
  )
  RETURNING id
  INTO v_link_id;

  PERFORM public.enterprise_e3_write_audit(
    v_member.organization_id,
    'member_profile_linked',
    v_member.id,
    jsonb_build_object(
      'profile_id',
      p_profile_id
    )
  );

  RETURN v_link_id;
END;
$$;

REVOKE ALL
ON FUNCTION public.enterprise_link_member_profile(uuid, uuid)
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.enterprise_link_member_profile(uuid, uuid)
TO authenticated;