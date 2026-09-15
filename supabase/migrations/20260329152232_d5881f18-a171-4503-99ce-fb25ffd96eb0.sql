
-- 1. Replace get_public_profile to filter private fields server-side
CREATE OR REPLACE FUNCTION public.get_public_profile(p_username text)
 RETURNS TABLE(id uuid, username text, name text, title text, company text, bio text, email text, website text, youtube_video_url text, instagram text, twitter text, linkedin text, facebook text, snapchat text, tiktok text, youtube text, profile_photo_url text, event_mode_enabled boolean, event_name text, name_public boolean, title_public boolean, company_public boolean, bio_public boolean, email_public boolean, website_public boolean, youtube_video_url_public boolean, instagram_public boolean, twitter_public boolean, linkedin_public boolean, facebook_public boolean, snapchat_public boolean, tiktok_public boolean, youtube_public boolean, profile_photo_public boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.username,
    CASE WHEN p.name_public THEN p.name ELSE NULL END,
    CASE WHEN p.title_public THEN p.title ELSE NULL END,
    CASE WHEN p.company_public THEN p.company ELSE NULL END,
    CASE WHEN p.bio_public THEN p.bio ELSE NULL END,
    CASE WHEN p.email_public THEN p.email ELSE NULL END,
    CASE WHEN p.website_public THEN p.website ELSE NULL END,
    CASE WHEN p.youtube_video_url_public THEN p.youtube_video_url ELSE NULL END,
    CASE WHEN p.instagram_public THEN p.instagram ELSE NULL END,
    CASE WHEN p.twitter_public THEN p.twitter ELSE NULL END,
    CASE WHEN p.linkedin_public THEN p.linkedin ELSE NULL END,
    CASE WHEN p.facebook_public THEN p.facebook ELSE NULL END,
    CASE WHEN p.snapchat_public THEN p.snapchat ELSE NULL END,
    CASE WHEN p.tiktok_public THEN p.tiktok ELSE NULL END,
    CASE WHEN p.youtube_public THEN p.youtube ELSE NULL END,
    CASE WHEN p.profile_photo_public THEN p.profile_photo_url ELSE NULL END,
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
$function$;

-- 2. Drop the overly permissive public SELECT policy
DROP POLICY IF EXISTS "Public profiles viewable by anyone" ON public.profiles;

-- 3. Add owner-only SELECT policy (authenticated users can read their own profile)
CREATE POLICY "Owners can read own profile" ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
