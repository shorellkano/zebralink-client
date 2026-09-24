-- ============================================================
-- ZebraLink Business / Enterprise v1
-- E1: Enterprise Foundation - HARDENED
--
-- PURPOSE
-- Creates the organisation, hierarchy and membership foundation
-- for ZebraLink Business / Enterprise.
--
-- IMPORTANT
-- This migration deliberately does NOT modify:
--   - profiles
--   - leads
--   - phone_numbers
--   - NFC entitlement
--   - existing personal card limits
--
-- Existing ZebraLink personal accounts therefore remain isolated
-- from the enterprise layer during E1.
-- ============================================================


-- ============================================================
-- 1. ORGANISATIONS
-- ============================================================

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  name text NOT NULL,
  slug text NOT NULL UNIQUE,

  legal_name text,
  industry text,
  website text,

  logo_url text,

  brand_primary text,
  brand_accent text,

  country_code text NOT NULL DEFAULT 'NG',

  status text NOT NULL DEFAULT 'active'
    CHECK (
      status IN (
        'active',
        'suspended',
        'archived'
      )
    ),

  verification_status text NOT NULL DEFAULT 'unverified'
    CHECK (
      verification_status IN (
        'unverified',
        'pending',
        'verified',
        'rejected'
      )
    ),

  created_by uuid NOT NULL
    REFERENCES auth.users(id)
    ON DELETE RESTRICT,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT organizations_name_not_blank
    CHECK (
      length(trim(name)) > 0
    ),

  CONSTRAINT organizations_slug_format
    CHECK (
      slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    ),

  CONSTRAINT organizations_country_code_format
    CHECK (
      country_code ~ '^[A-Z]{2}$'
    )
);


-- ============================================================
-- 2. ORGANISATION TEAMS / BRANCHES / REGIONS
-- ============================================================

CREATE TABLE public.organization_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id uuid NOT NULL
    REFERENCES public.organizations(id)
    ON DELETE CASCADE,

  parent_team_id uuid,

  name text NOT NULL,

  code text,

  team_type text NOT NULL DEFAULT 'team'
    CHECK (
      team_type IN (
        'region',
        'state',
        'branch',
        'department',
        'team',
        'unit',
        'custom'
      )
    ),

  status text NOT NULL DEFAULT 'active'
    CHECK (
      status IN (
        'active',
        'inactive',
        'archived'
      )
    ),

  created_by uuid NOT NULL
    REFERENCES auth.users(id)
    ON DELETE RESTRICT,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT organization_teams_name_not_blank
    CHECK (
      length(trim(name)) > 0
    ),

  CONSTRAINT organization_teams_id_org_unique
    UNIQUE (
      id,
      organization_id
    ),

  CONSTRAINT organization_team_parent_same_org
    FOREIGN KEY (
      parent_team_id,
      organization_id
    )
    REFERENCES public.organization_teams (
      id,
      organization_id
    )
    ON DELETE SET NULL (parent_team_id)
);


-- ============================================================
-- 3. ORGANISATION MEMBERS
--
-- A member may begin as an invitation before their ZebraLink
-- user account has been connected.
-- ============================================================

CREATE TABLE public.organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id uuid NOT NULL
    REFERENCES public.organizations(id)
    ON DELETE CASCADE,

  user_id uuid
    REFERENCES auth.users(id)
    ON DELETE RESTRICT,

  invited_email text,

  team_id uuid,

  role text NOT NULL DEFAULT 'member'
    CHECK (
      role IN (
        'owner',
        'admin',
        'manager',
        'member',
        'viewer'
      )
    ),

  status text NOT NULL DEFAULT 'invited'
    CHECK (
      status IN (
        'invited',
        'active',
        'suspended',
        'removed'
      )
    ),

  job_title text,

  employee_reference text,

  created_by uuid NOT NULL
    REFERENCES auth.users(id)
    ON DELETE RESTRICT,

  joined_at timestamptz,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT organization_member_identity_required
    CHECK (
      user_id IS NOT NULL
      OR
      length(
        trim(
          COALESCE(
            invited_email,
            ''
          )
        )
      ) > 0
    ),

  CONSTRAINT organization_member_team_same_org
    FOREIGN KEY (
      team_id,
      organization_id
    )
    REFERENCES public.organization_teams (
      id,
      organization_id
    )
    ON DELETE SET NULL (team_id)
);


-- ============================================================
-- 4. UNIQUENESS / PERFORMANCE INDEXES
-- ============================================================

CREATE UNIQUE INDEX organization_members_unique_user
ON public.organization_members (
  organization_id,
  user_id
)
WHERE user_id IS NOT NULL;


CREATE UNIQUE INDEX organization_members_unique_pending_email
ON public.organization_members (
  organization_id,
  lower(invited_email)
)
WHERE
  invited_email IS NOT NULL
  AND status = 'invited';


CREATE INDEX organization_members_org_idx
ON public.organization_members (
  organization_id
);


CREATE INDEX organization_members_user_idx
ON public.organization_members (
  user_id
);


CREATE INDEX organization_members_team_idx
ON public.organization_members (
  team_id
);


