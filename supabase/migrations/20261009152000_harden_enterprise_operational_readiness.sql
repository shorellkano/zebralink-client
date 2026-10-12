-- ============================================================
-- ZebraLink Business / Enterprise
-- Harden Enterprise Operational Readiness
--
-- PURPOSE
--
-- Stage 8 "Operational" must mean more than:
--   - organisation verified
--   - teams configured
--   - staff configured
--
-- A commercially operational ZebraLink organisation must also
-- have at least one active organisation representative identity
-- that:
--
--   1. belongs to an active organisation member
--   2. has an active organisation-member/profile link
--   3. has an active public representative verification credential
--
-- IMPORTANT
--
-- This migration:
--   - does NOT recreate Enterprise tables
--   - does NOT alter historical migrations
--   - does NOT weaken RLS
--   - does NOT expose service-role credentials
--   - does NOT change personal ZebraLink cards
--   - preserves the existing onboarding RPC contract
--
-- ============================================================

BEGIN;


-- ============================================================
-- 1. PRESERVE CURRENT ONBOARDING IMPLEMENTATION
--
-- The existing function already correctly derives stages 1-8
-- from authoritative organisation, membership, team and
-- verification data.
--
-- Instead of duplicating its full implementation, rename it and
-- place a hardened wrapper at the original public RPC name.
-- ============================================================

ALTER FUNCTION public.enterprise_organization_onboarding_state(uuid)
RENAME TO enterprise_organization_onboarding_state_base;


-- The base implementation is now internal.
REVOKE ALL
ON FUNCTION public.enterprise_organization_onboarding_state_base(uuid)
FROM PUBLIC;

REVOKE ALL
ON FUNCTION public.enterprise_organization_onboarding_state_base(uuid)
FROM authenticated;


-- ============================================================
-- 2. HARDENED PUBLIC ONBOARDING STATE RPC
--
-- Same return contract as before.
--
-- The existing base function remains authoritative for stages
-- 1-7 and for the original Stage 8 calculation.
--
-- If the base function reaches Stage 8, this wrapper performs one
-- additional ZebraLink operational-readiness test:
--
-- There must be at least one ACTIVE organisation member with:
--
--   active organization_member_profiles link
--   +
--   active, non-revoked public verification credential
--
-- If not, the organisation remains at Stage 7.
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
    v_state record;
    v_representative_ready boolean := false;
BEGIN

    -- ========================================================
    -- Reuse the existing authoritative onboarding engine.
    --
    -- It already performs:
    --   authentication
    --   active organisation membership check
    --   organisation lookup
    --   owner check
    --   profile completeness
    --   organisation verification state
    --   team/staff rollout state
    -- ========================================================

    SELECT *
    INTO v_state
    FROM public.enterprise_organization_onboarding_state_base(
        p_organization_id
    );


    IF NOT FOUND THEN
        RETURN;
    END IF;


    -- ========================================================
    -- Representative operational readiness
    --
    -- Require:
    --
    --   active organisation membership
    --   active membership -> ZebraLink profile link
    --   active public representative credential
    --   credential not revoked
    --
    -- All records must belong to the same organisation and
    -- membership.
    -- ========================================================

    SELECT EXISTS (
        SELECT 1

        FROM public.organization_members om

        JOIN public.organization_member_profiles omp
          ON omp.organization_id = om.organization_id
         AND omp.membership_id = om.id

        JOIN public.enterprise_public_verification_credentials epvc
          ON epvc.organization_id = om.organization_id
         AND epvc.membership_id = om.id

        WHERE
            om.organization_id = p_organization_id

            AND om.status = 'active'

            AND omp.status = 'active'

            AND epvc.status = 'active'

            AND epvc.revoked_at IS NULL

        LIMIT 1
    )
    INTO v_representative_ready;


    -- ========================================================
    -- Stage reconciliation
    --
    -- Only interfere when the original state machine believes
    -- the organisation is fully Operational.
    --
    -- Earlier stages remain completely unchanged.
    -- ========================================================

    IF v_state.onboarding_stage = 'operational'
       AND NOT v_representative_ready
    THEN

        v_state.onboarding_stage := 'workforce_setup';
        v_state.onboarding_stage_number := 7;
        v_state.onboarding_complete := false;

        v_state.next_action :=
            'Link and verify at least one active organisation representative before going operational.';

    END IF;


    -- ========================================================
    -- Return the exact original RPC contract
    -- ========================================================

    RETURN QUERY
    SELECT
        v_state.organization_id::uuid,
        v_state.organization_name::text,

        v_state.organization_status::text,
        v_state.verification_status::text,

        v_state.current_user_membership_id::uuid,
        v_state.current_user_role::text,

        v_state.owner_assigned::boolean,
        v_state.organization_profile_complete::boolean,

        v_state.verification_request_exists::boolean,
        v_state.verification_request_id::uuid,
        v_state.verification_request_status::text,
        v_state.verification_submitted::boolean,
        v_state.organization_verified::boolean,

        v_state.team_count::bigint,
        v_state.active_staff_count::bigint,
        v_state.invited_staff_count::bigint,

        v_state.teams_configured::boolean,
        v_state.staff_configured::boolean,

        v_state.onboarding_stage::text,
        v_state.onboarding_stage_number::integer,
        v_state.onboarding_complete::boolean,
        v_state.next_action::text;

END;
$$;


-- ============================================================
-- 3. FUNCTION PRIVILEGES
--
-- Browser users only receive access to the hardened wrapper.
--
-- The wrapper ultimately retains the original active-membership
-- authentication enforcement from the base function.
-- ============================================================

REVOKE ALL
ON FUNCTION public.enterprise_organization_onboarding_state(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_organization_onboarding_state(uuid)
TO authenticated;


COMMIT;