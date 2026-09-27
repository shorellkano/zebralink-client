-- ============================================================
-- ZebraLink Business / Enterprise v1
-- E3: Enterprise leads, delegated operations & verification
--
-- PURPOSE
-- Extends the E1/E2 enterprise foundation with:
--
--   - organisation-owned enterprise leads
--   - card/member -> organisation linking
--   - controlled lead assignment and follow-up
--   - team-scoped manager visibility
--   - member-scoped lead visibility
--   - internal staff verification
--   - organisation verification request workflow
--   - ZebraLink-controlled final verification
--   - enterprise audit expansion
--
-- IMPORTANT
-- This migration deliberately does NOT modify:
--
--   - public.leads
--   - personal ZebraLink lead capture behaviour
--   - profiles card limits
--   - NFC entitlement
--   - E1/E2 ownership security boundaries
--
-- Existing personal ZebraLink accounts therefore remain isolated
-- from Enterprise lead management.
-- ============================================================


-- ============================================================
-- 1. MEMBER <-> PROFILE / DIGITAL CARD LINK
--
-- An Enterprise member may have a ZebraLink profile/card assigned
-- to their organisation membership.
--
-- One profile may belong to only one enterprise organisation at a
-- time. This prevents ambiguous lead ownership across companies.
-- ============================================================

CREATE TABLE public.organization_member_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id uuid NOT NULL
    REFERENCES public.organizations(id)
    ON DELETE CASCADE,

  membership_id uuid NOT NULL
    REFERENCES public.organization_members(id)
    ON DELETE CASCADE,

  profile_id uuid NOT NULL
    REFERENCES public.profiles(id)
    ON DELETE CASCADE,

  status text NOT NULL DEFAULT 'active'
    CHECK (
      status IN (
        'active',
        'inactive'
      )
    ),

  created_by uuid NOT NULL
    REFERENCES auth.users(id)
    ON DELETE RESTRICT,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT organization_member_profiles_profile_unique
    UNIQUE (profile_id),

  CONSTRAINT organization_member_profiles_membership_profile_unique
    UNIQUE (membership_id, profile_id)
);


CREATE INDEX organization_member_profiles_org_idx
ON public.organization_member_profiles (
  organization_id
);


CREATE INDEX organization_member_profiles_membership_idx
ON public.organization_member_profiles (
  membership_id
);


-- ============================================================
-- 2. ENTERPRISE LEADS
-- ============================================================

CREATE TABLE public.enterprise_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id uuid NOT NULL
    REFERENCES public.organizations(id)
    ON DELETE CASCADE,

  team_id uuid
    REFERENCES public.organization_teams(id)
    ON DELETE SET NULL,

  assigned_member_id uuid
    REFERENCES public.organization_members(id)
    ON DELETE SET NULL,

  captured_by_member_id uuid
    REFERENCES public.organization_members(id)
    ON DELETE SET NULL,

  source_profile_id uuid
    REFERENCES public.profiles(id)
    ON DELETE SET NULL,

  name text NOT NULL,

  email text,
  phone text,

  company text,
  job_title text,

  source text NOT NULL DEFAULT 'manual'
    CHECK (
      source IN (
        'digital_card',
        'nfc',
        'qr',
        'event',
        'manual',
        'import',
        'website',
        'other'
      )
    ),

  event_name text,

  status text NOT NULL DEFAULT 'new'
    CHECK (
      status IN (
        'new',
        'contacted',
        'qualified',
        'follow_up',
        'won',
        'lost',
        'archived'
      )
    ),

  priority text NOT NULL DEFAULT 'normal'
    CHECK (
      priority IN (
        'low',
        'normal',
        'high',
        'urgent'
      )
    ),

  notes text,

  follow_up_at timestamptz,
  last_contacted_at timestamptz,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT enterprise_leads_name_not_blank
    CHECK (
      length(trim(name)) > 0
    ),

  CONSTRAINT enterprise_leads_contact_required
    CHECK (
      length(trim(COALESCE(email, ''))) > 0
      OR
      length(trim(COALESCE(phone, ''))) > 0
    )
);


CREATE INDEX enterprise_leads_org_idx
ON public.enterprise_leads (
  organization_id
);


CREATE INDEX enterprise_leads_team_idx
ON public.enterprise_leads (
  team_id
);


CREATE INDEX enterprise_leads_assigned_member_idx
ON public.enterprise_leads (
  assigned_member_id
);


CREATE INDEX enterprise_leads_captured_member_idx
ON public.enterprise_leads (
  captured_by_member_id
);


CREATE INDEX enterprise_leads_profile_idx
ON public.enterprise_leads (
  source_profile_id
);


CREATE INDEX enterprise_leads_status_idx
ON public.enterprise_leads (
  organization_id,
  status
);


CREATE INDEX enterprise_leads_follow_up_idx
ON public.enterprise_leads (
  organization_id,
  follow_up_at
);


-- ============================================================
-- 3. ENTERPRISE LEAD ACTIVITY
--
-- Immutable CRM timeline.
-- ============================================================

