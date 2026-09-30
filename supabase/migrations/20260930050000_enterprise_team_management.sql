-- ============================================================
-- E5.1 - ENTERPRISE TEAM MANAGEMENT
--
-- Adds controlled Team CRUD for ZebraLink Business/Enterprise.
--
-- Existing tables and completed Enterprise migrations remain
-- untouched.
--
-- Authority:
--   Owner - create, update and delete teams
--   Admin - create, update and delete teams
--
-- Safety:
--   - authenticated users only
--   - active Owner/Admin membership required
--   - teams cannot cross organisations
--   - team names cannot be blank
--   - invalid team types/statuses rejected
--   - parent team must belong to same organisation
--   - team cannot parent itself
--   - circular hierarchy prevented
--   - delete blocked while child teams exist
--   - delete blocked while members are assigned
-- ============================================================

-- ============================================================
-- 1. CREATE TEAM
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_create_team(
  p_organization_id uuid,
  p_name text,
  p_code text DEFAULT NULL,
  p_team_type text DEFAULT 'team',
  p_parent_team_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team_id uuid;
  v_name text;
  v_code text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT public.has_org_role(
    p_organization_id,
    ARRAY['owner', 'admin']
  ) THEN
    RAISE EXCEPTION 'Insufficient organisation permissions';
  END IF;

  v_name := trim(COALESCE(p_name, ''));

  IF v_name = '' THEN
    RAISE EXCEPTION 'Team name is required';
  END IF;

  v_code := NULLIF(trim(COALESCE(p_code, '')), '');

  IF p_team_type NOT IN (
    'region',
    'state',
    'branch',
    'department',
    'team',
    'unit',
    'custom'
  ) THEN
    RAISE EXCEPTION 'Invalid team type';
  END IF;

  IF p_parent_team_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.organization_teams parent_team
      WHERE parent_team.id = p_parent_team_id
        AND parent_team.organization_id = p_organization_id
    ) THEN
      RAISE EXCEPTION 'Parent team does not belong to this organisation';
    END IF;
  END IF;

  INSERT INTO public.organization_teams (
    organization_id,
    parent_team_id,
    name,
    code,
    team_type,
    status,
    created_by
  )
  VALUES (
    p_organization_id,
    p_parent_team_id,
    v_name,
    v_code,
    p_team_type,
    'active',
    auth.uid()
  )
  RETURNING id INTO v_team_id;

  RETURN v_team_id;
END;
$$;


-- ============================================================
-- 2. UPDATE TEAM
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_update_team(
  p_team_id uuid,
  p_name text,
  p_code text DEFAULT NULL,
  p_team_type text DEFAULT 'team',
  p_parent_team_id uuid DEFAULT NULL,
  p_status text DEFAULT 'active'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team public.organization_teams%ROWTYPE;
  v_name text;
  v_code text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT *
  INTO v_team
  FROM public.organization_teams
  WHERE id = p_team_id
  FOR UPDATE;

  IF v_team.id IS NULL THEN
    RAISE EXCEPTION 'Team not found';
  END IF;

  IF NOT public.has_org_role(
    v_team.organization_id,
    ARRAY['owner', 'admin']
  ) THEN
    RAISE EXCEPTION 'Insufficient organisation permissions';
  END IF;

  v_name := trim(COALESCE(p_name, ''));

  IF v_name = '' THEN
    RAISE EXCEPTION 'Team name is required';
  END IF;

  v_code := NULLIF(trim(COALESCE(p_code, '')), '');

  IF p_team_type NOT IN (
    'region',
    'state',
    'branch',
    'department',
    'team',
    'unit',
    'custom'
  ) THEN
    RAISE EXCEPTION 'Invalid team type';
  END IF;

  IF p_status NOT IN (
    'active',
    'inactive',
    'archived'
  ) THEN
    RAISE EXCEPTION 'Invalid team status';
  END IF;

  IF p_parent_team_id = p_team_id THEN
    RAISE EXCEPTION 'A team cannot be its own parent';
  END IF;

  IF p_parent_team_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.organization_teams parent_team
      WHERE parent_team.id = p_parent_team_id
        AND parent_team.organization_id = v_team.organization_id
    ) THEN
      RAISE EXCEPTION 'Parent team does not belong to this organisation';
    END IF;

    -- Prevent circular hierarchy.
    IF EXISTS (
      WITH RECURSIVE descendants AS (
        SELECT child.id
        FROM public.organization_teams child
        WHERE child.parent_team_id = p_team_id

        UNION ALL

        SELECT child.id
        FROM public.organization_teams child
        INNER JOIN descendants d
          ON child.parent_team_id = d.id
      )
      SELECT 1
      FROM descendants
      WHERE id = p_parent_team_id
    ) THEN
      RAISE EXCEPTION 'Circular team hierarchy is not allowed';
    END IF;
  END IF;

  UPDATE public.organization_teams
  SET
    name = v_name,
    code = v_code,
    team_type = p_team_type,
    parent_team_id = p_parent_team_id,
    status = p_status,
    updated_at = now()
  WHERE id = p_team_id;

  RETURN p_team_id;
END;
$$;


-- ============================================================
-- 3. DELETE TEAM
-- ============================================================

CREATE OR REPLACE FUNCTION public.enterprise_delete_team(
  p_team_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team public.organization_teams%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT *
  INTO v_team
  FROM public.organization_teams
  WHERE id = p_team_id
  FOR UPDATE;

  IF v_team.id IS NULL THEN
    RAISE EXCEPTION 'Team not found';
  END IF;

  IF NOT public.has_org_role(
    v_team.organization_id,
    ARRAY['owner', 'admin']
  ) THEN
    RAISE EXCEPTION 'Insufficient organisation permissions';
  END IF;

  -- Do not silently detach child teams.
  IF EXISTS (
    SELECT 1
    FROM public.organization_teams child_team
    WHERE child_team.parent_team_id = p_team_id
  ) THEN
    RAISE EXCEPTION
      'Move or delete child teams before deleting this team';
  END IF;

  -- Do not silently detach organisation members.
  IF EXISTS (
    SELECT 1
    FROM public.organization_members member_record
    WHERE member_record.team_id = p_team_id
      AND member_record.status <> 'removed'
  ) THEN
    RAISE EXCEPTION
      'Move or remove assigned members before deleting this team';
  END IF;

  DELETE FROM public.organization_teams
  WHERE id = p_team_id;

  RETURN p_team_id;
END;
$$;


-- ============================================================
-- 4. FUNCTION PERMISSIONS
-- ============================================================

REVOKE ALL
ON FUNCTION public.enterprise_create_team(
  uuid,
  text,
  text,
  text,
  uuid
)
FROM PUBLIC;

REVOKE ALL
ON FUNCTION public.enterprise_update_team(
  uuid,
  text,
  text,
  text,
  uuid,
  text
)
FROM PUBLIC;

REVOKE ALL
ON FUNCTION public.enterprise_delete_team(uuid)
FROM PUBLIC;


GRANT EXECUTE
ON FUNCTION public.enterprise_create_team(
  uuid,
  text,
  text,
  text,
  uuid
)
TO authenticated;

GRANT EXECUTE
ON FUNCTION public.enterprise_update_team(
  uuid,
  text,
  text,
  text,
  uuid,
  text
)
TO authenticated;

GRANT EXECUTE
ON FUNCTION public.enterprise_delete_team(uuid)
TO authenticated;


-- ============================================================
-- END E5.1 - ENTERPRISE TEAM MANAGEMENT
-- ============================================================