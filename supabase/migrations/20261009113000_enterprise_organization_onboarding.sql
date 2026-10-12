-- ============================================================
-- ZebraLink Business / Enterprise
-- Organisation Onboarding State Machine
--
-- PURPOSE
--
-- 1. Prevent normal authenticated ZebraLink users from creating
--    Enterprise organisations directly.
--
-- 2. Keep organisation provisioning under ZebraLink-controlled
--    server/service-role workflows.
--
-- 3. Add one safe authenticated read RPC that derives the current
--    Enterprise onboarding state from existing authoritative data.
--
-- IMPORTANT
--
-- This migration DOES NOT:
--   - recreate organizations
--   - recreate organization_members
--   - recreate verification tables
--   - alter existing applied migrations
--   - weaken RLS
--   - expose service-role access to the browser
--   - change existing personal ZebraLink cards
--   - grant organisation users official ZebraLink verification
--
-- Existing organisation/member/team/verification data remains intact.
-- ============================================================


BEGIN;


-- ============================================================
-- 1. LOCK DOWN DIRECT ORGANISATION CREATION
--
-- E1 originally allowed an authenticated user to INSERT an
-- organisation when created_by = auth.uid().
--
-- ZebraLink Enterprise is now moving to controlled commercial
-- provisioning, so normal authenticated browser sessions should
-- no longer create organisations directly.
--
-- Existing organisations are unaffected.
-- ============================================================

DROP POLICY IF EXISTS
  "Authenticated users can create organizations"
ON public.organizations;


