-- ============================================================
-- ZebraLink Business / Enterprise v1
-- E2: Controlled Membership & Administration
-- ============================================================

CREATE TABLE public.organization_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  target_member_id uuid REFERENCES public.organization_members(id) ON DELETE SET NULL,
  action text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT organization_audit_action_not_blank CHECK (length(trim(action)) > 0)
);

CREATE INDEX organization_audit_logs_org_idx
ON public.organization_audit_logs (organization_id, created_at DESC);

CREATE INDEX organization_audit_logs_actor_idx
ON public.organization_audit_logs (actor_user_id);

CREATE INDEX organization_audit_logs_target_member_idx
ON public.organization_audit_logs (target_member_id);

ALTER TABLE public.organization_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Organization management can view audit logs"
ON public.organization_audit_logs
FOR SELECT
TO authenticated
USING (
  public.has_org_role(
    organization_id,
    ARRAY['owner','admin','manager']
  )
);

CREATE OR REPLACE FUNCTION public.write_enterprise_audit_log(
  p_organization_id uuid,
  p_action text,
  p_target_member_id uuid DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.organization_audit_logs (
    organization_id,
    actor_user_id,
    target_member_id,
    action,
    metadata
  )
  VALUES (
    p_organization_id,
    auth.uid(),
    p_target_member_id,
    p_action,
    COALESCE(p_metadata, '{}'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.write_enterprise_audit_log(uuid,text,uuid,jsonb) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.can_manage_enterprise_role(
  p_organization_id uuid,
  p_target_role text
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_org_role(p_organization_id, ARRAY['owner']) THEN
    RETURN true;
  END IF;

  IF public.has_org_role(p_organization_id, ARRAY['admin']) THEN
    RETURN p_target_role IN ('manager','member','viewer');
  END IF;

  RETURN false;
END;
$$;

REVOKE ALL ON FUNCTION public.can_manage_enterprise_role(uuid,text) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.assert_not_last_active_owner(
  p_member_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_organization_id uuid;
  v_role text;
  v_status text;
  v_active_owner_count integer;
BEGIN
  SELECT organization_id, role, status
  INTO v_organization_id, v_role, v_status
  FROM public.organization_members
  WHERE id = p_member_id
  FOR UPDATE;

  IF v_organization_id IS NULL THEN
    RAISE EXCEPTION 'Organization member not found';
  END IF;

  IF v_role = 'owner' AND v_status = 'active' THEN
    PERFORM id
    FROM public.organization_members
    WHERE organization_id = v_organization_id
      AND role = 'owner'
      AND status = 'active'
    ORDER BY id
    FOR UPDATE;

    SELECT count(*)
    INTO v_active_owner_count
    FROM public.organization_members
    WHERE organization_id = v_organization_id
      AND role = 'owner'
      AND status = 'active';

    IF v_active_owner_count <= 1 THEN
      RAISE EXCEPTION 'The final active organization owner cannot be demoted, suspended or removed';
    END IF;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.assert_not_last_active_owner(uuid) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.enterprise_invite_member(
  p_organization_id uuid,
  p_email text,
  p_role text DEFAULT 'member',
  p_team_id uuid DEFAULT NULL,
  p_job_title text DEFAULT NULL,
  p_employee_reference text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
  v_existing_user_id uuid;
  v_membership_id uuid;
  v_team_org_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  v_email := lower(trim(COALESCE(p_email, '')));

  IF v_email = '' THEN
    RAISE EXCEPTION 'Invitation email is required';
  END IF;

  IF p_role NOT IN ('owner','admin','manager','member','viewer') THEN
    RAISE EXCEPTION 'Invalid organization role';
  END IF;

  IF NOT public.can_manage_enterprise_role(p_organization_id, p_role) THEN
    RAISE EXCEPTION 'You are not allowed to assign this organization role';
  END IF;

  IF p_team_id IS NOT NULL THEN
    SELECT organization_id
    INTO v_team_org_id
    FROM public.organization_teams
    WHERE id = p_team_id;

    IF v_team_org_id IS NULL THEN
      RAISE EXCEPTION 'Organization team not found';
    END IF;

    IF v_team_org_id <> p_organization_id THEN
      RAISE EXCEPTION 'Team does not belong to this organization';
    END IF;
  END IF;

  SELECT id
  INTO v_existing_user_id
  FROM auth.users
  WHERE lower(email) = v_email
  LIMIT 1;

  IF EXISTS (
    SELECT 1
    FROM public.organization_members om
    WHERE om.organization_id = p_organization_id
      AND (
        (v_existing_user_id IS NOT NULL AND om.user_id = v_existing_user_id)
        OR lower(COALESCE(om.invited_email,'')) = v_email
      )
  ) THEN
    RAISE EXCEPTION 'A membership already exists for this person in the organization';
  END IF;

  INSERT INTO public.organization_members (
    organization_id,
    user_id,
    invited_email,
    team_id,
    role,
    status,
    job_title,
    employee_reference,
    created_by
  )
  VALUES (
    p_organization_id,
    v_existing_user_id,
    v_email,
    p_team_id,
    p_role,
    'invited',
    NULLIF(trim(COALESCE(p_job_title,'')), ''),
    NULLIF(trim(COALESCE(p_employee_reference,'')), ''),
    auth.uid()
  )
  RETURNING id INTO v_membership_id;

  PERFORM public.write_enterprise_audit_log(
    p_organization_id,
    'member.invited',
    v_membership_id,
    jsonb_build_object('email',v_email,'role',p_role,'team_id',p_team_id)
  );

  RETURN v_membership_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.enterprise_accept_invitation(
  p_membership_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
  v_jwt_email text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_member
  FROM public.organization_members
  WHERE id = p_membership_id
  FOR UPDATE;

  IF v_member.id IS NULL THEN
    RAISE EXCEPTION 'Invitation not found';
  END IF;

  IF v_member.status <> 'invited' THEN
    RAISE EXCEPTION 'This invitation is no longer pending';
  END IF;

  v_jwt_email := lower(trim(COALESCE(auth.jwt()->>'email','')));

  IF v_member.user_id IS NOT NULL THEN
    IF v_member.user_id <> auth.uid() THEN
      RAISE EXCEPTION 'This invitation does not belong to the authenticated user';
    END IF;
  ELSE
    IF v_jwt_email = '' OR lower(COALESCE(v_member.invited_email,'')) <> v_jwt_email THEN
      RAISE EXCEPTION 'Invitation email does not match the authenticated user';
    END IF;
  END IF;

  UPDATE public.organization_members
  SET user_id = auth.uid(),
      status = 'active',
      joined_at = COALESCE(joined_at, now())
  WHERE id = p_membership_id;

  PERFORM public.write_enterprise_audit_log(
    v_member.organization_id,
    'member.invitation_accepted',
    p_membership_id,
    jsonb_build_object('role',v_member.role)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.enterprise_change_member_role(
  p_membership_id uuid,
  p_new_role text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_new_role NOT IN ('owner','admin','manager','member','viewer') THEN
    RAISE EXCEPTION 'Invalid organization role';
  END IF;

  SELECT * INTO v_member
  FROM public.organization_members
  WHERE id = p_membership_id
  FOR UPDATE;

  IF v_member.id IS NULL THEN
    RAISE EXCEPTION 'Organization member not found';
  END IF;

  IF v_member.status = 'removed' THEN
    RAISE EXCEPTION 'Removed members cannot have their role changed';
  END IF;

  IF public.has_org_role(v_member.organization_id, ARRAY['owner']) THEN
    NULL;
  ELSIF public.has_org_role(v_member.organization_id, ARRAY['admin']) THEN
    IF v_member.role IN ('owner','admin') THEN
      RAISE EXCEPTION 'Admins cannot modify owners or other admins';
    END IF;

    IF p_new_role NOT IN ('manager','member','viewer') THEN
      RAISE EXCEPTION 'Admins cannot assign owner or admin roles';
    END IF;
  ELSE
    RAISE EXCEPTION 'You are not allowed to change organization roles';
  END IF;

  IF v_member.role = 'owner' AND p_new_role <> 'owner' THEN
    PERFORM public.assert_not_last_active_owner(p_membership_id);
  END IF;

  UPDATE public.organization_members
  SET role = p_new_role
  WHERE id = p_membership_id;

  PERFORM public.write_enterprise_audit_log(
    v_member.organization_id,
    'member.role_changed',
    p_membership_id,
    jsonb_build_object('old_role',v_member.role,'new_role',p_new_role)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.enterprise_suspend_member(
  p_membership_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_member
  FROM public.organization_members
  WHERE id = p_membership_id
  FOR UPDATE;

  IF v_member.id IS NULL THEN
    RAISE EXCEPTION 'Organization member not found';
  END IF;

  IF v_member.status = 'removed' THEN
    RAISE EXCEPTION 'Removed members cannot be suspended';
  END IF;

  IF v_member.status = 'suspended' THEN
    RETURN;
  END IF;

  IF public.has_org_role(v_member.organization_id, ARRAY['owner']) THEN
    NULL;
  ELSIF public.has_org_role(v_member.organization_id, ARRAY['admin']) THEN
    IF v_member.role IN ('owner','admin') THEN
      RAISE EXCEPTION 'Admins cannot suspend owners or other admins';
    END IF;
  ELSE
    RAISE EXCEPTION 'You are not allowed to suspend this organization member';
  END IF;

  IF v_member.role = 'owner' THEN
    PERFORM public.assert_not_last_active_owner(p_membership_id);
  END IF;

  UPDATE public.organization_members
  SET status = 'suspended'
  WHERE id = p_membership_id;

  PERFORM public.write_enterprise_audit_log(
    v_member.organization_id,
    'member.suspended',
    p_membership_id,
    jsonb_build_object('previous_status',v_member.status)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.enterprise_restore_member(
  p_membership_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_member
  FROM public.organization_members
  WHERE id = p_membership_id
  FOR UPDATE;

  IF v_member.id IS NULL THEN
    RAISE EXCEPTION 'Organization member not found';
  END IF;

  IF v_member.status <> 'suspended' THEN
    RAISE EXCEPTION 'Only suspended members can be restored';
  END IF;

  IF public.has_org_role(v_member.organization_id, ARRAY['owner']) THEN
    NULL;
  ELSIF public.has_org_role(v_member.organization_id, ARRAY['admin']) THEN
    IF v_member.role IN ('owner','admin') THEN
      RAISE EXCEPTION 'Admins cannot restore owners or other admins';
    END IF;
  ELSE
    RAISE EXCEPTION 'You are not allowed to restore this organization member';
  END IF;

  UPDATE public.organization_members
  SET status = 'active'
  WHERE id = p_membership_id;

  PERFORM public.write_enterprise_audit_log(
    v_member.organization_id,
    'member.restored',
    p_membership_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.enterprise_remove_member(
  p_membership_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_member
  FROM public.organization_members
  WHERE id = p_membership_id
  FOR UPDATE;

  IF v_member.id IS NULL THEN
    RAISE EXCEPTION 'Organization member not found';
  END IF;

  IF v_member.status = 'removed' THEN
    RETURN;
  END IF;

  IF public.has_org_role(v_member.organization_id, ARRAY['owner']) THEN
    NULL;
  ELSIF public.has_org_role(v_member.organization_id, ARRAY['admin']) THEN
    IF v_member.role IN ('owner','admin') THEN
      RAISE EXCEPTION 'Admins cannot remove owners or other admins';
    END IF;
  ELSE
    RAISE EXCEPTION 'You are not allowed to remove this organization member';
  END IF;

  IF v_member.role = 'owner' THEN
    PERFORM public.assert_not_last_active_owner(p_membership_id);
  END IF;

  UPDATE public.organization_members
  SET status = 'removed'
  WHERE id = p_membership_id;

  PERFORM public.write_enterprise_audit_log(
    v_member.organization_id,
    'member.removed',
    p_membership_id,
    jsonb_build_object('previous_status',v_member.status,'role',v_member.role)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.enterprise_move_member_team(
  p_membership_id uuid,
  p_team_id uuid DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
  v_team_org_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_member
  FROM public.organization_members
  WHERE id = p_membership_id
  FOR UPDATE;

  IF v_member.id IS NULL THEN
    RAISE EXCEPTION 'Organization member not found';
  END IF;

  IF v_member.status = 'removed' THEN
    RAISE EXCEPTION 'Removed members cannot be reassigned';
  END IF;

  IF public.has_org_role(v_member.organization_id, ARRAY['owner']) THEN
    NULL;
  ELSIF public.has_org_role(v_member.organization_id, ARRAY['admin']) THEN
    IF v_member.role IN ('owner','admin') THEN
      RAISE EXCEPTION 'Admins cannot reassign owners or other admins';
    END IF;
  ELSE
    RAISE EXCEPTION 'You are not allowed to reassign organization members';
  END IF;

  IF p_team_id IS NOT NULL THEN
    SELECT organization_id
    INTO v_team_org_id
    FROM public.organization_teams
    WHERE id = p_team_id;

    IF v_team_org_id IS NULL THEN
      RAISE EXCEPTION 'Organization team not found';
    END IF;

    IF v_team_org_id <> v_member.organization_id THEN
      RAISE EXCEPTION 'Cannot move a member into another organization';
    END IF;
  END IF;

  UPDATE public.organization_members
  SET team_id = p_team_id
  WHERE id = p_membership_id;

  PERFORM public.write_enterprise_audit_log(
    v_member.organization_id,
    'member.team_changed',
    p_membership_id,
    jsonb_build_object('old_team_id',v_member.team_id,'new_team_id',p_team_id)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.enterprise_transfer_ownership(
  p_organization_id uuid,
  p_new_owner_member_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_member public.organization_members%ROWTYPE;
  v_target_member public.organization_members%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_actor_member
  FROM public.organization_members
  WHERE organization_id = p_organization_id
    AND user_id = auth.uid()
    AND role = 'owner'
    AND status = 'active'
  FOR UPDATE;

  IF v_actor_member.id IS NULL THEN
    RAISE EXCEPTION 'Only an active organization owner can transfer ownership';
  END IF;

  SELECT * INTO v_target_member
  FROM public.organization_members
  WHERE id = p_new_owner_member_id
    AND organization_id = p_organization_id
  FOR UPDATE;

  IF v_target_member.id IS NULL THEN
    RAISE EXCEPTION 'Target member does not belong to this organization';
  END IF;

  IF v_target_member.id = v_actor_member.id THEN
    RAISE EXCEPTION 'The current owner is already the organization owner';
  END IF;

  IF v_target_member.status <> 'active' THEN
    RAISE EXCEPTION 'Ownership can only be transferred to an active member';
  END IF;

  IF v_target_member.user_id IS NULL THEN
    RAISE EXCEPTION 'Ownership cannot be transferred to an unclaimed invitation';
  END IF;

  UPDATE public.organization_members
  SET role = 'owner'
  WHERE id = v_target_member.id;

  UPDATE public.organization_members
  SET role = 'admin'
  WHERE id = v_actor_member.id;

  PERFORM public.write_enterprise_audit_log(
    p_organization_id,
    'organization.ownership_transferred',
    v_target_member.id,
    jsonb_build_object(
      'previous_owner_member_id',v_actor_member.id,
      'new_owner_member_id',v_target_member.id
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.enterprise_invite_member(uuid,text,text,uuid,text,text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.enterprise_accept_invitation(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.enterprise_change_member_role(uuid,text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.enterprise_suspend_member(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.enterprise_restore_member(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.enterprise_remove_member(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.enterprise_move_member_team(uuid,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.enterprise_transfer_ownership(uuid,uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.enterprise_invite_member(uuid,text,text,uuid,text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.enterprise_accept_invitation(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.enterprise_change_member_role(uuid,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.enterprise_suspend_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.enterprise_restore_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.enterprise_remove_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.enterprise_move_member_team(uuid,uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.enterprise_transfer_ownership(uuid,uuid) TO authenticated;

-- ============================================================
-- END E2 CONTROLLED MEMBERSHIP & ADMINISTRATION
-- ============================================================
