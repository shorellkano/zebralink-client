-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  username TEXT UNIQUE NOT NULL,
  name TEXT,
  title TEXT,
  company TEXT,
  bio TEXT,
  email TEXT,
  website TEXT,
  youtube_video_url TEXT,
  instagram TEXT,
  twitter TEXT,
  linkedin TEXT,
  facebook TEXT,
  snapchat TEXT,
  tiktok TEXT,
  youtube TEXT,
  profile_photo_url TEXT,
  event_mode_enabled BOOLEAN DEFAULT false,
  event_name TEXT,
  -- Privacy settings (true = public, false = private)
  name_public BOOLEAN DEFAULT true,
  title_public BOOLEAN DEFAULT true,
  company_public BOOLEAN DEFAULT true,
  bio_public BOOLEAN DEFAULT true,
  email_public BOOLEAN DEFAULT true,
  website_public BOOLEAN DEFAULT true,
  youtube_video_url_public BOOLEAN DEFAULT true,
  instagram_public BOOLEAN DEFAULT true,
  twitter_public BOOLEAN DEFAULT true,
  linkedin_public BOOLEAN DEFAULT true,
  facebook_public BOOLEAN DEFAULT true,
  snapchat_public BOOLEAN DEFAULT true,
  tiktok_public BOOLEAN DEFAULT true,
  youtube_public BOOLEAN DEFAULT true,
  profile_photo_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create phone numbers table
CREATE TABLE public.phone_numbers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  country_code TEXT NOT NULL DEFAULT '+234',
  number TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT 'Mobile',
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create leads table
CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  event_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.phone_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public profiles can be viewed by anyone"
ON public.profiles FOR SELECT
USING (true);

-- Phone numbers policies
CREATE POLICY "Users can manage their own phone numbers"
ON public.phone_numbers FOR ALL
USING (profile_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Public phone numbers viewable by anyone"
ON public.phone_numbers FOR SELECT
USING (is_public = true);

-- Leads policies
CREATE POLICY "Profile owners can view their leads"
ON public.leads FOR SELECT
USING (profile_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Anyone can insert leads"
ON public.leads FOR INSERT
WITH CHECK (true);

-- Function to get public profile by username
CREATE OR REPLACE FUNCTION public.get_public_profile(p_username TEXT)
RETURNS TABLE (
  id UUID,
  username TEXT,
  name TEXT,
  title TEXT,
  company TEXT,
  bio TEXT,
  email TEXT,
  website TEXT,
  youtube_video_url TEXT,
  instagram TEXT,
  twitter TEXT,
  linkedin TEXT,
  facebook TEXT,
  snapchat TEXT,
  tiktok TEXT,
  youtube TEXT,
  profile_photo_url TEXT,
  event_mode_enabled BOOLEAN,
  event_name TEXT,
  name_public BOOLEAN,
  title_public BOOLEAN,
  company_public BOOLEAN,
  bio_public BOOLEAN,
  email_public BOOLEAN,
  website_public BOOLEAN,
  youtube_video_url_public BOOLEAN,
  instagram_public BOOLEAN,
  twitter_public BOOLEAN,
  linkedin_public BOOLEAN,
  facebook_public BOOLEAN,
  snapchat_public BOOLEAN,
  tiktok_public BOOLEAN,
  youtube_public BOOLEAN,
  profile_photo_public BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.username,
    p.name,
    p.title,
    p.company,
    p.bio,
    p.email,
    p.website,
    p.youtube_video_url,
    p.instagram,
    p.twitter,
    p.linkedin,
    p.facebook,
    p.snapchat,
    p.tiktok,
    p.youtube,
    p.profile_photo_url,
    p.event_mode_enabled,
    p.event_name,
    p.name_public,
    p.title_public,
    p.company_public,
    p.bio_public,
    p.email_public,
    p.website_public,
    p.youtube_video_url_public,
    p.instagram_public,
    p.twitter_public,
    p.linkedin_public,
    p.facebook_public,
    p.snapchat_public,
    p.tiktok_public,
    p.youtube_public,
    p.profile_photo_public
  FROM public.profiles p
  WHERE p.username = p_username;
END;
$$;

-- Function to get public phone numbers
CREATE OR REPLACE FUNCTION public.get_public_phones(p_profile_id UUID)
RETURNS TABLE (
  country_code TEXT,
  number TEXT,
  label TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT pn.country_code, pn.number, pn.label
  FROM public.phone_numbers pn
  WHERE pn.profile_id = p_profile_id AND pn.is_public = true;
END;
$$;

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();