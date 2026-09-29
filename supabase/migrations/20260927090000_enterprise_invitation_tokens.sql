-- ============================================================
-- E4.3A - ENTERPRISE INVITATION TOKENS
-- ZebraLink
--
-- Adds secure, expiring invitation links for organisation
-- membership invitations.
-- ============================================================


-- ============================================================
-- 1. INVITATION TOKEN + EXPIRY
-- ============================================================

ALTER TABLE public.organization_members
ADD COLUMN IF NOT EXISTS invitation_token uuid;

ALTER TABLE public.organization_members
ADD COLUMN IF NOT EXISTS invitation_expires_at timestamptz;


-- Existing pending invitations receive a token and expiry.
UPDATE public.organization_members
SET
  invitation_token = COALESCE(invitation_token, gen_random_uuid()),
  invitation_expires_at = COALESCE(
    invitation_expires_at,
    now() + interval '7 days'
  )
WHERE status = 'invited';


-- New invitations automatically receive both.
ALTER TABLE public.organization_members
ALTER COLUMN invitation_token
SET DEFAULT gen_random_uuid();

ALTER TABLE public.organization_members
ALTER COLUMN invitation_expires_at
SET DEFAULT (now() + interval '7 days');


CREATE UNIQUE INDEX IF NOT EXISTS
organization_members_invitation_token_unique
ON public.organization_members (invitation_token)
WHERE invitation_token IS NOT NULL;


-- ============================================================
-- 2. PUBLIC INVITATION PREVIEW
--
-- Token acts as the secret capability.
-- No authenticated session is required merely to view the
-- invitation landing page.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_invitation_preview(
  p_token uuid
)
RETURNS TABLE (
  membership_id uuid,
  organization_id uuid,
  organization_name text,
  invited_email text,
  invited_role text,
  job_title text,
  invitation_status text,
  expires_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    om.id,
    om.organization_id,
    o.name,
    om.invited_email,
    om.role,
    om.job_title,
    om.status,
    om.invitation_expires_at
  FROM public.organization_members om
  JOIN public.organizations o
    ON o.id = om.organization_id
  WHERE
    om.invitation_token = p_token
    AND om.status = 'invited'
  LIMIT 1;
END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_invitation_preview(uuid)
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.enterprise_invitation_preview(uuid)
TO anon, authenticated;


-- ============================================================
-- 3. ACCEPT INVITATION USING SECURE TOKEN
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_accept_invitation_token(
  p_token uuid
)
RETURNS uuid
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

  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE invitation_token = p_token
  FOR UPDATE;

  IF v_member.id IS NULL THEN
    RAISE EXCEPTION 'Invitation not found';
  END IF;

  IF v_member.status <> 'invited' THEN
    RAISE EXCEPTION 'This invitation is no longer pending';
  END IF;

  IF
    v_member.invitation_expires_at IS NOT NULL
    AND v_member.invitation_expires_at < now()
  THEN
    RAISE EXCEPTION 'This invitation has expired';
  END IF;

  v_jwt_email :=
    lower(
      trim(
        COALESCE(auth.jwt() ->> 'email', '')
      )
    );

  IF
    v_jwt_email = ''
    OR lower(trim(COALESCE(v_member.invited_email, '')))
       <> v_jwt_email
  THEN
    RAISE EXCEPTION
      'Invitation email does not match the authenticated user';
  END IF;

  IF
    v_member.user_id IS NOT NULL
    AND v_member.user_id <> auth.uid()
  THEN
    RAISE EXCEPTION
      'This invitation belongs to another user';
  END IF;

  -- Prevent the same account being attached twice to the same
  -- organisation.
  IF EXISTS (
    SELECT 1
    FROM public.organization_members existing
    WHERE
      existing.organization_id = v_member.organization_id
      AND existing.user_id = auth.uid()
      AND existing.id <> v_member.id
      AND existing.status <> 'removed'
  ) THEN
    RAISE EXCEPTION
      'You already belong to this organisation';
  END IF;

  UPDATE public.organization_members
  SET
    user_id = auth.uid(),
    status = 'active',
    joined_at = COALESCE(joined_at, now()),
    invitation_token = NULL,
    invitation_expires_at = NULL
  WHERE id = v_member.id;

  PERFORM public.write_enterprise_audit_log(
    v_member.organization_id,
    'member.invitation_accepted',
    v_member.id,
    jsonb_build_object(
      'role', v_member.role,
      'accepted_email', v_jwt_email
    )
  );

  RETURN v_member.id;
END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_accept_invitation_token(uuid)
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.enterprise_accept_invitation_token(uuid)
TO authenticated;


-- ============================================================
-- 4. DECLINE INVITATION
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_decline_invitation_token(
  p_token uuid
)
RETURNS uuid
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

  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE invitation_token = p_token
  FOR UPDATE;

  IF v_member.id IS NULL THEN
    RAISE EXCEPTION 'Invitation not found';
  END IF;

  IF v_member.status <> 'invited' THEN
    RAISE EXCEPTION 'This invitation is no longer pending';
  END IF;

  v_jwt_email :=
    lower(
      trim(
        COALESCE(auth.jwt() ->> 'email', '')
      )
    );

  IF
    v_jwt_email = ''
    OR lower(trim(COALESCE(v_member.invited_email, '')))
       <> v_jwt_email
  THEN
    RAISE EXCEPTION
      'Invitation email does not match the authenticated user';
  END IF;

  UPDATE public.organization_members
  SET
    status = 'removed',
    invitation_token = NULL,
    invitation_expires_at = NULL
  WHERE id = v_member.id;

  PERFORM public.write_enterprise_audit_log(
    v_member.organization_id,
    'member.invitation_declined',
    v_member.id,
    jsonb_build_object(
      'email', v_jwt_email,
      'role', v_member.role
    )
  );

  RETURN v_member.id;
END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_decline_invitation_token(uuid)
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.enterprise_decline_invitation_token(uuid)
TO authenticated;


-- ============================================================
-- END E4.3A - ENTERPRISE INVITATION TOKENS
-- ============================================================