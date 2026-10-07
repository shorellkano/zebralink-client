-- ============================================================
-- ZebraLink Enterprise
-- Public Representative Verification V1
--
-- Purpose:
-- Give an organisation representative a revocable public
-- verification credential without exposing internal IDs,
-- RLS-protected membership data or private profile information.
-- ============================================================


-- ============================================================
-- 1. PUBLIC REPRESENTATIVE CREDENTIAL
-- ============================================================

CREATE TABLE public.enterprise_public_verification_credentials (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id uuid NOT NULL
        REFERENCES public.organizations(id)
        ON DELETE CASCADE,

    membership_id uuid NOT NULL
        REFERENCES public.organization_members(id)
        ON DELETE CASCADE,

    public_token uuid NOT NULL DEFAULT gen_random_uuid(),

    status text NOT NULL DEFAULT 'active'
        CHECK (
            status IN (
                'active',
                'revoked'
            )
        ),

    issued_by_member_id uuid
        REFERENCES public.organization_members(id)
        ON DELETE SET NULL,

    issued_at timestamptz NOT NULL DEFAULT now(),

    revoked_at timestamptz,

    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT enterprise_public_verification_credentials_token_unique
        UNIQUE (public_token),

    CONSTRAINT enterprise_public_verification_credentials_membership_unique
        UNIQUE (membership_id)
);


CREATE INDEX enterprise_public_verification_credentials_org_idx
ON public.enterprise_public_verification_credentials (
    organization_id
);


CREATE INDEX enterprise_public_verification_credentials_token_idx
ON public.enterprise_public_verification_credentials (
    public_token
);


ALTER TABLE public.enterprise_public_verification_credentials
ENABLE ROW LEVEL SECURITY;


-- No browser gets direct table access.
-- Public verification must go through the controlled resolver below.


-- ============================================================
-- 2. UPDATED_AT TRIGGER
-- ============================================================

CREATE TRIGGER enterprise_public_verification_credentials_set_updated_at
BEFORE UPDATE
ON public.enterprise_public_verification_credentials
FOR EACH ROW
EXECUTE FUNCTION public.set_enterprise_updated_at();