CREATE TABLE public.enterprise_lead_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id uuid NOT NULL
    REFERENCES public.organizations(id)
    ON DELETE CASCADE,

  lead_id uuid NOT NULL
    REFERENCES public.enterprise_leads(id)
    ON DELETE CASCADE,

  actor_user_id uuid
    REFERENCES auth.users(id)
    ON DELETE SET NULL,

  actor_member_id uuid
    REFERENCES public.organization_members(id)
    ON DELETE SET NULL,

  action text NOT NULL,

  note text,

  previous_status text,
  new_status text,

  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,

  created_at timestamptz NOT NULL DEFAULT now()
);


CREATE INDEX enterprise_lead_activity_lead_idx
ON public.enterprise_lead_activity (
  lead_id,
  created_at DESC
);


CREATE INDEX enterprise_lead_activity_org_idx
ON public.enterprise_lead_activity (
  organization_id,
  created_at DESC
);


-- ============================================================
-- 4. INTERNAL STAFF VERIFICATION
--
-- This is COMPANY verification of its own staff.
--
-- It is NOT ZebraLink organisation verification.
-- ============================================================

CREATE TABLE public.organization_member_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id uuid NOT NULL
    REFERENCES public.organizations(id)
    ON DELETE CASCADE,

  membership_id uuid NOT NULL
    REFERENCES public.organization_members(id)
    ON DELETE CASCADE,

  status text NOT NULL DEFAULT 'unreviewed'
    CHECK (
      status IN (
        'unreviewed',
        'pending',
        'approved',
        'rejected'
      )
    ),

  reviewed_by_member_id uuid
    REFERENCES public.organization_members(id)
    ON DELETE SET NULL,

  review_notes text,

  reviewed_at timestamptz,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT organization_member_verifications_membership_unique
    UNIQUE (membership_id)
);


CREATE INDEX organization_member_verifications_org_idx
ON public.organization_member_verifications (
  organization_id
);


-- ============================================================
-- 5. OFFICIAL ORGANISATION VERIFICATION REQUESTS
--
-- Owner/Admin may prepare and submit.
--
-- Final ZebraLink approval remains service-role controlled.
-- ============================================================

CREATE TABLE public.organization_verification_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id uuid NOT NULL
    REFERENCES public.organizations(id)
    ON DELETE CASCADE,

  status text NOT NULL DEFAULT 'draft'
    CHECK (
      status IN (
        'draft',
        'submitted',
        'under_review',
        'needs_information',
        'approved',
        'rejected'
      )
    ),

  submission jsonb NOT NULL DEFAULT '{}'::jsonb,

  submitted_by_member_id uuid
    REFERENCES public.organization_members(id)
    ON DELETE SET NULL,

  submitted_at timestamptz,

  platform_review_notes text,

  reviewed_at timestamptz,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);


CREATE INDEX organization_verification_requests_org_idx
ON public.organization_verification_requests (
  organization_id,
  created_at DESC
);


CREATE INDEX organization_verification_requests_status_idx
ON public.organization_verification_requests (
  status
);


-- ============================================================
-- 6. UPDATED_AT TRIGGERS
-- ============================================================

CREATE TRIGGER organization_member_profiles_set_updated_at
BEFORE UPDATE ON public.organization_member_profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_enterprise_updated_at();


CREATE TRIGGER enterprise_leads_set_updated_at
BEFORE UPDATE ON public.enterprise_leads
FOR EACH ROW
EXECUTE FUNCTION public.set_enterprise_updated_at();


CREATE TRIGGER organization_member_verifications_set_updated_at
BEFORE UPDATE ON public.organization_member_verifications
FOR EACH ROW
EXECUTE FUNCTION public.set_enterprise_updated_at();


CREATE TRIGGER organization_verification_requests_set_updated_at
BEFORE UPDATE ON public.organization_verification_requests
FOR EACH ROW
EXECUTE FUNCTION public.set_enterprise_updated_at();


-- ============================================================
-- 7. E3 AUDIT HELPER
--
-- Existing E2 audit table is reused.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_e3_write_audit(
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
    COALESCE(
      p_metadata,
      '{}'::jsonb
    )
  );

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_e3_write_audit(
  uuid,
  text,
  uuid,
  jsonb
)
FROM PUBLIC;


