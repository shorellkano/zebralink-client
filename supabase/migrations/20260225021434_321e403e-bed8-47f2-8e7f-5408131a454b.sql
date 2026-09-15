
-- =============================================
-- STEP 1: Create profile-photos storage bucket
-- =============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-photos', 'profile-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: Anyone can view profile photos
CREATE POLICY "Public read access for profile photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-photos');

-- Storage RLS: Authenticated users can upload their own photos
CREATE POLICY "Users can upload their own profile photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'profile-photos'
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Storage RLS: Users can update their own photos
CREATE POLICY "Users can update their own profile photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'profile-photos'
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Storage RLS: Users can delete their own photos
CREATE POLICY "Users can delete their own profile photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'profile-photos'
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- =============================================
-- STEP 2: Fix RLS policies (RESTRICTIVE → PERMISSIVE)
-- =============================================

-- Fix profiles: Drop restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Public profiles can be viewed by anyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Profiles: Public read (PERMISSIVE)
CREATE POLICY "Public profiles viewable by anyone"
ON public.profiles FOR SELECT
USING (true);

-- Profiles: Owner insert (PERMISSIVE)
CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Profiles: Owner update (PERMISSIVE)
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id);

-- Fix phone_numbers: Drop restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Public phone numbers viewable by anyone" ON public.phone_numbers;
DROP POLICY IF EXISTS "Users can manage their own phone numbers" ON public.phone_numbers;

-- Phone numbers: Public read for public numbers (PERMISSIVE)
CREATE POLICY "Public phone numbers readable"
ON public.phone_numbers FOR SELECT
USING (is_public = true);

-- Phone numbers: Owner can read all their numbers (PERMISSIVE)
CREATE POLICY "Owners can read own phone numbers"
ON public.phone_numbers FOR SELECT
USING (profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Phone numbers: Owner can insert (PERMISSIVE)
CREATE POLICY "Owners can insert phone numbers"
ON public.phone_numbers FOR INSERT
WITH CHECK (profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Phone numbers: Owner can update (PERMISSIVE)
CREATE POLICY "Owners can update phone numbers"
ON public.phone_numbers FOR UPDATE
USING (profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Phone numbers: Owner can delete (PERMISSIVE)
CREATE POLICY "Owners can delete phone numbers"
ON public.phone_numbers FOR DELETE
USING (profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Fix leads: Drop restrictive and recreate as permissive
DROP POLICY IF EXISTS "Anyone can insert leads" ON public.leads;
DROP POLICY IF EXISTS "Profile owners can view their leads" ON public.leads;

-- Leads: Anyone can insert (PERMISSIVE)
CREATE POLICY "Anyone can insert leads"
ON public.leads FOR INSERT
WITH CHECK (true);

-- Leads: Owner can view (PERMISSIVE)
CREATE POLICY "Profile owners can view leads"
ON public.leads FOR SELECT
USING (profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));
