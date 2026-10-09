-- ============================================================
-- ZebraLink Enterprise
-- Automatic Representative Credential Lifecycle
--
-- Purpose:
-- Connect internal organisation staff verification to the
-- existing public representative credential system.
--
-- Behaviour:
--
-- APPROVED
--   -> issue/reactivate public verification credential
--
-- PENDING / UNREVIEWED / REJECTED
--   -> revoke public verification credential
--
-- Existing approved active representatives are backfilled
-- without rotating already-valid public credentials.
--
-- Existing public verification resolver remains the final
-- authority for organisation/member/verification validity.
-- ============================================================

BEGIN;


-- ============================================================
-- 1. REPLACE STAFF VERIFICATION RPC
--
-- This preserves the existing Owner/Admin security model and
-- adds automatic credential issuance/revocation.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_set_member_verification(
    p_membership_id uuid,
    p_status text,
    p_review_notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_target public.organization_members%ROWTYPE;
    v_actor_member_id uuid;
    v_verification_id uuid;
BEGIN

    -- --------------------------------------------------------
    -- Validate requested verification state
    -- --------------------------------------------------------

    IF p_status NOT IN (
        'unreviewed',
        'pending',
        'approved',
        'rejected'
    ) THEN
        RAISE EXCEPTION
            'Invalid internal verification status';
    END IF;


    -- --------------------------------------------------------
    -- Load target membership
    -- --------------------------------------------------------

    SELECT *
    INTO v_target
    FROM public.organization_members
    WHERE id = p_membership_id;


    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Membership not found';
    END IF;


    -- --------------------------------------------------------
    -- Only active organisation Owners/Admins may manage
    -- representative verification.
    -- --------------------------------------------------------

    IF NOT public.has_org_role(
        v_target.organization_id,
        ARRAY['owner', 'admin']
    ) THEN
        RAISE EXCEPTION
            'Only organization owners and admins may verify staff';
    END IF;


    -- --------------------------------------------------------
    -- Approved representatives must be active members.
    --
    -- This prevents a suspended/removed membership from being
    -- approved and issued a public credential.
    -- --------------------------------------------------------

    IF p_status = 'approved'
       AND v_target.status <> 'active' THEN
        RAISE EXCEPTION
            'Only active organisation members may be verified';
    END IF;


    -- --------------------------------------------------------
    -- Resolve acting Owner/Admin membership
    -- --------------------------------------------------------

    SELECT id
    INTO v_actor_member_id
    FROM public.organization_members
    WHERE organization_id = v_target.organization_id
      AND user_id = auth.uid()
      AND status = 'active'
    LIMIT 1;


    IF v_actor_member_id IS NULL THEN
        RAISE EXCEPTION
            'Active organisation administrator membership not found';
    END IF;


    -- --------------------------------------------------------
    -- Store organisation staff-verification decision
    -- --------------------------------------------------------

    INSERT INTO public.organization_member_verifications (
        organization_id,
        membership_id,
        status,
        reviewed_by_member_id,
        review_notes,
        reviewed_at
    )
    VALUES (
        v_target.organization_id,
        v_target.id,
        p_status,
        v_actor_member_id,
        NULLIF(
            trim(
                COALESCE(
                    p_review_notes,
                    ''
                )
            ),
            ''
        ),
        CASE
            WHEN p_status IN (
                'approved',
                'rejected'
            )
            THEN now()
            ELSE NULL
        END
    )
    ON CONFLICT (membership_id)
    DO UPDATE
    SET
        status = EXCLUDED.status,
        reviewed_by_member_id =
            EXCLUDED.reviewed_by_member_id,
        review_notes =
            EXCLUDED.review_notes,
        reviewed_at =
            EXCLUDED.reviewed_at,
        updated_at = now()
    RETURNING id
    INTO v_verification_id;


    -- --------------------------------------------------------
    -- PUBLIC CREDENTIAL LIFECYCLE
    --
    -- Approval automatically creates/reactivates the
    -- representative's public credential.
    --
    -- Any non-approved state automatically revokes it.
    -- --------------------------------------------------------

    IF p_status = 'approved' THEN

        PERFORM
            public.enterprise_issue_public_verification(
                v_target.id
            );

    ELSE

        -- Only call revoke when a credential actually exists.
        -- This avoids unnecessary audit entries for members
        -- who have never received a credential.

        IF EXISTS (
            SELECT 1
            FROM public.enterprise_public_verification_credentials c
            WHERE c.membership_id = v_target.id
        ) THEN

            PERFORM
                public.enterprise_revoke_public_verification(
                    v_target.id
                );

        END IF;

    END IF;


    -- --------------------------------------------------------
    -- Existing Enterprise audit event
    -- --------------------------------------------------------

    PERFORM public.enterprise_e3_write_audit(
        v_target.organization_id,
        'member_verification_changed',
        v_target.id,
        jsonb_build_object(
            'verification_status',
            p_status
        )
    );


    RETURN v_verification_id;

END;
$function$;


REVOKE ALL
ON FUNCTION public.enterprise_set_member_verification(
    uuid,
    text,
    text
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_set_member_verification(
    uuid,
    text,
    text
)
TO authenticated;


-- ============================================================
-- 2. BACKFILL CURRENT APPROVED REPRESENTATIVES
--
-- Important:
-- Existing ACTIVE credentials remain untouched so existing
-- QR codes / public verification URLs are not unnecessarily
-- broken.
--
-- Missing credentials are created.
--
-- Revoked credentials belonging to representatives who are
-- currently approved + active are reissued with a fresh token.
-- ============================================================

INSERT INTO public.enterprise_public_verification_credentials (
    organization_id,
    membership_id,
    issued_by_member_id,
    status,
    revoked_at
)
SELECT
    m.organization_id,
    m.id,
    mv.reviewed_by_member_id,
    'active',
    NULL
FROM public.organization_members m
JOIN public.organization_member_verifications mv
  ON mv.membership_id = m.id
 AND mv.organization_id = m.organization_id
WHERE m.status = 'active'
  AND mv.status = 'approved'
ON CONFLICT (membership_id)
DO UPDATE
SET
    public_token = gen_random_uuid(),
    status = 'active',
    issued_by_member_id =
        EXCLUDED.issued_by_member_id,
    issued_at = now(),
    revoked_at = NULL,
    updated_at = now()
WHERE
    public.enterprise_public_verification_credentials.status
        <> 'active'
    OR
    public.enterprise_public_verification_credentials.revoked_at
        IS NOT NULL;


-- ============================================================
-- 3. REVOKE CREDENTIALS THAT SHOULD NO LONGER BE ACTIVE
--
-- This repairs any historical mismatch where the credential
-- is active but the representative is no longer approved.
-- ============================================================

UPDATE public.enterprise_public_verification_credentials c
SET
    status = 'revoked',
    revoked_at = COALESCE(
        c.revoked_at,
        now()
    ),
    updated_at = now()
WHERE c.status = 'active'
  AND NOT EXISTS (
      SELECT 1
      FROM public.organization_members m
      JOIN public.organization_member_verifications mv
        ON mv.membership_id = m.id
       AND mv.organization_id = m.organization_id
      WHERE m.id = c.membership_id
        AND m.organization_id = c.organization_id
        AND m.status = 'active'
        AND mv.status = 'approved'
  );


COMMIT;