-- ============================================================
-- 8. CURRENT ENTERPRISE MEMBERSHIP HELPER
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_current_membership_id(
  p_organization_id uuid
)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT om.id
  FROM public.organization_members om
  WHERE
    om.organization_id = p_organization_id
    AND om.user_id = auth.uid()
    AND om.status = 'active'
  LIMIT 1;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_current_membership_id(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_current_membership_id(uuid)
TO authenticated;


-- ============================================================
-- 9. LEAD VISIBILITY HELPER
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_can_view_lead(
  p_lead_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lead public.enterprise_leads%ROWTYPE;
  v_member public.organization_members%ROWTYPE;
BEGIN

  SELECT *
  INTO v_lead
  FROM public.enterprise_leads
  WHERE id = p_lead_id;

  IF NOT FOUND THEN
    RETURN false;
  END IF;


  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE
    organization_id = v_lead.organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


  IF NOT FOUND THEN
    RETURN false;
  END IF;


  -- Owner/Admin see everything in the organisation.

  IF v_member.role IN (
    'owner',
    'admin'
  ) THEN
    RETURN true;
  END IF;


  -- Managers see:
  --   - leads in their own team
  --   - leads assigned directly to them
  --   - leads captured by them

  IF v_member.role = 'manager' THEN

    RETURN (
      (
        v_member.team_id IS NOT NULL
        AND v_lead.team_id = v_member.team_id
      )
      OR
      v_lead.assigned_member_id = v_member.id
      OR
      v_lead.captured_by_member_id = v_member.id
    );

  END IF;


  -- Members / Viewers only see leads directly connected to them.

  IF v_member.role IN (
    'member',
    'viewer'
  ) THEN

    RETURN (
      v_lead.assigned_member_id = v_member.id
      OR
      v_lead.captured_by_member_id = v_member.id
    );

  END IF;


  RETURN false;

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_can_view_lead(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_can_view_lead(uuid)
TO authenticated;


-- ============================================================
-- 10. LEAD EDIT PERMISSION HELPER
--
-- Viewer is deliberately read-only.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_can_manage_lead(
  p_lead_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lead public.enterprise_leads%ROWTYPE;
  v_member public.organization_members%ROWTYPE;
BEGIN

  SELECT *
  INTO v_lead
  FROM public.enterprise_leads
  WHERE id = p_lead_id;

  IF NOT FOUND THEN
    RETURN false;
  END IF;


  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE
    organization_id = v_lead.organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


  IF NOT FOUND THEN
    RETURN false;
  END IF;


  IF v_member.role IN (
    'owner',
    'admin'
  ) THEN
    RETURN true;
  END IF;


  IF v_member.role = 'manager' THEN

    RETURN (
      (
        v_member.team_id IS NOT NULL
        AND v_lead.team_id = v_member.team_id
      )
      OR
      v_lead.assigned_member_id = v_member.id
      OR
      v_lead.captured_by_member_id = v_member.id
    );

  END IF;


  IF v_member.role = 'member' THEN

    RETURN (
      v_lead.assigned_member_id = v_member.id
      OR
      v_lead.captured_by_member_id = v_member.id
    );

  END IF;


  RETURN false;

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_can_manage_lead(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_can_manage_lead(uuid)
TO authenticated;


-- ============================================================
-- 11. PROFILE LINK VALIDATION
-- ============================================================

CREATE OR REPLACE FUNCTION public.validate_enterprise_profile_link()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
  v_profile_user_id uuid;
BEGIN

  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE id = NEW.membership_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Enterprise membership does not exist';
  END IF;


  IF v_member.organization_id IS DISTINCT FROM NEW.organization_id THEN
    RAISE EXCEPTION
      'Profile membership belongs to another organization';
  END IF;


  IF v_member.user_id IS NULL THEN
    RAISE EXCEPTION
      'An invited membership must be accepted before linking a profile';
  END IF;


  SELECT user_id
  INTO v_profile_user_id
  FROM public.profiles
  WHERE id = NEW.profile_id;


  IF v_profile_user_id IS NULL THEN
    RAISE EXCEPTION
      'Profile does not exist';
  END IF;


  IF v_profile_user_id IS DISTINCT FROM v_member.user_id THEN
    RAISE EXCEPTION
      'Profile owner does not match enterprise member';
  END IF;


  RETURN NEW;

END;
$$;


CREATE TRIGGER organization_member_profiles_validate
BEFORE INSERT OR UPDATE
ON public.organization_member_profiles
FOR EACH ROW
EXECUTE FUNCTION public.validate_enterprise_profile_link();


REVOKE ALL
ON FUNCTION public.validate_enterprise_profile_link()
FROM PUBLIC;


-- ============================================================
-- 12. ENTERPRISE LEAD SCOPE VALIDATION
-- ============================================================

CREATE OR REPLACE FUNCTION public.validate_enterprise_lead_scope()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org_id uuid;
BEGIN

  -- Team must belong to the same organisation.

  IF NEW.team_id IS NOT NULL THEN

    SELECT organization_id
    INTO v_org_id
    FROM public.organization_teams
    WHERE id = NEW.team_id;


    IF v_org_id IS DISTINCT FROM NEW.organization_id THEN
      RAISE EXCEPTION
        'Lead team belongs to another organization';
    END IF;

  END IF;


  -- Assigned member must belong to same organisation.

  IF NEW.assigned_member_id IS NOT NULL THEN

    SELECT organization_id
    INTO v_org_id
    FROM public.organization_members
    WHERE
      id = NEW.assigned_member_id
      AND status = 'active';


    IF v_org_id IS DISTINCT FROM NEW.organization_id THEN
      RAISE EXCEPTION
        'Assigned member belongs to another organization';
    END IF;

  END IF;


  -- Capturing member must belong to same organisation.

  IF NEW.captured_by_member_id IS NOT NULL THEN

    SELECT organization_id
    INTO v_org_id
    FROM public.organization_members
    WHERE id = NEW.captured_by_member_id;


    IF v_org_id IS DISTINCT FROM NEW.organization_id THEN
      RAISE EXCEPTION
        'Capturing member belongs to another organization';
    END IF;

  END IF;


  -- Source profile must be linked to same organisation.

  IF NEW.source_profile_id IS NOT NULL THEN

    SELECT organization_id
    INTO v_org_id
    FROM public.organization_member_profiles
    WHERE
      profile_id = NEW.source_profile_id
      AND status = 'active';


    IF v_org_id IS DISTINCT FROM NEW.organization_id THEN
      RAISE EXCEPTION
        'Source profile belongs to another organization';
    END IF;

  END IF;


  RETURN NEW;

END;
$$;


CREATE TRIGGER enterprise_leads_validate_scope
BEFORE INSERT OR UPDATE
ON public.enterprise_leads
FOR EACH ROW
EXECUTE FUNCTION public.validate_enterprise_lead_scope();


REVOKE ALL
ON FUNCTION public.validate_enterprise_lead_scope()
FROM PUBLIC;


-- ============================================================
-- 13. CONTROLLED PROFILE LINK OPERATION
-- ============================================================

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
  v_link_id uuid;
BEGIN

  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE id = p_membership_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Membership not found';
  END IF;


  IF v_member.status <> 'active' THEN
    RAISE EXCEPTION
      'Only active members may have enterprise profiles';
  END IF;


  IF NOT (
    public.has_org_role(
      v_member.organization_id,
      ARRAY['owner', 'admin']
    )
    OR
    v_member.user_id = auth.uid()
  ) THEN

    RAISE EXCEPTION
      'You are not allowed to link this enterprise profile';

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
ON FUNCTION public.enterprise_link_member_profile(
  uuid,
  uuid
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_link_member_profile(
  uuid,
  uuid
)
TO authenticated;


-- ============================================================
-- 14. PUBLIC ENTERPRISE LEAD CAPTURE
--
-- Used when someone submits details through an Enterprise-linked
-- ZebraLink digital / NFC / QR card.
--
-- Organisation/member/team are derived from the profile link.
-- The visitor cannot choose another organisation.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_capture_public_lead(
  p_profile_id uuid,
  p_name text,
  p_email text DEFAULT NULL,
  p_phone text DEFAULT NULL,
  p_company text DEFAULT NULL,
  p_job_title text DEFAULT NULL,
  p_source text DEFAULT 'digital_card',
  p_event_name text DEFAULT NULL,
  p_notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_link public.organization_member_profiles%ROWTYPE;
  v_member public.organization_members%ROWTYPE;
  v_lead_id uuid;
BEGIN

  IF length(trim(COALESCE(p_name, ''))) = 0 THEN
    RAISE EXCEPTION
      'Lead name is required';
  END IF;


  IF
    length(trim(COALESCE(p_email, ''))) = 0
    AND
    length(trim(COALESCE(p_phone, ''))) = 0
  THEN
    RAISE EXCEPTION
      'Lead email or phone is required';
  END IF;


  IF p_source NOT IN (
    'digital_card',
    'nfc',
    'qr',
    'event',
    'website',
    'other'
  ) THEN
    RAISE EXCEPTION
      'Invalid public lead source';
  END IF;


  SELECT *
  INTO v_link
  FROM public.organization_member_profiles
  WHERE
    profile_id = p_profile_id
    AND status = 'active';


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'This profile is not linked to an active enterprise membership';
  END IF;


  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE
    id = v_link.membership_id
    AND organization_id = v_link.organization_id
    AND status = 'active';


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Enterprise member is not active';
  END IF;


  INSERT INTO public.enterprise_leads (
    organization_id,
    team_id,
    assigned_member_id,
    captured_by_member_id,
    source_profile_id,
    name,
    email,
    phone,
    company,
    job_title,
    source,
    event_name,
    status,
    priority,
    notes
  )
  VALUES (
    v_link.organization_id,
    v_member.team_id,
    v_member.id,
    v_member.id,
    p_profile_id,
    trim(p_name),
    NULLIF(trim(COALESCE(p_email, '')), ''),
    NULLIF(trim(COALESCE(p_phone, '')), ''),
    NULLIF(trim(COALESCE(p_company, '')), ''),
    NULLIF(trim(COALESCE(p_job_title, '')), ''),
    p_source,
    NULLIF(trim(COALESCE(p_event_name, '')), ''),
    'new',
    'normal',
    NULLIF(trim(COALESCE(p_notes, '')), '')
  )
  RETURNING id
  INTO v_lead_id;


  INSERT INTO public.enterprise_lead_activity (
    organization_id,
    lead_id,
    actor_user_id,
    actor_member_id,
    action,
    note,
    new_status,
    metadata
  )
  VALUES (
    v_link.organization_id,
    v_lead_id,
    auth.uid(),
    v_member.id,
    'lead_captured',
    NULL,
    'new',
    jsonb_build_object(
      'source_profile_id',
      p_profile_id,
      'source',
      p_source
    )
  );


  PERFORM public.enterprise_e3_write_audit(
    v_link.organization_id,
    'lead_captured',
    v_member.id,
    jsonb_build_object(
      'lead_id',
      v_lead_id,
      'profile_id',
      p_profile_id,
      'source',
      p_source
    )
  );


  RETURN v_lead_id;

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_capture_public_lead(
  uuid,
  text,
  text,
  text,
  text,
  text,
  text,
  text,
  text
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_capture_public_lead(
  uuid,
  text,
  text,
  text,
  text,
  text,
  text,
  text,
  text
)
TO anon, authenticated;


-- ============================================================
-- 15. CONTROLLED MANUAL ENTERPRISE LEAD CREATION
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_create_lead(
  p_organization_id uuid,
  p_name text,
  p_email text DEFAULT NULL,
  p_phone text DEFAULT NULL,
  p_company text DEFAULT NULL,
  p_job_title text DEFAULT NULL,
  p_event_name text DEFAULT NULL,
  p_notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.organization_members%ROWTYPE;
  v_lead_id uuid;
BEGIN

  SELECT *
  INTO v_member
  FROM public.organization_members
  WHERE
    organization_id = p_organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'You are not an active member of this organization';
  END IF;


  IF v_member.role = 'viewer' THEN
    RAISE EXCEPTION
      'Viewer role cannot create enterprise leads';
  END IF;


  INSERT INTO public.enterprise_leads (
    organization_id,
    team_id,
    assigned_member_id,
    captured_by_member_id,
    name,
    email,
    phone,
    company,
    job_title,
    source,
    event_name,
    status,
    priority,
    notes
  )
  VALUES (
    p_organization_id,
    v_member.team_id,
    v_member.id,
    v_member.id,
    trim(p_name),
    NULLIF(trim(COALESCE(p_email, '')), ''),
    NULLIF(trim(COALESCE(p_phone, '')), ''),
    NULLIF(trim(COALESCE(p_company, '')), ''),
    NULLIF(trim(COALESCE(p_job_title, '')), ''),
    'manual',
    NULLIF(trim(COALESCE(p_event_name, '')), ''),
    'new',
    'normal',
    NULLIF(trim(COALESCE(p_notes, '')), '')
  )
  RETURNING id
  INTO v_lead_id;


  INSERT INTO public.enterprise_lead_activity (
    organization_id,
    lead_id,
    actor_user_id,
    actor_member_id,
    action,
    new_status
  )
  VALUES (
    p_organization_id,
    v_lead_id,
    auth.uid(),
    v_member.id,
    'lead_created',
    'new'
  );


  PERFORM public.enterprise_e3_write_audit(
    p_organization_id,
    'lead_created',
    v_member.id,
    jsonb_build_object(
      'lead_id',
      v_lead_id
    )
  );


  RETURN v_lead_id;

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_create_lead(
  uuid,
  text,
  text,
  text,
  text,
  text,
  text,
  text
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_create_lead(
  uuid,
  text,
  text,
  text,
  text,
  text,
  text,
  text
)
TO authenticated;


-- ============================================================
-- 16. CONTROLLED LEAD ASSIGNMENT
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_assign_lead(
  p_lead_id uuid,
  p_membership_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lead public.enterprise_leads%ROWTYPE;
  v_actor public.organization_members%ROWTYPE;
  v_target public.organization_members%ROWTYPE;
BEGIN

  SELECT *
  INTO v_lead
  FROM public.enterprise_leads
  WHERE id = p_lead_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Lead not found';
  END IF;


  SELECT *
  INTO v_actor
  FROM public.organization_members
  WHERE
    organization_id = v_lead.organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'You are not an active member of this organization';
  END IF;


  IF v_actor.role NOT IN (
    'owner',
    'admin',
    'manager'
  ) THEN
    RAISE EXCEPTION
      'You are not allowed to assign enterprise leads';
  END IF;


  SELECT *
  INTO v_target
  FROM public.organization_members
  WHERE
    id = p_membership_id
    AND organization_id = v_lead.organization_id
    AND status = 'active';


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Target member must be active in the same organization';
  END IF;


  -- Manager may assign only inside their own team.

  IF v_actor.role = 'manager' THEN

    IF v_actor.team_id IS NULL THEN
      RAISE EXCEPTION
        'Manager must belong to a team before assigning leads';
    END IF;


    IF v_target.team_id IS DISTINCT FROM v_actor.team_id THEN
      RAISE EXCEPTION
        'Manager cannot assign leads outside their team';
    END IF;


    IF
      v_lead.team_id IS NOT NULL
      AND
      v_lead.team_id IS DISTINCT FROM v_actor.team_id
    THEN
      RAISE EXCEPTION
        'Manager cannot reassign leads outside their team';
    END IF;

  END IF;


  UPDATE public.enterprise_leads
  SET
    assigned_member_id = v_target.id,
    team_id = COALESCE(
      v_target.team_id,
      team_id
    )
  WHERE id = p_lead_id;


  INSERT INTO public.enterprise_lead_activity (
    organization_id,
    lead_id,
    actor_user_id,
    actor_member_id,
    action,
    metadata
  )
  VALUES (
    v_lead.organization_id,
    p_lead_id,
    auth.uid(),
    v_actor.id,
    'lead_assigned',
    jsonb_build_object(
      'assigned_member_id',
      v_target.id
    )
  );


  PERFORM public.enterprise_e3_write_audit(
    v_lead.organization_id,
    'lead_assigned',
    v_target.id,
    jsonb_build_object(
      'lead_id',
      p_lead_id
    )
  );

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_assign_lead(
  uuid,
  uuid
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_assign_lead(
  uuid,
  uuid
)
TO authenticated;


-- ============================================================
-- 17. CONTROLLED LEAD STATUS UPDATE
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_update_lead_status(
  p_lead_id uuid,
  p_status text,
  p_note text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lead public.enterprise_leads%ROWTYPE;
  v_member_id uuid;
BEGIN

  IF p_status NOT IN (
    'new',
    'contacted',
    'qualified',
    'follow_up',
    'won',
    'lost',
    'archived'
  ) THEN
    RAISE EXCEPTION
      'Invalid enterprise lead status';
  END IF;


  SELECT *
  INTO v_lead
  FROM public.enterprise_leads
  WHERE id = p_lead_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Lead not found';
  END IF;


  IF NOT public.enterprise_can_manage_lead(p_lead_id) THEN
    RAISE EXCEPTION
      'You are not allowed to update this enterprise lead';
  END IF;


  SELECT id
  INTO v_member_id
  FROM public.organization_members
  WHERE
    organization_id = v_lead.organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


  UPDATE public.enterprise_leads
  SET
    status = p_status,
    last_contacted_at =
      CASE
        WHEN p_status IN (
          'contacted',
          'qualified',
          'follow_up',
          'won',
          'lost'
        )
        THEN now()
        ELSE last_contacted_at
      END
  WHERE id = p_lead_id;


  INSERT INTO public.enterprise_lead_activity (
    organization_id,
    lead_id,
    actor_user_id,
    actor_member_id,
    action,
    note,
    previous_status,
    new_status
  )
  VALUES (
    v_lead.organization_id,
    p_lead_id,
    auth.uid(),
    v_member_id,
    'lead_status_changed',
    NULLIF(trim(COALESCE(p_note, '')), ''),
    v_lead.status,
    p_status
  );


  PERFORM public.enterprise_e3_write_audit(
    v_lead.organization_id,
    'lead_status_changed',
    v_member_id,
    jsonb_build_object(
      'lead_id',
      p_lead_id,
      'previous_status',
      v_lead.status,
      'new_status',
      p_status
    )
  );

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_update_lead_status(
  uuid,
  text,
  text
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_update_lead_status(
  uuid,
  text,
  text
)
TO authenticated;


-- ============================================================
-- 18. CONTROLLED LEAD NOTE
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_add_lead_note(
  p_lead_id uuid,
  p_note text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lead public.enterprise_leads%ROWTYPE;
  v_member_id uuid;
BEGIN

  IF length(trim(COALESCE(p_note, ''))) = 0 THEN
    RAISE EXCEPTION
      'Lead note cannot be blank';
  END IF;


  SELECT *
  INTO v_lead
  FROM public.enterprise_leads
  WHERE id = p_lead_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Lead not found';
  END IF;


  IF NOT public.enterprise_can_manage_lead(p_lead_id) THEN
    RAISE EXCEPTION
      'You are not allowed to update this enterprise lead';
  END IF;


  SELECT id
  INTO v_member_id
  FROM public.organization_members
  WHERE
    organization_id = v_lead.organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


  INSERT INTO public.enterprise_lead_activity (
    organization_id,
    lead_id,
    actor_user_id,
    actor_member_id,
    action,
    note
  )
  VALUES (
    v_lead.organization_id,
    p_lead_id,
    auth.uid(),
    v_member_id,
    'lead_note_added',
    trim(p_note)
  );


  PERFORM public.enterprise_e3_write_audit(
    v_lead.organization_id,
    'lead_note_added',
    v_member_id,
    jsonb_build_object(
      'lead_id',
      p_lead_id
    )
  );

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_add_lead_note(
  uuid,
  text
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_add_lead_note(
  uuid,
  text
)
TO authenticated;


-- ============================================================
-- 19. INTERNAL STAFF VERIFICATION OPERATION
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
AS $$
DECLARE
  v_target public.organization_members%ROWTYPE;
  v_actor_member_id uuid;
  v_verification_id uuid;
BEGIN

  IF p_status NOT IN (
    'unreviewed',
    'pending',
    'approved',
    'rejected'
  ) THEN
    RAISE EXCEPTION
      'Invalid internal verification status';
  END IF;


  SELECT *
  INTO v_target
  FROM public.organization_members
  WHERE id = p_membership_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Membership not found';
  END IF;


  IF NOT public.has_org_role(
    v_target.organization_id,
    ARRAY['owner', 'admin']
  ) THEN
    RAISE EXCEPTION
      'Only organization owners and admins may verify staff';
  END IF;


  SELECT id
  INTO v_actor_member_id
  FROM public.organization_members
  WHERE
    organization_id = v_target.organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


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
    NULLIF(trim(COALESCE(p_review_notes, '')), ''),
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
    reviewed_by_member_id = EXCLUDED.reviewed_by_member_id,
    review_notes = EXCLUDED.review_notes,
    reviewed_at = EXCLUDED.reviewed_at,
    updated_at = now()
  RETURNING id
  INTO v_verification_id;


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
$$;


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
-- 20. CREATE ORGANISATION VERIFICATION REQUEST
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_create_verification_request(
  p_organization_id uuid,
  p_submission jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_member_id uuid;
  v_request_id uuid;
BEGIN

  IF NOT public.has_org_role(
    p_organization_id,
    ARRAY['owner', 'admin']
  ) THEN
    RAISE EXCEPTION
      'Only organization owners and admins may create verification requests';
  END IF;


  SELECT id
  INTO v_actor_member_id
  FROM public.organization_members
  WHERE
    organization_id = p_organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


  INSERT INTO public.organization_verification_requests (
    organization_id,
    status,
    submission,
    submitted_by_member_id
  )
  VALUES (
    p_organization_id,
    'draft',
    COALESCE(
      p_submission,
      '{}'::jsonb
    ),
    v_actor_member_id
  )
  RETURNING id
  INTO v_request_id;


  PERFORM public.enterprise_e3_write_audit(
    p_organization_id,
    'verification_request_created',
    v_actor_member_id,
    jsonb_build_object(
      'verification_request_id',
      v_request_id
    )
  );


  RETURN v_request_id;

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_create_verification_request(
  uuid,
  jsonb
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_create_verification_request(
  uuid,
  jsonb
)
TO authenticated;


-- ============================================================
-- 21. UPDATE VERIFICATION REQUEST
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_update_verification_request(
  p_request_id uuid,
  p_submission jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request public.organization_verification_requests%ROWTYPE;
BEGIN

  SELECT *
  INTO v_request
  FROM public.organization_verification_requests
  WHERE id = p_request_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Verification request not found';
  END IF;


  IF NOT public.has_org_role(
    v_request.organization_id,
    ARRAY['owner', 'admin']
  ) THEN
    RAISE EXCEPTION
      'You are not allowed to update this verification request';
  END IF;


  IF v_request.status NOT IN (
    'draft',
    'needs_information',
    'rejected'
  ) THEN
    RAISE EXCEPTION
      'This verification request cannot currently be edited';
  END IF;


  UPDATE public.organization_verification_requests
  SET
    submission = COALESCE(
      p_submission,
      '{}'::jsonb
    )
  WHERE id = p_request_id;


  PERFORM public.enterprise_e3_write_audit(
    v_request.organization_id,
    'verification_request_updated',
    NULL,
    jsonb_build_object(
      'verification_request_id',
      p_request_id
    )
  );

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_update_verification_request(
  uuid,
  jsonb
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_update_verification_request(
  uuid,
  jsonb
)
TO authenticated;


-- ============================================================
-- 22. SUBMIT VERIFICATION REQUEST
--
-- IMPORTANT:
--
-- This does NOT directly change organizations.verification_status.
--
-- That protected field remains ZebraLink-controlled.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_submit_verification_request(
  p_request_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request public.organization_verification_requests%ROWTYPE;
  v_actor_member_id uuid;
BEGIN

  SELECT *
  INTO v_request
  FROM public.organization_verification_requests
  WHERE id = p_request_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Verification request not found';
  END IF;


  IF NOT public.has_org_role(
    v_request.organization_id,
    ARRAY['owner', 'admin']
  ) THEN
    RAISE EXCEPTION
      'You are not allowed to submit this verification request';
  END IF;


  IF v_request.status NOT IN (
    'draft',
    'needs_information',
    'rejected'
  ) THEN
    RAISE EXCEPTION
      'Verification request cannot be submitted from its current status';
  END IF;


  SELECT id
  INTO v_actor_member_id
  FROM public.organization_members
  WHERE
    organization_id = v_request.organization_id
    AND user_id = auth.uid()
    AND status = 'active'
  LIMIT 1;


  UPDATE public.organization_verification_requests
  SET
    status = 'submitted',
    submitted_by_member_id = v_actor_member_id,
    submitted_at = now()
  WHERE id = p_request_id;


  PERFORM public.enterprise_e3_write_audit(
    v_request.organization_id,
    'verification_request_submitted',
    v_actor_member_id,
    jsonb_build_object(
      'verification_request_id',
      p_request_id
    )
  );

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_submit_verification_request(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_submit_verification_request(uuid)
TO authenticated;


-- ============================================================
-- 23. ZEBRALINK PLATFORM VERIFICATION REVIEW
--
-- SERVICE ROLE ONLY.
--
-- This is the ONLY E3 operation that may approve/reject official
-- organisation verification.
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_platform_review_verification(
  p_request_id uuid,
  p_status text,
  p_review_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request public.organization_verification_requests%ROWTYPE;
BEGIN

  IF auth.role() <> 'service_role' THEN
    RAISE EXCEPTION
      'Organization verification is controlled by ZebraLink';
  END IF;


  IF p_status NOT IN (
    'under_review',
    'needs_information',
    'approved',
    'rejected'
  ) THEN
    RAISE EXCEPTION
      'Invalid platform verification decision';
  END IF;


  SELECT *
  INTO v_request
  FROM public.organization_verification_requests
  WHERE id = p_request_id;


  IF NOT FOUND THEN
    RAISE EXCEPTION
      'Verification request not found';
  END IF;


  UPDATE public.organization_verification_requests
  SET
    status = p_status,
    platform_review_notes =
      NULLIF(
        trim(
          COALESCE(
            p_review_notes,
            ''
          )
        ),
        ''
      ),
    reviewed_at = now()
  WHERE id = p_request_id;


  IF p_status = 'approved' THEN

    UPDATE public.organizations
    SET verification_status = 'verified'
    WHERE id = v_request.organization_id;

  ELSIF p_status = 'rejected' THEN

    UPDATE public.organizations
    SET verification_status = 'rejected'
    WHERE id = v_request.organization_id;

  ELSE

    UPDATE public.organizations
    SET verification_status = 'pending'
    WHERE id = v_request.organization_id;

  END IF;


  INSERT INTO public.organization_audit_logs (
    organization_id,
    actor_user_id,
    target_member_id,
    action,
    metadata
  )
  VALUES (
    v_request.organization_id,
    auth.uid(),
    NULL,
    'platform_verification_reviewed',
    jsonb_build_object(
      'verification_request_id',
      p_request_id,
      'status',
      p_status
    )
  );

END;
$$;


REVOKE ALL
ON FUNCTION public.enterprise_platform_review_verification(
  uuid,
  text,
  text
)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_platform_review_verification(
  uuid,
  text,
  text
)
TO service_role;


-- ============================================================
-- 24. ENABLE RLS
-- ============================================================

ALTER TABLE public.organization_member_profiles
ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.enterprise_leads
ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.enterprise_lead_activity
ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.organization_member_verifications
ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.organization_verification_requests
ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- 25. PROFILE LINK RLS
-- ============================================================

CREATE POLICY "Enterprise management can view profile links"
ON public.organization_member_profiles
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


CREATE POLICY "Members can view own profile links"
ON public.organization_member_profiles
FOR SELECT
TO authenticated
USING (
  membership_id = public.enterprise_current_membership_id(
    organization_id
  )
);


-- No direct authenticated INSERT/UPDATE/DELETE.
-- Linking is controlled through enterprise_link_member_profile().


-- ============================================================
-- 26. ENTERPRISE LEAD RLS
-- ============================================================

CREATE POLICY "Enterprise members can view permitted leads"
ON public.enterprise_leads
FOR SELECT
TO authenticated
USING (
  public.enterprise_can_view_lead(id)
);


-- No direct authenticated INSERT/UPDATE/DELETE.
--
-- Mutations use controlled Enterprise functions.


-- ============================================================
-- 27. LEAD ACTIVITY RLS
-- ============================================================

CREATE POLICY "Enterprise members can view permitted lead activity"
ON public.enterprise_lead_activity
FOR SELECT
TO authenticated
USING (
  public.enterprise_can_view_lead(lead_id)
);


-- Activity timeline is append-only through controlled functions.


-- ============================================================
-- 28. INTERNAL STAFF VERIFICATION RLS
-- ============================================================

CREATE POLICY "Enterprise management can view staff verification"
ON public.organization_member_verifications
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


CREATE POLICY "Members can view own staff verification"
ON public.organization_member_verifications
FOR SELECT
TO authenticated
USING (
  membership_id = public.enterprise_current_membership_id(
    organization_id
  )
);


-- Mutations remain controlled by
-- enterprise_set_member_verification().


-- ============================================================
-- 29. ORGANISATION VERIFICATION REQUEST RLS
-- ============================================================

CREATE POLICY "Owners and admins can view organization verification requests"
ON public.organization_verification_requests
FOR SELECT
TO authenticated
USING (
  public.has_org_role(
    organization_id,
    ARRAY[
      'owner',
      'admin'
    ]
  )
);


-- No direct authenticated INSERT/UPDATE/DELETE.
-- Owner/Admin use controlled Enterprise functions.


-- ============================================================
-- 30. TABLE PRIVILEGE HARDENING
--
-- Authenticated clients may read only through RLS.
-- Mutations happen through controlled functions.
-- ============================================================

REVOKE ALL
ON public.organization_member_profiles
FROM anon;


REVOKE ALL
ON public.enterprise_leads
FROM anon;


REVOKE ALL
ON public.enterprise_lead_activity
FROM anon;


REVOKE ALL
ON public.organization_member_verifications
FROM anon;


REVOKE ALL
ON public.organization_verification_requests
FROM anon;


GRANT SELECT
ON public.organization_member_profiles
TO authenticated;


GRANT SELECT
ON public.enterprise_leads
TO authenticated;


GRANT SELECT
ON public.enterprise_lead_activity
TO authenticated;


GRANT SELECT
ON public.organization_member_verifications
TO authenticated;


GRANT SELECT
ON public.organization_verification_requests
TO authenticated;


-- ============================================================
-- 31. SECURITY SUMMARY
--
-- Owner:
--   - organisation-wide Enterprise operations
--   - staff verification
--   - verification submission
--
-- Admin:
--   - delegated organisation-wide operations
--   - staff management
--   - lead management
--   - internal staff verification
--   - official verification submission
--
-- Manager:
--   - team-scoped lead visibility and management
--   - no organisation-wide verification authority
--
-- Member:
--   - own/captured/assigned leads
--
-- Viewer:
--   - read-only own/assigned/captured leads
--
-- ZebraLink:
--   - final organisation verification
--   - protected organisation verification_status
--
-- Existing public.leads remains untouched.
-- ============================================================


-- ============================================================
-- END E3 ENTERPRISE LEADS & VERIFICATION
-- ============================================================