CREATE INDEX organization_members_status_idx
ON public.organization_members (
  organization_id,
  status
);


CREATE INDEX organization_teams_org_idx
ON public.organization_teams (
  organization_id
);


CREATE INDEX organization_teams_parent_idx
ON public.organization_teams (
  parent_team_id
);


CREATE INDEX organization_teams_status_idx
ON public.organization_teams (
  organization_id,
  status
);


-- ============================================================
-- 5. UPDATED_AT FUNCTION
--
-- Kept separate from the existing ZebraLink functions so this
-- migration cannot accidentally change existing application
-- behaviour.
-- ============================================================

CREATE OR REPLACE FUNCTION public.set_enterprise_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN

  NEW.updated_at = now();

  RETURN NEW;

END;
$$;


CREATE TRIGGER organizations_set_updated_at
BEFORE UPDATE ON public.organizations
FOR EACH ROW
EXECUTE FUNCTION public.set_enterprise_updated_at();


CREATE TRIGGER organization_teams_set_updated_at
BEFORE UPDATE ON public.organization_teams
FOR EACH ROW
EXECUTE FUNCTION public.set_enterprise_updated_at();


CREATE TRIGGER organization_members_set_updated_at
BEFORE UPDATE ON public.organization_members
FOR EACH ROW
EXECUTE FUNCTION public.set_enterprise_updated_at();


-- ============================================================
-- 6. ORGANISATION SYSTEM-FIELD PROTECTION
--
-- Customers may manage ordinary organisation details.
--
-- They may NOT:
--   - self-verify an organisation
--   - remove a ZebraLink suspension
--   - change the original creator
--   - rewrite creation history
--   - change the organisation primary key
--
-- Trusted service-role operations may manage platform-controlled
-- fields.
-- ============================================================

CREATE OR REPLACE FUNCTION public.protect_organization_system_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN

  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;


  IF TG_OP = 'INSERT' THEN

    IF NEW.created_by IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION
        'Organization creator must match the authenticated user';
    END IF;

    IF NEW.status IS DISTINCT FROM 'active' THEN
      RAISE EXCEPTION
        'Organization platform status cannot be assigned by the client';
    END IF;

    IF NEW.verification_status IS DISTINCT FROM 'unverified' THEN
      RAISE EXCEPTION
        'Organization verification cannot be self-granted';
    END IF;

    RETURN NEW;

  END IF;


  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION
      'Organization ID cannot be changed';
  END IF;


  IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN
    RAISE EXCEPTION
      'Organization creator cannot be changed';
  END IF;


  IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION
      'Organization creation timestamp cannot be changed';
  END IF;


  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
    RAISE EXCEPTION
      'Organization verification is controlled by ZebraLink';
  END IF;


  IF NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION
      'Organization platform status is controlled by ZebraLink';
  END IF;


  RETURN NEW;

END;
$$;


CREATE TRIGGER organizations_protect_system_fields
BEFORE INSERT OR UPDATE ON public.organizations
FOR EACH ROW
EXECUTE FUNCTION public.protect_organization_system_fields();


-- ============================================================
-- 7. TEAM IMMUTABILITY PROTECTION
--
-- A team may be renamed, reorganised or archived.
-- It may NOT be moved from one organisation to another.
-- ============================================================

CREATE OR REPLACE FUNCTION public.protect_organization_team_identity()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN

  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;


  IF TG_OP = 'UPDATE' THEN

    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION
        'Team ID cannot be changed';
    END IF;


    IF NEW.organization_id IS DISTINCT FROM OLD.organization_id THEN
      RAISE EXCEPTION
        'A team cannot be moved to another organization';
    END IF;


    IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN
      RAISE EXCEPTION
        'Team creator cannot be changed';
    END IF;


    IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION
        'Team creation timestamp cannot be changed';
    END IF;

  END IF;


  RETURN NEW;

END;
$$;


CREATE TRIGGER organization_teams_protect_identity
BEFORE UPDATE ON public.organization_teams
FOR EACH ROW
EXECUTE FUNCTION public.protect_organization_team_identity();


-- ============================================================
-- 8. SECURITY HELPER:
-- IS CURRENT USER AN ACTIVE ORGANISATION MEMBER?
--
-- SECURITY DEFINER prevents recursive RLS evaluation while
-- examining organization_members.
-- ============================================================

CREATE OR REPLACE FUNCTION public.is_active_org_member(
  p_organization_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$

  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members om
    WHERE
      om.organization_id = p_organization_id
      AND om.user_id = auth.uid()
      AND om.status = 'active'
  );

$$;


-- ============================================================
-- 9. SECURITY HELPER:
-- DOES CURRENT USER HAVE AN ALLOWED ORGANISATION ROLE?
-- ============================================================

CREATE OR REPLACE FUNCTION public.has_org_role(
  p_organization_id uuid,
  p_roles text[]
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$

  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members om
    WHERE
      om.organization_id = p_organization_id
      AND om.user_id = auth.uid()
      AND om.status = 'active'
      AND om.role = ANY(p_roles)
  );