-- ============================================================
-- 3. OWNER / ADMIN CREDENTIAL ISSUANCE
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_issue_public_verification(
    p_membership_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_target public.organization_members%ROWTYPE;
    v_actor_member_id uuid;
    v_token uuid;
BEGIN

    SELECT *
    INTO v_target
    FROM public.organization_members
    WHERE id = p_membership_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Membership not found';
    END IF;


    IF NOT public.has_org_role(
        v_target.organization_id,
        ARRAY['owner', 'admin']
    ) THEN
        RAISE EXCEPTION
            'Only organisation owners and admins may issue representative verification credentials';
    END IF;


    SELECT id
    INTO v_actor_member_id
    FROM public.organization_members
    WHERE organization_id = v_target.organization_id
      AND user_id = auth.uid()
      AND status = 'active'
    LIMIT 1;


    IF v_target.status <> 'active' THEN
        RAISE EXCEPTION
            'Only active organisation members may receive a public verification credential';
    END IF;


    IF NOT EXISTS (
        SELECT 1
        FROM public.organization_member_verifications mv
        WHERE mv.membership_id = v_target.id
          AND mv.organization_id = v_target.organization_id
          AND mv.status = 'approved'
    ) THEN
        RAISE EXCEPTION
            'This staff member has not been internally verified by the organisation';
    END IF;


    INSERT INTO public.enterprise_public_verification_credentials (
        organization_id,
        membership_id,
        issued_by_member_id,
        status,
        revoked_at
    )
    VALUES (
        v_target.organization_id,
        v_target.id,
        v_actor_member_id,
        'active',
        NULL
    )
    ON CONFLICT (membership_id)
    DO UPDATE
    SET
        public_token = gen_random_uuid(),
        status = 'active',
        issued_by_member_id = EXCLUDED.issued_by_member_id,
        issued_at = now(),
        revoked_at = NULL,
        updated_at = now()
    RETURNING public_token
    INTO v_token;


    PERFORM public.enterprise_e3_write_audit(
        v_target.organization_id,
        'public_verification_credential_issued',
        v_target.id,
        jsonb_build_object(
            'membership_id',
            v_target.id
        )
    );


    RETURN v_token;

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_issue_public_verification(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_issue_public_verification(uuid)
TO authenticated;


-- ============================================================
-- 4. REVOKE PUBLIC CREDENTIAL
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_revoke_public_verification(
    p_membership_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_target public.organization_members%ROWTYPE;
BEGIN

    SELECT *
    INTO v_target
    FROM public.organization_members
    WHERE id = p_membership_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Membership not found';
    END IF;


    IF NOT public.has_org_role(
        v_target.organization_id,
        ARRAY['owner', 'admin']
    ) THEN
        RAISE EXCEPTION
            'Only organisation owners and admins may revoke representative verification credentials';
    END IF;


    UPDATE public.enterprise_public_verification_credentials
    SET
        status = 'revoked',
        revoked_at = now(),
        updated_at = now()
    WHERE membership_id = p_membership_id;


    PERFORM public.enterprise_e3_write_audit(
        v_target.organization_id,
        'public_verification_credential_revoked',
        v_target.id,
        jsonb_build_object(
            'membership_id',
            v_target.id
        )
    );

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_revoke_public_verification(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_revoke_public_verification(uuid)
TO authenticated;


-- ============================================================
-- 5. PUBLIC VERIFICATION RESOLVER
-- ============================================================
--
-- IMPORTANT:
-- This is deliberately the ONLY public read surface.
--
-- It does not return:
-- user_id
-- membership_id
-- employee_reference
-- private email
-- phone
-- audit data
-- reviewer identity
-- internal organisation data
--
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_public_verify_representative(
    p_token uuid
)
RETURNS TABLE (
    verification_result text,

    representative_name text,
    representative_title text,
    representative_photo_url text,

    organization_name text,
    organization_legal_name text,
    organization_logo_url text,
    organization_website text,

    organization_verified boolean,
    representative_active boolean,
    representative_verified boolean,

    verified_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

    RETURN QUERY

    SELECT

        CASE

            WHEN c.status <> 'active'
                THEN 'inactive'

            WHEN o.status <> 'active'
                THEN 'inactive'

            WHEN m.status <> 'active'
                THEN 'inactive'

            WHEN o.verification_status <> 'verified'
                THEN 'not_verified'

            WHEN mv.status IS DISTINCT FROM 'approved'
                THEN 'not_verified'

            ELSE 'verified'

        END::text AS verification_result,


        CASE
            WHEN p.name_public IS TRUE
                THEN p.name
            ELSE NULL
        END AS representative_name,


        COALESCE(
            NULLIF(trim(m.job_title), ''),
            CASE
                WHEN p.title_public IS TRUE
                    THEN p.title
                ELSE NULL
            END
        ) AS representative_title,


        CASE
            WHEN p.profile_photo_public IS TRUE
                THEN p.profile_photo_url
            ELSE NULL
        END AS representative_photo_url,


        o.name AS organization_name,

        o.legal_name AS organization_legal_name,

        o.logo_url AS organization_logo_url,

        o.website AS organization_website,


        (o.verification_status = 'verified')
            AS organization_verified,

        (
            c.status = 'active'
            AND o.status = 'active'
            AND m.status = 'active'
        ) AS representative_active,

        (
            mv.status = 'approved'
        ) AS representative_verified,

        mv.reviewed_at AS verified_at


    FROM public.enterprise_public_verification_credentials c

    JOIN public.organization_members m
      ON m.id = c.membership_id
     AND m.organization_id = c.organization_id

    JOIN public.organizations o
      ON o.id = c.organization_id

    LEFT JOIN public.organization_member_verifications mv
      ON mv.membership_id = m.id
     AND mv.organization_id = o.id

    LEFT JOIN public.organization_member_profiles omp
      ON omp.membership_id = m.id
     AND omp.organization_id = o.id
     AND omp.status = 'active'

    LEFT JOIN public.profiles p
      ON p.id = omp.profile_id

    WHERE c.public_token = p_token

    LIMIT 1;

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_public_verify_representative(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_public_verify_representative(uuid)
TO anon, authenticated;