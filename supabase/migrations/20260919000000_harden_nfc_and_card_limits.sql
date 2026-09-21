-- ============================================================
-- ZebraLink security hardening
-- 1. Protect NFC entitlement from self-service modification
-- 2. Enforce free-account card limit in the database
-- ============================================================


-- ------------------------------------------------------------
-- 1. Prevent normal users from modifying nfc_purchased
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.protect_nfc_entitlement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Service-role/server operations are allowed.
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  -- Ordinary authenticated users may not alter NFC entitlement.
  IF NEW.nfc_purchased IS DISTINCT FROM OLD.nfc_purchased THEN
    RAISE EXCEPTION
      'NFC entitlement cannot be changed by the user';
  END IF;

  RETURN NEW;
END;
$$;


DROP TRIGGER IF EXISTS protect_nfc_entitlement_trigger
ON public.profiles;

CREATE TRIGGER protect_nfc_entitlement_trigger
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_nfc_entitlement();


-- ------------------------------------------------------------
-- 2. Enforce maximum 3 free cards at database level
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.enforce_profile_card_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  existing_count integer;
  has_nfc_access boolean;
BEGIN
  -- Server/service-role operations are trusted.
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  -- Only authenticated users may create their own cards.
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION
      'Authentication required';
  END IF;

  IF NEW.user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION
      'You may only create cards for your own account';
  END IF;

  -- Serialize profile creation for this user so simultaneous
  -- requests cannot bypass the three-card limit.
  PERFORM pg_advisory_xact_lock(
    hashtextextended(NEW.user_id::text, 0)
  );

  -- Normal users can never create a profile carrying
  -- NFC entitlement themselves.
  IF COALESCE(NEW.nfc_purchased, false) = true THEN
    RAISE EXCEPTION
      'NFC entitlement cannot be granted during card creation';
  END IF;

  -- Check whether this account already has NFC entitlement.
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = NEW.user_id
      AND nfc_purchased = true
  )
  INTO has_nfc_access;

  -- NFC-enabled accounts are not subject to the free limit.
  IF has_nfc_access THEN
    RETURN NEW;
  END IF;

  -- Free accounts are limited to three cards.
  SELECT COUNT(*)
  INTO existing_count
  FROM public.profiles
  WHERE user_id = NEW.user_id;

  IF existing_count >= 3 THEN
    RAISE EXCEPTION
      'Free accounts may create a maximum of 3 digital cards';
  END IF;

  RETURN NEW;
END;
$$;


DROP TRIGGER IF EXISTS enforce_profile_card_limit_trigger
ON public.profiles;

CREATE TRIGGER enforce_profile_card_limit_trigger
BEFORE INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.enforce_profile_card_limit();


-- ------------------------------------------------------------
-- 3. Restrict direct execution of trigger functions
-- ------------------------------------------------------------

REVOKE ALL
ON FUNCTION public.protect_nfc_entitlement()
FROM PUBLIC;

REVOKE ALL
ON FUNCTION public.enforce_profile_card_limit()
FROM PUBLIC;