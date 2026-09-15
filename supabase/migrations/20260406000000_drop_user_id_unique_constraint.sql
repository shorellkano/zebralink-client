ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_id_key;
DROP INDEX IF EXISTS public.profiles_user_id_key;