$$;


REVOKE ALL
ON FUNCTION public.is_active_org_member(uuid)
FROM PUBLIC;


REVOKE ALL
ON FUNCTION public.has_org_role(uuid, text[])
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.is_active_org_member(uuid)
TO authenticated;


GRANT EXECUTE
ON FUNCTION public.has_org_role(uuid, text[])
TO authenticated;


-- ============================================================
-- 10. AUTOMATIC OWNER MEMBERSHIP
--
-- Creating an organisation automatically creates its first
-- active Owner membership.
--
-- Users cannot directly insert memberships through client RLS.
-- ============================================================

CREATE OR REPLACE FUNCTION public.create_organization_owner()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

  INSERT INTO public.organization_members (
    organization_id,
    user_id,
    role,
    status,
    created_by,
    joined_at
  )
  VALUES (
    NEW.id,
    NEW.created_by,
    'owner',
    'active',
    NEW.created_by,
    now()
  );

  RETURN NEW;

END;
$$;


CREATE TRIGGER organizations_create_owner
AFTER INSERT ON public.organizations
FOR EACH ROW
EXECUTE FUNCTION public.create_organization_owner();


-- ============================================================
-- 11. ENABLE ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.organizations
ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.organization_teams
ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.organization_members
ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- 12. ORGANISATION RLS
-- ============================================================

CREATE POLICY "Authenticated users can create organizations"
ON public.organizations
FOR INSERT
TO authenticated
WITH CHECK (
  created_by = auth.uid()
  AND status = 'active'
  AND verification_status = 'unverified'
);


CREATE POLICY "Active members can view organization"
ON public.organizations
FOR SELECT
TO authenticated
USING (
  public.is_active_org_member(
    id
  )
);


CREATE POLICY "Owners and admins can update organization"
ON public.organizations
FOR UPDATE
TO authenticated
USING (
  public.has_org_role(
    id,
    ARRAY[
      'owner',
      'admin'
    ]
  )
)
WITH CHECK (
  public.has_org_role(
    id,
    ARRAY[
      'owner',
      'admin'
    ]
  )
);


-- No authenticated DELETE policy.
-- Organisation deletion will be a controlled server-side action.


-- ============================================================
-- 13. TEAM RLS
-- ============================================================

CREATE POLICY "Active members can view organization teams"
ON public.organization_teams
FOR SELECT
TO authenticated
USING (
  public.is_active_org_member(
    organization_id
  )
);


CREATE POLICY "Owners and admins can create organization teams"
ON public.organization_teams
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_org_role(
    organization_id,
    ARRAY[
      'owner',
      'admin'
    ]
  )
  AND created_by = auth.uid()
);


CREATE POLICY "Owners and admins can update organization teams"
ON public.organization_teams
FOR UPDATE
TO authenticated
USING (
  public.has_org_role(
    organization_id,
    ARRAY[
      'owner',
      'admin'
    ]
  )
)
WITH CHECK (
  public.has_org_role(
    organization_id,
    ARRAY[
      'owner',
      'admin'
    ]
  )
);


-- No direct authenticated DELETE policy.
-- Teams will normally be archived rather than destroyed.


-- ============================================================
-- 14. MEMBERSHIP RLS
--
-- Members can inspect their own membership.
--
-- Owners/Admins/Managers may inspect organisation membership.
--
-- There are deliberately NO ordinary authenticated:
--   INSERT policies
--   UPDATE policies
--   DELETE policies
--
-- Therefore users cannot:
--   - add themselves to an organisation
--   - promote themselves
--   - unsuspend themselves
--   - change organisation ownership
--   - remove other members
--
-- These operations will be implemented later as controlled
-- server-side Enterprise actions.
-- ============================================================

CREATE POLICY "Members can view own organization membership"
ON public.organization_members
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
);


CREATE POLICY "Organization management can view members"
ON public.organization_members
FOR SELECT
TO authenticated
USING (
  public.has_org_role(
    organization_id,
    ARRAY[
      'owner',
      'admin',
      'manager'
    ]
  )
);


-- ============================================================
-- 15. FUNCTION PRIVILEGE HARDENING
-- ============================================================

REVOKE ALL
ON FUNCTION public.create_organization_owner()
FROM PUBLIC;


REVOKE ALL
ON FUNCTION public.set_enterprise_updated_at()
FROM PUBLIC;


REVOKE ALL
ON FUNCTION public.protect_organization_system_fields()
FROM PUBLIC;


REVOKE ALL
ON FUNCTION public.protect_organization_team_identity()
FROM PUBLIC;


-- Trigger functions do not require direct client execution.


-- ============================================================
-- 16. SECURITY NOTES
--
-- E1 intentionally leaves the following server-only:
--
--   organisation verification
--   organisation suspension
--   membership creation
--   membership role changes
--   membership suspension
--   membership removal
--   ownership transfer
--   organisation deletion
--
-- Later Enterprise migrations must preserve these boundaries.
-- ============================================================


-- ============================================================
-- END E1 ENTERPRISE FOUNDATION
-- ============================================================