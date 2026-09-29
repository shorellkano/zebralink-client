
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import {
  LogOut,
  Save,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  MapPin,
  Users,
  ExternalLink,
  Sparkles,
  HelpCircle,
  Check,
  Layers,
  QrCode,
  Share2,
  ArrowLeft,
  Building2,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { PhoneInput } from '@/components/PhoneInput';
import { SocialInput } from '@/components/SocialInput';
import { ProfilePhotoUpload } from '@/components/ProfilePhotoUpload';
import { CompanyLogoUpload } from '@/components/CompanyLogoUpload';
import { LeadsTable } from '@/components/LeadsTable';
import { NfcOrderModal } from '@/components/NfcOrderModal';
import { normalizeLinkedinHandle, normalizeOptionalUrl, validateProfile, validatePhones } from '@/lib/validations';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

interface Profile {
  id: string;
  username: string;
  profile_label: string | null;
  brand_primary: string | null;
  brand_accent: string | null;
  is_primary: boolean | null;
  name: string | null;
  title: string | null;
  company: string | null;
  bio: string | null;
  email: string | null;
  website: string | null;
  youtube_video_url: string | null;
  instagram: string | null;
  twitter: string | null;
  linkedin: string | null;
  facebook: string | null;
  snapchat: string | null;
  tiktok: string | null;
  youtube: string | null;
  telegram: string | null;
  threads: string | null;
  profile_photo_url: string | null;
  company_logo_url: string | null;
  is_active: boolean;
  lead_capture_enabled: boolean;
  event_mode_enabled: boolean;
  event_name: string | null;
  name_public: boolean;
  title_public: boolean;
  company_public: boolean;
  bio_public: boolean;
  email_public: boolean;
  website_public: boolean;
  youtube_video_url_public: boolean;
  instagram_public: boolean;
  twitter_public: boolean;
  linkedin_public: boolean;
  facebook_public: boolean;
  snapchat_public: boolean;
  tiktok_public: boolean;
  youtube_public: boolean;
  telegram_public: boolean;
  threads_public: boolean;
  profile_photo_public: boolean;
  created_at: string | null;
}

interface PhoneNumber {
  id?: string;
  country_code: string;
  number: string;
  label: string;
  is_public: boolean;
}

const defaultProfile: Partial<Profile> = {
  name_public: true,
  title_public: true,
  company_public: true,
  bio_public: true,
  email_public: true,
  website_public: true,
  youtube_video_url_public: true,
  instagram_public: true,
  twitter_public: true,
  linkedin_public: true,
  facebook_public: true,
  snapchat_public: true,
  tiktok_public: true,
  youtube_public: true,
  telegram_public: true,
  threads_public: true,
  profile_photo_public: true,
  event_mode_enabled: false,
  is_active: true,
  lead_capture_enabled: true,
};

export default function Dashboard() {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editProfileId = searchParams.get('profileId');
  const isNewCard = searchParams.get('newCard') === 'true';
  const initialTab = searchParams.get('tab');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'card' | 'profile' | 'leads' | 'admin'>(
    initialTab === 'profile' ? 'profile' : initialTab === 'leads' ? 'leads' : 'card'
  );
  const isAdmin = !!import.meta.env.VITE_ADMIN_EMAIL && user?.email === import.meta.env.VITE_ADMIN_EMAIL;
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [profileFetchError, setProfileFetchError] = useState<string | null>(null);
  const [showNfcOrder, setShowNfcOrder] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user && !profileLoaded) {
      fetchProfile();
    }
  }, [user, profileLoaded]);

  const fetchProfile = async () => {
    try {
      if (!user) return;

      const makeDraftProfile = (): Profile => {
        const baseUsername = (
          user.user_metadata?.username ||
          user.email?.split('@')[0] ||
          'user'
        )
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '') || 'user';

        return {
          ...defaultProfile,
          id: '',
          username: `${baseUsername}-${Date.now().toString(36)}`,
          profile_label: null,
          brand_primary: '#F5C518',
          brand_accent: '#0A0F2C',
          is_primary: false,
          name: null,
          title: null,
          company: null,
          bio: null,
          email: user.email ?? '',
          website: null,
          youtube_video_url: null,
          instagram: null,
          twitter: null,
          linkedin: null,
          facebook: null,
          snapchat: null,
          tiktok: null,
          youtube: null,
          telegram: null,
          threads: null,
          profile_photo_url: null,
          company_logo_url: null,
          is_active: true,
          lead_capture_enabled: true,
          event_mode_enabled: false,
          event_name: null,
          name_public: true,
          title_public: true,
          company_public: true,
          bio_public: true,
          email_public: true,
          website_public: true,
          youtube_video_url_public: true,
          instagram_public: true,
          twitter_public: true,
          linkedin_public: true,
          facebook_public: true,
          snapchat_public: true,
          tiktok_public: true,
          youtube_public: true,
          telegram_public: true,
          threads_public: true,
          profile_photo_public: true,
          created_at: null,
        } as Profile;
      };

      // New-card mode is local only. No row is created until Save Profile.
      if (isNewCard) {
        setProfile(makeDraftProfile());
        setPhoneNumbers([]);
        setProfileLoaded(true);
        setActiveTab('profile');
        return;
      }

      let query = supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id);

      if (editProfileId) {
        query = query.eq('id', editProfileId);
      }

      const { data: rawRows, error } = await query;

      if (error) {
        const msg = `SELECT failed: ${error.message} (code: ${error.code})`;
        console.error('Error fetching profile:', error);
        setProfileFetchError(msg);
        return;
      }

      let rows = (rawRows ?? []) as Profile[];
      rows = rows.sort((a, b) => {
        if (a.is_primary && !b.is_primary) return -1;
        if (!a.is_primary && b.is_primary) return 1;

        const aDate = a.created_at
          ? new Date(a.created_at).getTime()
          : 0;
        const bDate = b.created_at
          ? new Date(b.created_at).getTime()
          : 0;

        return aDate - bDate;
      });

      if (rows.length > 0) {
        setProfile(rows[0]);
        setProfileLoaded(true);
        return;
      }

      if (editProfileId) {
        navigate('/dashboard');
        return;
      }

      // First-time user: prepare a local draft rather than creating a blank row.
      setProfile(makeDraftProfile());
      setPhoneNumbers([]);
      setProfileLoaded(true);
      setActiveTab('profile');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const msg = `Unexpected: ${message}`;

      console.error('Unexpected error in fetchProfile:', err);
      setProfileFetchError(msg);
    }
  };

  const fetchPhoneNumbers = async () => {
    if (!profile?.id) return;
    
    const { data, error } = await supabase
      .from('phone_numbers')
      .select('*')
      .eq('profile_id', profile.id);

    if (error) {
      console.error('Error fetching phone numbers:', error);
      return;
    }

    setPhoneNumbers(data || []);
  };

  useEffect(() => {
    if (profile?.id) {
      fetchPhoneNumbers();
    }
  }, [profile?.id]);

 function updateProfile<K extends keyof Profile>(
  field: K,
  value: Profile[K]
) {
  if (profile) {
    setProfile({ ...profile, [field]: value });
  }
}

  const addPhoneNumber = () => {
    setPhoneNumbers([
      ...phoneNumbers,
      { country_code: '+234', number: '', label: 'Mobile', is_public: true }
    ]);
  };

  const removePhoneNumber = (index: number) => {
    setPhoneNumbers(phoneNumbers.filter((_, i) => i !== index));
  };

  function updatePhoneNumber<K extends keyof PhoneNumber>(
  index: number,
  field: K,
  value: PhoneNumber[K]
) {
  const updated = [...phoneNumbers];
  updated[index] = { ...updated[index], [field]: value };
  setPhoneNumbers(updated);
}

  const handleSave = async () => {
    if (!profile) return;

    const creatingNewCard = !profile.id;

    const normalizedProfile: Profile = {
      ...profile,
      website: normalizeOptionalUrl(profile.website),
      youtube_video_url: normalizeOptionalUrl(profile.youtube_video_url),
    };

    if (creatingNewCard && !normalizedProfile.name?.trim()) {
      toast({
        title: 'Add your name first',
        description: 'Enter at least your name before creating this card.',
        variant: 'destructive',
      });
      return;
    }

    // Validate before saving
    const profileError = validateProfile(normalizedProfile);
    if (profileError) {
      toast({ title: "Validation error", description: profileError, variant: "destructive" });
      return;
    }
    const phoneError = validatePhones(phoneNumbers);
    if (phoneError) {
      toast({ title: "Validation error", description: phoneError, variant: "destructive" });
      return;
    }

    // Validate username
    const uname = (normalizedProfile.username || '').trim();
    if (!uname) {
      toast({ title: "Validation error", description: "Username cannot be empty.", variant: "destructive" });
      return;
    }
    if (!/^[a-z0-9-]+$/.test(uname)) {
      toast({ title: "Validation error", description: "Username may only contain lowercase letters, numbers, and hyphens.", variant: "destructive" });
      return;
    }
    // Check username uniqueness. For a new card there is no current ID to exclude.
    let usernameQuery = supabase
      .from('profiles')
      .select('id')
      .eq('username', uname);

    if (!creatingNewCard) {
      usernameQuery = usernameQuery.neq('id', normalizedProfile.id);
    }

    const { data: taken, error: usernameCheckError } = await usernameQuery.maybeSingle();

    if (usernameCheckError) {
      toast({
        title: 'Could not check username',
        description: usernameCheckError.message,
        variant: 'destructive',
      });
      return;
    }

    if (taken) {
      toast({ title: "Username taken", description: `"${uname}" is already in use. Please choose a different username.`, variant: "destructive" });
      return;
    }

    setIsSaving(true);

    try {
      // Core fields — always supported
      const corePayload = {
        username: uname,
        name: normalizedProfile.name,
        title: normalizedProfile.title,
        company: normalizedProfile.company,
        bio: normalizedProfile.bio,
        email: normalizedProfile.email,
        website: normalizedProfile.website,
        instagram: normalizedProfile.instagram,
        twitter: normalizedProfile.twitter,
        linkedin: normalizedProfile.linkedin ? normalizeLinkedinHandle(normalizedProfile.linkedin) || null : null,
        facebook: normalizedProfile.facebook,
        snapchat: normalizedProfile.snapchat,
        tiktok: normalizedProfile.tiktok,
        youtube: normalizedProfile.youtube,
        telegram: normalizedProfile.telegram,
        threads: normalizedProfile.threads,
        profile_photo_url: normalizedProfile.profile_photo_url,
        company_logo_url: normalizedProfile.company_logo_url || null,
        is_active: normalizedProfile.is_active ?? true,
        lead_capture_enabled: normalizedProfile.lead_capture_enabled ?? true,
        event_mode_enabled: normalizedProfile.event_mode_enabled,
        event_name: normalizedProfile.event_name,
      };

      // Extended fields — added later; save separately to isolate schema cache issues
      const extendedPayload = {
        profile_label: normalizedProfile.profile_label,
        brand_primary: normalizedProfile.brand_primary,
        brand_accent: normalizedProfile.brand_accent,
        youtube_video_url: normalizedProfile.youtube_video_url,
        name_public: normalizedProfile.name_public,
        title_public: normalizedProfile.title_public,
        company_public: normalizedProfile.company_public,
        bio_public: normalizedProfile.bio_public,
        email_public: normalizedProfile.email_public,
        website_public: normalizedProfile.website_public,
        youtube_video_url_public: normalizedProfile.youtube_video_url_public,
        instagram_public: normalizedProfile.instagram_public,
        twitter_public: normalizedProfile.twitter_public,
        linkedin_public: normalizedProfile.linkedin_public,
        facebook_public: normalizedProfile.facebook_public,
        snapchat_public: normalizedProfile.snapchat_public,
        tiktok_public: normalizedProfile.tiktok_public,
        youtube_public: normalizedProfile.youtube_public,
        telegram_public: normalizedProfile.telegram_public,
        threads_public: normalizedProfile.threads_public,
        profile_photo_public: normalizedProfile.profile_photo_public,
      };

      let savedProfile: Profile;
      let savedProfileId: string;

      if (creatingNewCard) {
        const { data: createdProfile, error: createError } = await supabase
          .from('profiles')
          .insert({
            user_id: user!.id,
            ...corePayload,
          })
          .select('*')
          .single();

        if (createError) throw createError;
        if (!createdProfile) {
          throw new Error('Card could not be created.');
        }

        savedProfile = createdProfile as Profile;
        savedProfileId = savedProfile.id;
      } else {
        const { error: coreError } = await supabase
          .from('profiles')
          .update(corePayload)
          .eq('id', normalizedProfile.id);

        if (coreError) throw coreError;

        savedProfile = normalizedProfile;
        savedProfileId = normalizedProfile.id;
      }

      // Save extended fields after the card has a real database ID.
      const { error: extError } = await supabase
        .from('profiles')
        .update(extendedPayload)
        .eq('id', savedProfileId);

      if (extError && extError.code !== 'PGRST204') throw extError;
      const extSaveFailed = extError?.code === 'PGRST204';

      // Replace this card's saved phone numbers with the current editor values.
      const { error: deletePhonesError } = await supabase
        .from('phone_numbers')
        .delete()
        .eq('profile_id', savedProfileId);

      if (deletePhonesError) throw deletePhonesError;

      if (phoneNumbers.length > 0) {
        const phonesToInsert = phoneNumbers
          .filter((p) => p.number.trim())
          .map((p) => ({
            profile_id: savedProfileId,
            country_code: p.country_code,
            number: p.number,
            label: p.label,
            is_public: p.is_public,
          }));

        if (phonesToInsert.length > 0) {
          const { error: phoneInsertError } = await supabase
            .from('phone_numbers')
            .insert(phonesToInsert);

          if (phoneInsertError) throw phoneInsertError;
        }
      }

      const finalProfile = {
        ...savedProfile,
        ...extendedPayload,
      } as Profile;

      setProfile(finalProfile);

      if (creatingNewCard) {
        navigate(`/dashboard?profileId=${savedProfileId}&tab=profile`, {
          replace: true,
        });
      }

      if (extSaveFailed) {
        toast({
          title: "Profile saved!",
          description: "Your name, bio, and links were saved. Brand colors and visibility settings couldn't be saved yet — please try again in a moment.",
          variant: "default",
        });
      } else {
        toast({
          title: "Profile saved!",
          description: "Your QR code is ready to share.",
        });
      }

      // Switch to the card view so user sees their QR immediately
      setActiveTab('card');
      
    } catch (error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : String(error);

  toast({
    title: "Error saving profile",
    description: message,
    variant: "destructive"
  }); 
} finally {
  setIsSaving(false);
}
};
  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading || (!profile && !profileFetchError && !profileLoaded)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary text-xl">Loading...</div>
      </div>
    );
  }

  if (profileFetchError || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center gap-4">
        <p className="text-muted-foreground text-sm max-w-xs">
          Something went wrong loading your profile.
        </p>
        {profileFetchError && (
          <p className="text-xs font-mono bg-muted text-muted-foreground rounded px-3 py-2 max-w-sm break-all">
            {profileFetchError}
          </p>
        )}
        <Button variant="gold" onClick={() => {
          setProfileFetchError(null);
          setProfileLoaded(false);
        }}>
          Try Again
        </Button>
        <button
          onClick={handleSignOut}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-10 h-10" />
          </a>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/my-card')}
              data-testid="button-back-to-card"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              My Card
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/${profile.username}`)}
              disabled={!profile.id}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6 flex-wrap">
          <Button
            variant={activeTab === 'card' ? 'gold' : 'ghost'}
            onClick={() => setActiveTab('card')}
            className="flex items-center gap-2"
            data-testid="tab-card"
          >
            <QrCode className="w-4 h-4" />
            My Card
          </Button>
          <Button
            variant={activeTab === 'profile' ? 'gold' : 'ghost'}
            onClick={() => setActiveTab('profile')}
          >
            Edit Profile
          </Button>
          <Button
            variant={activeTab === 'leads' ? 'gold' : 'ghost'}
            onClick={() => setActiveTab('leads')}
            className="flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            Leads
          </Button>
          <Button
       variant="ghost"
     onClick={() => navigate('/enterprise')}
     className="flex items-center gap-2"
       data-testid="tab-enterprise"
>
        <Building2 className="w-4 h-4" />
          Enterprise
          </Button>
          {isAdmin && (
            <Button
              variant={activeTab === 'admin' ? 'gold' : 'ghost'}
              onClick={() => setActiveTab('admin')}
              className="flex items-center gap-2"
              data-testid="tab-admin"
            >
              <Sparkles className="w-4 h-4" />
              Admin
            </Button>
          )}
        </div>

        {activeTab === 'card' && (
          <div className="max-w-sm mx-auto animate-fade-in pt-2 pb-8">
            {/* Mini profile preview */}
            <div className="flex items-center gap-3 mb-6">
              {profile.profile_photo_url ? (
                <img
                  src={profile.profile_photo_url}
                  alt={profile.name || 'Profile'}
                  className="w-12 h-12 rounded-full object-cover"
                  style={{ border: `2px solid ${profile.brand_primary || '#F5C518'}` }}
                />
              ) : (
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                  style={{ background: `${profile.brand_primary || '#F5C518'}25`, color: profile.brand_primary || '#F5C518' }}
                >
                  {(profile.name || profile.username)?.[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-bold text-foreground">{profile.name || profile.username}</p>
                {profile.title && <p className="text-xs text-muted-foreground">{profile.title}</p>}
                {profile.company && <p className="text-xs text-muted-foreground">{profile.company}</p>}
              </div>
            </div>

            {/* QR Code */}
            <div className="bg-white p-5 rounded-2xl mx-auto w-fit mb-4 gold-glow">
              <QRCodeSVG
                value={`${window.location.origin}/${profile.username}`}
                size={240}
                bgColor="#FFFFFF"
                fgColor="#0A0F2C"
                level="M"
                includeMargin={false}
              />
            </div>

            <p className="text-center text-xs text-muted-foreground mb-2">
              {window.location.origin}/{profile.username}
            </p>
            <p className="text-center text-xs text-muted-foreground mb-6">
              Show this QR code for people to scan and view your profile
            </p>

            {/* Action buttons */}
            <div className="flex gap-3">
              <Button
                variant="gold"
                className="flex-1"
                onClick={async () => {
                  const url = `${window.location.origin}/${profile.username}`;
                  if (navigator.share) {
                    try {
                      await navigator.share({ title: profile.name || 'My ZebraLink Card', text: 'Check out my digital business card', url });
                   } catch {
  // User cancelled the native share dialog.
}
                  } else {
                    await navigator.clipboard.writeText(url);
                    toast({ title: 'Link copied!', description: 'Your profile link has been copied.' });
                  }
                }}
                data-testid="button-share-card"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                variant="gold-outline"
                className="flex-1"
                onClick={() => window.open(`/${profile.username}`, '_blank')}
                data-testid="button-preview-card"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Preview
              </Button>
            </div>

            <div className="mt-6 flex items-center justify-center gap-6">
              <button
                className="text-sm text-primary hover:opacity-80 transition-opacity font-medium underline underline-offset-2"
                onClick={() => setActiveTab('profile')}
                data-testid="link-edit-profile"
              >
                Edit Profile
              </button>
              <span className="text-muted-foreground/40 text-xs">|</span>
              <button
                className="text-sm text-primary hover:opacity-80 transition-opacity font-medium underline underline-offset-2 flex items-center gap-1"
                onClick={() => navigate('/my-card')}
                data-testid="link-manage-cards"
              >
                <Plus className="w-3.5 h-3.5" />
                Manage Cards
              </button>
            </div>
          </div>
        )}

        {activeTab === 'profile' ? (
          <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
            {/* Profile Photo */}
            {profile.id ? (
              <ProfilePhotoUpload
                photoUrl={profile.profile_photo_url}
                onPhotoChange={(url) => updateProfile('profile_photo_url', url)}
                isPublic={profile.profile_photo_public}
                onPublicChange={(val) => updateProfile('profile_photo_public', val)}
                profileId={profile.id}
              />
            ) : (
              <section className="bg-card rounded-xl p-6 border border-border">
                <p className="text-sm font-medium">Profile photo</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Save your new card once to enable photo uploads.
                </p>
              </section>
            )}

            {/* Company Logo */}
            {profile.id ? (
              <section className="bg-card rounded-xl p-6 border border-border">
                <CompanyLogoUpload
                  logoUrl={profile.company_logo_url}
                  onLogoChange={(url) => updateProfile('company_logo_url', url)}
                  profileId={profile.id}
                />
              </section>
            ) : (
              <section className="bg-card rounded-xl p-6 border border-border">
                <p className="text-sm font-medium">Company logo</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Save your new card once to enable logo uploads.
                </p>
              </section>
            )}

            {/* Card Identity */}
            <section className="space-y-4 bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3">
                <Layers className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Card Identity</h2>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Username</label>
                <div className="flex items-center gap-0">
                  <span className="text-sm text-muted-foreground bg-muted border border-r-0 border-border rounded-l-lg px-3 py-2 h-10 flex items-center shrink-0">
                    zebralinkcard.com/
                  </span>
                  <Input
                    value={profile.username || ''}
                    onChange={(e) => {
                      const val = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
                      updateProfile('username', val);
                    }}
                    placeholder="your-username"
                    className="rounded-l-none"
                    data-testid="input-username"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Lowercase letters, numbers, and hyphens only. This is your card's unique URL.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Card Label</label>
                <Input
                  value={profile.profile_label || ''}
                  onChange={(e) => updateProfile('profile_label', e.target.value)}
                  placeholder="e.g. ZebraLink CEO, Upbeatz Founder"
                  data-testid="input-card-label"
                />
                <p className="text-xs text-muted-foreground">
                  Shown on your card switcher - only visible to you.
                </p>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">Card Active</p>
                  <p className="text-xs text-muted-foreground">When off, visitors see a "card unavailable" message</p>
                </div>
                <Switch
                  checked={profile.is_active ?? true}
                  onCheckedChange={(val) => updateProfile('is_active', val)}
                  data-testid="toggle-is-active"
                />
              </div>

              <div className="flex items-center justify-between py-2 border-t border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">Lead Capture</p>
                  <p className="text-xs text-muted-foreground">Allow visitors to share their contact with you</p>
                </div>
                <Switch
                  checked={profile.lead_capture_enabled ?? true}
                  onCheckedChange={(val) => updateProfile('lead_capture_enabled', val)}
                  data-testid="toggle-lead-capture"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Brand Colors</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">Primary</p>
                    <div className="flex items-center gap-2 bg-input border border-border rounded-lg px-3 py-2">
                      <input
                        type="color"
                        value={profile.brand_primary || '#F5C518'}
                        onChange={(e) => updateProfile('brand_primary', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                        data-testid="input-brand-primary"
                      />
                      <span className="text-sm font-mono text-foreground">
                        {profile.brand_primary || '#F5C518'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">Accent</p>
                    <div className="flex items-center gap-2 bg-input border border-border rounded-lg px-3 py-2">
                      <input
                        type="color"
                        value={profile.brand_accent || '#0A0F2C'}
                        onChange={(e) => updateProfile('brand_accent', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                        data-testid="input-brand-accent"
                      />
                      <span className="text-sm font-mono text-foreground">
                        {profile.brand_accent || '#0A0F2C'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 rounded-lg overflow-hidden h-6 mt-1">
                  <div
                    className="flex-1 rounded-l-lg"
                    style={{ background: profile.brand_primary || '#F5C518' }}
                  />
                  <div
                    className="flex-1 rounded-r-lg"
                    style={{ background: profile.brand_accent || '#0A0F2C' }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  These colors appear on your public digital card.
                </p>
              </div>
            </section>

            {/* Basic Info */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">Basic Information</h2>
              
              <FieldWithPrivacy
                label="Full Name"
                value={profile.name || ''}
                onChange={(val) => updateProfile('name', val)}
                isPublic={profile.name_public}
                onPublicChange={(val) => updateProfile('name_public', val)}
                placeholder="Your full name"
              />

              <FieldWithPrivacy
                label="Title"
                value={profile.title || ''}
                onChange={(val) => updateProfile('title', val)}
                isPublic={profile.title_public}
                onPublicChange={(val) => updateProfile('title_public', val)}
                placeholder="e.g. CEO & Founder"
              />

              <FieldWithPrivacy
                label="Company"
                value={profile.company || ''}
                onChange={(val) => updateProfile('company', val)}
                isPublic={profile.company_public}
                onPublicChange={(val) => updateProfile('company_public', val)}
                placeholder="Your company name"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">Bio</label>
                  <PrivacyToggle
                    isPublic={profile.bio_public}
                    onChange={(val) => updateProfile('bio_public', val)}
                  />
                </div>
                <Textarea
                  value={profile.bio || ''}
                  onChange={(e) => updateProfile('bio', e.target.value)}
                  placeholder="Tell people about yourself..."
                  className="min-h-[100px] bg-input border-border"
                />
              </div>
            </section>

            {/* Contact Info */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">Contact Information</h2>
              
              <FieldWithPrivacy
                label="Email"
                value={profile.email || ''}
                onChange={(val) => updateProfile('email', val)}
                isPublic={profile.email_public}
                onPublicChange={(val) => updateProfile('email_public', val)}
                placeholder="you@example.com"
                type="email"
              />

              <FieldWithPrivacy
                label="Website"
                value={profile.website || ''}
                onChange={(val) => updateProfile('website', val)}
                isPublic={profile.website_public}
                onPublicChange={(val) => updateProfile('website_public', val)}
                placeholder="https://yourwebsite.com"
              />

              <FieldWithPrivacy
                label="YouTube/Vimeo Video URL"
                value={profile.youtube_video_url || ''}
                onChange={(val) => updateProfile('youtube_video_url', val)}
                isPublic={profile.youtube_video_url_public}
                onPublicChange={(val) => updateProfile('youtube_video_url_public', val)}
                placeholder="https://youtube.com/watch?v=..."
              />
            </section>

            {/* Phone Numbers */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Phone Numbers</h2>
                <Button variant="gold-outline" size="sm" onClick={addPhoneNumber}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add Phone
                </Button>
              </div>

              {phoneNumbers.map((phone, index) => (
                <PhoneInput
                  key={index}
                  phone={phone}
                  onChange={(field, value) => updatePhoneNumber(index, field, value)}
                  onRemove={() => removePhoneNumber(index)}
                />
              ))}

              {phoneNumbers.length === 0 && (
                <p className="text-muted-foreground text-sm py-4 text-center">
                  No phone numbers added yet. Click "Add Phone" to add one.
                </p>
              )}
            </section>

            {/* Social Media */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">Social Media</h2>
              <p className="text-sm text-muted-foreground">Enter your @handle only</p>

              <SocialInput
                platform="instagram"
                value={profile.instagram || ''}
                onChange={(val) => updateProfile('instagram', val)}
                isPublic={profile.instagram_public}
                onPublicChange={(val) => updateProfile('instagram_public', val)}
              />
              <SocialInput
                platform="twitter"
                value={profile.twitter || ''}
                onChange={(val) => updateProfile('twitter', val)}
                isPublic={profile.twitter_public}
                onPublicChange={(val) => updateProfile('twitter_public', val)}
              />
              <SocialInput
                platform="linkedin"
                value={profile.linkedin || ''}
                onChange={(val) => updateProfile('linkedin', val)}
                isPublic={profile.linkedin_public}
                onPublicChange={(val) => updateProfile('linkedin_public', val)}
              />
              <SocialInput
                platform="facebook"
                value={profile.facebook || ''}
                onChange={(val) => updateProfile('facebook', val)}
                isPublic={profile.facebook_public}
                onPublicChange={(val) => updateProfile('facebook_public', val)}
              />
              <SocialInput
                platform="snapchat"
                value={profile.snapchat || ''}
                onChange={(val) => updateProfile('snapchat', val)}
                isPublic={profile.snapchat_public}
                onPublicChange={(val) => updateProfile('snapchat_public', val)}
              />
              <SocialInput
                platform="tiktok"
                value={profile.tiktok || ''}
                onChange={(val) => updateProfile('tiktok', val)}
                isPublic={profile.tiktok_public}
                onPublicChange={(val) => updateProfile('tiktok_public', val)}
              />
              <SocialInput
                platform="youtube"
                value={profile.youtube || ''}
                onChange={(val) => updateProfile('youtube', val)}
                isPublic={profile.youtube_public}
                onPublicChange={(val) => updateProfile('youtube_public', val)}
              />
              <SocialInput
                platform="telegram"
                value={profile.telegram || ''}
                onChange={(val) => updateProfile('telegram', val)}
                isPublic={profile.telegram_public}
                onPublicChange={(val) => updateProfile('telegram_public', val)}
              />
              <SocialInput
                platform="threads"
                value={profile.threads || ''}
                onChange={(val) => updateProfile('threads', val)}
                isPublic={profile.threads_public}
                onPublicChange={(val) => updateProfile('threads_public', val)}
              />
            </section>

            {/* Event Mode */}
            <section className="space-y-4 bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-primary" />
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Event Mode</h2>
                    <p className="text-sm text-muted-foreground">Tag leads with event name</p>
                  </div>
                </div>
                <Switch
                  checked={profile.event_mode_enabled}
                  onCheckedChange={(val) => updateProfile('event_mode_enabled', val)}
                />
              </div>

              {profile.event_mode_enabled && (
                <div className="mt-4 space-y-1">
                  <Input
                    value={profile.event_name || ''}
                    onChange={(e) => updateProfile('event_name', e.target.value)}
                    placeholder="e.g. Lagos Tech Week 2025"
                  />
                  <p className="text-xs text-muted-foreground">
                    Give this event a name so leads are tagged correctly on your dashboard.
                  </p>
                </div>
              )}
            </section>

            {/* NFC CTA */}
            <section className="bg-gradient-to-r from-primary/20 to-primary/5 rounded-xl p-6 border border-primary/30">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-primary" />
                  <div>
                    <h3 className="font-semibold text-foreground">
                      Order Your Founders' NFC Card
                    </h3>
                    <div className="flex items-baseline gap-2 mt-1">
                      <p className="text-2xl font-bold text-primary">₦40,000</p>
                      <span className="text-sm text-muted-foreground line-through">₦50,000</span>
                    </div>
                    <p className="text-xs text-primary/80 font-medium">Founders price - limited time</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Includes NFC access + up to 10 digital cards on your account.
                    </p>
                  </div>
                </div>
                <div className="relative group">
                  <HelpCircle className="w-5 h-5 text-muted-foreground cursor-help" />
                  <div className="absolute right-0 top-8 w-64 bg-popover text-popover-foreground text-sm p-3 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-50 border border-border">
                    Why NFC? Unlock up to 10 digital cards, plus Auto-WhatsApp, Verified Badges & Team Analytics.
                  </div>
                </div>
              </div>
              <Button variant="gold" className="w-full mt-4" size="lg" onClick={() => setShowNfcOrder(true)}>
                <Sparkles className="w-4 h-4 mr-2" />
                Order Your Founders' NFC Card
              </Button>
            </section>


            {/* Save Button */}
            <div className="sticky bottom-4 pt-4">
              <Button
                variant="gold"
                size="xl"
                className="w-full"
                onClick={handleSave}
                disabled={isSaving}
              >
                <Save className="w-5 h-5 mr-2" />
                {isSaving ? 'Saving...' : 'Save Profile'}
              </Button>
            </div>
          </div>
        ) : activeTab === 'admin' && isAdmin ? (
          <AdminPanel />
        ) : (
          <LeadsTable profileId={profile.id} />
        )}
      </div>
      <NfcOrderModal open={showNfcOrder} onClose={() => setShowNfcOrder(false)} />
    </div>
  );
}

function AdminPanel() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isWorking, setIsWorking] = useState(false);

  const handleGrant = async () => {
    if (!email.trim()) return;
    setIsWorking(true);
    setStatus(null);
    const { data, error } = await supabase.functions.invoke('admin-set-nfc-purchased', {
      body: {
        email: email.trim().toLowerCase(),
        value: true,
      },
    });
    setIsWorking(false);
    if (error) {
      setStatus({ type: 'error', message: error.message });
    } else if (typeof data === 'string' && data.startsWith('error')) {
      setStatus({ type: 'error', message: data });
    } else {
      setStatus({ type: 'success', message: `NFC Plan activated for ${email.trim()}` });
      setEmail('');
    }
  };

  const handleRevoke = async () => {
    if (!email.trim()) return;
    setIsWorking(true);
    setStatus(null);
    const { data, error } = await supabase.functions.invoke('admin-set-nfc-purchased', {
      body: {
        email: email.trim().toLowerCase(),
        value: false,
      },
    });
    setIsWorking(false);
    if (error) {
      setStatus({ type: 'error', message: error.message });
    } else if (typeof data === 'string' && data.startsWith('error')) {
      setStatus({ type: 'error', message: data });
    } else {
      setStatus({ type: 'success', message: `Access revoked for ${email.trim()}` });
      setEmail('');
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      <div className="bg-card rounded-xl p-6 border border-border space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">NFC Card Access</h2>
          <p className="text-sm text-muted-foreground">
            When a customer purchases an NFC card, enter their email below to activate their NFC Plan and unlock up to 10 digital cards.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Customer Email</label>
          <Input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setStatus(null); }}
            placeholder="customer@email.com"
            data-testid="input-admin-email"
          />
        </div>

        <div className="flex gap-3">
          <Button
            variant="gold"
            className="flex-1"
            onClick={handleGrant}
            disabled={isWorking || !email.trim()}
            data-testid="button-grant-access"
          >
            <Check className="w-4 h-4 mr-2" />
            {isWorking ? 'Working...' : 'Activate NFC Plan'}
          </Button>
          <Button
            variant="ghost"
            onClick={handleRevoke}
            disabled={isWorking || !email.trim()}
            data-testid="button-revoke-access"
          >
            Revoke
          </Button>
        </div>

        {status && (
          <div
            className={`text-sm px-4 py-3 rounded-lg ${
              status.type === 'success'
                ? 'bg-success/15 text-success border border-success/30'
                : 'bg-destructive/15 text-destructive border border-destructive/30'
            }`}
          >
            {status.message}
          </div>
        )}
      </div>

      <div className="bg-muted/40 rounded-xl p-5 border border-border">
        <p className="text-sm font-medium text-foreground mb-2">How it works</p>
        <ul className="text-sm text-muted-foreground space-y-1.5">
          <li>1. Customer pays for their NFC card (WhatsApp / bank transfer)</li>
          <li>2. You confirm payment and open this panel</li>
          <li>3. Enter their email and click "Activate NFC Plan"</li>
          <li>4. Their account can immediately create up to 10 digital cards</li>
        </ul>
      </div>
    </div>
  );
}

function FieldWithPrivacy({
  label,
  value,
  onChange,
  isPublic,
  onPublicChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  isPublic: boolean;
  onPublicChange: (val: boolean) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <PrivacyToggle isPublic={isPublic} onChange={onPublicChange} />
      </div>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function PrivacyToggle({
  isPublic,
  onChange,
}: {
  isPublic: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!isPublic)}
      className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded transition-colors ${
        isPublic
          ? 'bg-success/20 text-success'
          : 'bg-muted text-muted-foreground'
      }`}
    >
      {isPublic ? (
        <>
          <Eye className="w-3 h-3" />
          Public
        </>
      ) : (
        <>
          <EyeOff className="w-3 h-3" />
          Private
        </>
      )}
    </button>
  );
}

