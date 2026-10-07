-- ============================================================
-- ZebraLink Enterprise
-- Public profile -> representative verification lookup
--
-- Purpose:
-- Allow a public ZebraLink card to discover whether the
-- specific profile has a currently valid public representative
-- verification credential.
--
-- Security:
-- - No Enterprise tables are exposed directly to the browser.
-- - Only a safe boolean + public token can be returned.
-- - Existing enterprise_public_verify_representative() remains
--   the source of truth for whether the credential is valid.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_public_profile_verification(
    p_profile_id uuid
)
RETURNS TABLE (
    verification_available boolean,
    public_token uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_token uuid;
BEGIN
    /*
     * Find an active Enterprise profile link with an active
     * public credential.
     *
     * We do NOT trust the credential alone.
     * The existing public verification RPC is called below
     * before anything is exposed.
     */
    SELECT c.public_token
    INTO v_token
    FROM public.organization_member_profiles omp
    JOIN public.enterprise_public_verification_credentials c
      ON c.organization_id = omp.organization_id
     AND c.membership_id = omp.membership_id
    WHERE omp.profile_id = p_profile_id
      AND omp.status = 'active'
      AND c.status = 'active'
      AND c.revoked_at IS NULL
    ORDER BY c.issued_at DESC
    LIMIT 1;

    IF v_token IS NULL THEN
        RETURN QUERY
        SELECT false, NULL::uuid;

        RETURN;
    END IF;

    /*
     * Reuse ZebraLink's existing verification authority.
     *
     * The profile gets a public verification token only if the
     * canonical public verification function currently says the
     * representative is verified.
     */
    IF EXISTS (
        SELECT 1
        FROM public.enterprise_public_verify_representative(v_token) v
        WHERE v.verification_result = 'verified'
          AND v.organization_verified = true
          AND v.representative_active = true
          AND v.representative_verified = true
    ) THEN
        RETURN QUERY
        SELECT true, v_token;

        RETURN;
    END IF;

    RETURN QUERY
    SELECT false, NULL::uuid;
END;
$function$;


REVOKE ALL
ON FUNCTION public.enterprise_public_profile_verification(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_public_profile_verification(uuid)
TO anon;


GRANT EXECUTE
ON FUNCTION public.enterprise_public_profile_verification(uuid)
TO authenticated;