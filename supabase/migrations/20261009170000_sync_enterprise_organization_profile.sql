-- ============================================================
-- ZebraLink Business / Enterprise
-- Synchronise organisation profile from verification submission
--
-- Purpose:
-- 1. Keep the canonical organisations table aligned with the
--    organisation verification form.
-- 2. Allow Enterprise onboarding Step 3 to reflect the real
--    organisation profile state.
-- 3. Backfill organisations that were verified before this
--    synchronisation existed.
--
-- Security:
-- Existing verification permissions remain authoritative.
-- This trigger does not grant users any new table permissions.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- Trigger function
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.enterprise_sync_organization_profile_from_verification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_legal_name text;
    v_website text;
    v_country text;
BEGIN
    v_legal_name :=
        NULLIF(
            btrim(
                COALESCE(
                    NEW.submission ->> 'legal_name',
                    ''
                )
            ),
            ''
        );

    v_website :=
        NULLIF(
            btrim(
                COALESCE(
                    NEW.submission ->> 'website',
                    ''
                )
            ),
            ''
        );

    v_country :=
        NULLIF(
            btrim(
                COALESCE(
                    NEW.submission ->> 'country',
                    ''
                )
            ),
            ''
        );

    UPDATE public.organizations
    SET
        legal_name =
            COALESCE(
                v_legal_name,
                legal_name
            ),

        website =
            COALESCE(
                v_website,
                website
            ),

        country_code =
            CASE
                -- Only replace country_code when the form
                -- already contains an ISO-style two-letter code.
                WHEN v_country ~ '^[A-Za-z]{2}$'
                    THEN upper(v_country)
                ELSE country_code
            END,

        updated_at = now()

    WHERE id = NEW.organization_id;

    RETURN NEW;
END;
$function$;


-- ------------------------------------------------------------
-- Trigger
-- ------------------------------------------------------------

DROP TRIGGER IF EXISTS
    enterprise_sync_organization_profile_from_verification_trigger
ON public.organization_verification_requests;


CREATE TRIGGER
    enterprise_sync_organization_profile_from_verification_trigger
AFTER INSERT OR UPDATE OF submission
ON public.organization_verification_requests
FOR EACH ROW
EXECUTE FUNCTION
    public.enterprise_sync_organization_profile_from_verification();


-- ------------------------------------------------------------
-- Backfill existing organisations
--
-- This is important for your existing
-- "ZebraLink E2 Security Test" organisation because its
-- verification request already existed before this trigger.
-- ------------------------------------------------------------

WITH latest_submission AS (
    SELECT DISTINCT ON (organization_id)
        organization_id,
        submission
    FROM public.organization_verification_requests
    WHERE submission IS NOT NULL
    ORDER BY
        organization_id,
        COALESCE(
            submitted_at,
            updated_at,
            created_at
        ) DESC
)

UPDATE public.organizations AS organization
SET
    legal_name =
        COALESCE(
            NULLIF(
                btrim(
                    latest_submission.submission
                    ->> 'legal_name'
                ),
                ''
            ),
            organization.legal_name
        ),

    website =
        COALESCE(
            NULLIF(
                btrim(
                    latest_submission.submission
                    ->> 'website'
                ),
                ''
            ),
            organization.website
        ),

    country_code =
        CASE
            WHEN NULLIF(
                btrim(
                    latest_submission.submission
                    ->> 'country'
                ),
                ''
            ) ~ '^[A-Za-z]{2}$'
                THEN upper(
                    btrim(
                        latest_submission.submission
                        ->> 'country'
                    )
                )
            ELSE organization.country_code
        END,

    updated_at = now()

FROM latest_submission

WHERE
    organization.id =
        latest_submission.organization_id;


-- ------------------------------------------------------------
-- Trigger functions do not need to be callable directly by
-- browser users.
-- ------------------------------------------------------------

REVOKE ALL
ON FUNCTION
    public.enterprise_sync_organization_profile_from_verification()
FROM PUBLIC;


COMMIT;