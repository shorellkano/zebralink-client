-- ============================================================
-- ZebraLink card-limit hardening
-- Free accounts: maximum 3 digital cards
-- NFC-enabled accounts: maximum 10 digital cards
-- ============================================================

CREATE OR REPLACE FUNCTION public.enforce_profile_card_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  existing_count integer;
  has_nfc_access boolean;
  card_limit integer;
BEGIN
  -- Trusted server/service-role operations may bypass customer limits.
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  -- Users may create cards only for their own account.
  IF NEW.user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'You may only create cards for your own account';
  END IF;

  -- NFC entitlement must never be self-granted during normal card creation.
  IF COALESCE(NEW.nfc_purchased, false) = true THEN
    RAISE EXCEPTION 'NFC entitlement cannot be granted during card creation';
  END IF;

  -- NFC entitlement is account-level: if any existing profile for this
  -- account has nfc_purchased = true, the account receives the NFC limit.
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = NEW.user_id
      AND nfc_purchased = true
  )
  INTO has_nfc_access;

  card_limit := CASE
    WHEN has_nfc_access THEN 10
    ELSE 3
  END;

  SELECT COUNT(*)
  INTO existing_count
  FROM public.profiles
  WHERE user_id = NEW.user_id;

  IF existing_count >= card_limit THEN
    IF has_nfc_access THEN
      RAISE EXCEPTION
        'NFC accounts may create a maximum of 10 digital cards';
    ELSE
      RAISE EXCEPTION
        'Free accounts may create a maximum of 3 digital cards';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Keep direct execution locked down. The function is intended to run only
-- through its existing BEFORE INSERT trigger on public.profiles.
REVOKE ALL
ON FUNCTION public.enforce_profile_card_limit()
FROM PUBLIC;