-- ============================================================
-- 2. ORGANISATION ONBOARDING STATE RPC
--
-- This function does NOT store a second onboarding status.
--
-- It derives the state from the existing sources of truth:
--
--   organizations
--   organization_members
--   organization_teams
--   organization_verification_requests
--
-- Only an active member of the requested organisation may call it.
--
-- This keeps the dashboard state truthful and prevents drift.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_organization_onboarding_state(
  p_organization_id uuid
)
RETURNS TABLE (
  organization_id uuid,
  organization_name text,

  organization_status text,
  verification_status text,

  current_user_membership_id uuid,
  current_user_role text,

  owner_assigned boolean,
  organization_profile_complete boolean,

  verification_request_exists boolean,
  verification_request_id uuid,
  verification_request_status text,
  verification_submitted boolean,
  organization_verified boolean,

  team_count bigint,
  active_staff_count bigint,
  invited_staff_count bigint,

  teams_configured boolean,
  staff_configured boolean,

  onboarding_stage text,
  onboarding_stage_number integer,
  onboarding_complete boolean,
  next_action text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org public.organizations%ROWTYPE;

  v_current_membership_id uuid;
  v_current_role text;

  v_owner_assigned boolean := false;
  v_profile_complete boolean := false;

  v_verification_request_id uuid;
  v_verification_request_status text;

  v_team_count bigint := 0;
  v_active_staff_count bigint := 0;
  v_invited_staff_count bigint := 0;

  v_teams_configured boolean := false;
  v_staff_configured boolean := false;

  v_stage text;
  v_stage_number integer;
  v_complete boolean := false;
  v_next_action text;
BEGIN

  -- ==========================================================
  -- Authentication
  -- ==========================================================

  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION
      'Authentication required';
  END IF;


  -- ==========================================================
  -- Caller must be an active member of this organisation
  -- ==========================================================

  SELECT
    om.id,
    om.role
  INTO
    v_current_membership_id,
    v_current_role
  FROM public.organization_members om
  WHERE
    om.organization_id = p_organization_id
    AND om.user_id = auth.uid()
    AND om.status = 'active'
  LIMIT 1;


  IF v_current_membership_id IS NULL THEN
    RAISE EXCEPTION
      'Active organisation membership required';
  END IF;


  -- ==========================================================
  -- Organisation
  -- ==========================================================

  SELECT *
  INTO v_org
  FROM public.organizations o
  WHERE o.id = p_organization_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Organisation not found';
  END IF;


  -- ==========================================================
  -- Is there at least one active Owner?
  -- ==========================================================

  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members om
    WHERE
      om.organization_id = p_organization_id
      AND om.role = 'owner'
      AND om.status = 'active'
  )
  INTO v_owner_assigned;


  -- ==========================================================
  -- Organisation profile completeness
  --
  -- We intentionally use fields that already exist on the
  -- organizations table.
  --
  -- Minimum commercial onboarding requirement:
  --
  --   name
  --   legal_name
  --   website
  --   country_code
  --
  -- Industry is useful, but not made mandatory here because
  -- existing organisations may not yet have it populated.
  -- ==========================================================

  v_profile_complete :=
    length(trim(COALESCE(v_org.name, ''))) > 0
    AND length(trim(COALESCE(v_org.legal_name, ''))) > 0
    AND length(trim(COALESCE(v_org.website, ''))) > 0
    AND length(trim(COALESCE(v_org.country_code, ''))) > 0;


  -- ==========================================================
  -- Latest organisation verification request
  -- ==========================================================

  SELECT
    ovr.id,
    ovr.status
  INTO
    v_verification_request_id,
    v_verification_request_status
  FROM public.organization_verification_requests ovr
  WHERE ovr.organization_id = p_organization_id
  ORDER BY
    ovr.created_at DESC,
    ovr.id DESC
  LIMIT 1;


  -- ==========================================================
  -- Team count
  --
  -- Only currently active teams count toward setup.
  -- ==========================================================

  SELECT count(*)
  INTO v_team_count
  FROM public.organization_teams ot
  WHERE
    ot.organization_id = p_organization_id
    AND ot.status = 'active';


  -- ==========================================================
  -- Active staff count
  --
  -- Includes Owner/Admin/Manager/Member/Viewer so the number
  -- reflects all active organisation memberships.
  -- ==========================================================

  SELECT count(*)
  INTO v_active_staff_count
  FROM public.organization_members om
  WHERE
    om.organization_id = p_organization_id
    AND om.status = 'active';


  -- ==========================================================
  -- Pending invitations
  -- ==========================================================

  SELECT count(*)
  INTO v_invited_staff_count
  FROM public.organization_members om
  WHERE
    om.organization_id = p_organization_id
    AND om.status = 'invited';


  v_teams_configured :=
    v_team_count > 0;


  -- Staff setup counts as started once there is somebody beyond
  -- the single initial owner OR there is at least one invitation.
  v_staff_configured :=
    v_active_staff_count > 1
    OR v_invited_staff_count > 0;


  -- ==========================================================
  -- STATE MACHINE
  --
  -- Stage 1  Organisation created
  -- Stage 2  Owner assigned
  -- Stage 3  Organisation profile completed
  -- Stage 4  Verification prepared/submitted
  -- Stage 5  ZebraLink review
  -- Stage 6  Organisation verified
  -- Stage 7  Teams/staff setup
  -- Stage 8  Operational
  -- ==========================================================

  IF NOT v_owner_assigned THEN

    v_stage := 'organization_created';
    v_stage_number := 1;
    v_next_action :=
      'Assign an active organisation Owner.';


  ELSIF NOT v_profile_complete THEN

    v_stage := 'owner_assigned';
    v_stage_number := 2;
    v_next_action :=
      'Complete the organisation profile.';


  ELSIF v_verification_request_id IS NULL THEN

    v_stage := 'profile_completed';
    v_stage_number := 3;
    v_next_action :=
      'Prepare and submit the organisation verification request.';


  ELSIF v_verification_request_status IN (
    'draft',
    'needs_information',
    'rejected'
  ) THEN

    v_stage := 'verification_preparation';
    v_stage_number := 4;

    IF v_verification_request_status = 'needs_information' THEN
      v_next_action :=
        'Provide the additional information requested by ZebraLink and resubmit.';
    ELSIF v_verification_request_status = 'rejected' THEN
      v_next_action :=
        'Review the verification decision, update the request and resubmit.';
    ELSE
      v_next_action :=
        'Complete and submit the organisation verification request.';
    END IF;


  ELSIF
    v_verification_request_status IN (
      'submitted',
      'under_review'
    )
    AND v_org.verification_status <> 'verified'
  THEN

    v_stage := 'verification_review';
    v_stage_number := 5;
    v_next_action :=
      'ZebraLink is reviewing the organisation verification request.';


  ELSIF v_org.verification_status = 'verified'
        AND NOT (
          v_teams_configured
          OR v_staff_configured
        )
  THEN

    v_stage := 'organization_verified';
    v_stage_number := 6;
    v_next_action :=
      'Create teams or branches and begin inviting staff.';


  ELSIF v_org.verification_status = 'verified'
        AND (
          v_teams_configured
          OR v_staff_configured
        )
        AND NOT (
          v_teams_configured
          AND v_staff_configured
        )
  THEN

    v_stage := 'workforce_setup';
    v_stage_number := 7;

    IF NOT v_teams_configured THEN
      v_next_action :=
        'Create at least one team, branch, department or unit.';
    ELSE
      v_next_action :=
        'Invite or activate additional staff members.';
    END IF;


  ELSIF v_org.verification_status = 'verified'
        AND v_teams_configured
        AND v_staff_configured
  THEN

    v_stage := 'operational';
    v_stage_number := 8;
    v_complete := true;
    v_next_action :=
      'Organisation onboarding is complete.';


  ELSE

    -- Defensive fallback for unusual combinations such as an
    -- old verified organisation whose latest request record does
    -- not match the current platform status.
    v_stage := 'verification_review';
    v_stage_number := 5;
    v_next_action :=
      'Review the organisation verification status.';

  END IF;


  -- ==========================================================
  -- Return one derived onboarding-state row
  -- ==========================================================

  RETURN QUERY
  SELECT
    v_org.id,
    v_org.name,

    v_org.status,
    v_org.verification_status,

    v_current_membership_id,
    v_current_role,

    v_owner_assigned,
    v_profile_complete,

    (v_verification_request_id IS NOT NULL),
    v_verification_request_id,
    v_verification_request_status,

    (
      v_verification_request_status IN (
        'submitted',
        'under_review',
        'needs_information',
        'approved',
        'rejected'
      )
    ),

    (v_org.verification_status = 'verified'),

    v_team_count,
    v_active_staff_count,
    v_invited_staff_count,

    v_teams_configured,
    v_staff_configured,

    v_stage,
    v_stage_number,
    v_complete,
    v_next_action;

END;
$$;


-- ============================================================
-- 3. FUNCTION PRIVILEGES
--
-- Active authenticated organisation members may request their
-- organisation's derived onboarding state.
--
-- The function performs its own membership check.
-- ============================================================

REVOKE ALL
ON FUNCTION public.enterprise_organization_onboarding_state(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_organization_onboarding_state(uuid)
TO authenticated;


COMMIT;