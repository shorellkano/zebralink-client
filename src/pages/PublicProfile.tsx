import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import {
  Download,
  Share2,
  Mail,
  Globe,
  Phone,
  MapPin,
  Check,
  ExternalLink,
  Settings,
  ChevronDown,
  ChevronUp,
  X as XIcon,
  QrCode,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';

import {
  SiInstagram,
  SiX,
  SiFacebook,
  SiSnapchat,
  SiTiktok,
  SiYoutube,
  SiTelegram,
  SiThreads,
} from 'react-icons/si';

import { FaLinkedinIn } from 'react-icons/fa6';
import type { IconType } from 'react-icons/lib';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import { usePageMeta } from '@/hooks/use-page-meta';

interface PublicProfileData {
  id: string;
  username: string;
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
}

interface PhoneData {
  country_code: string;
  number: string;
  label: string;
}

interface PublicVerificationResult {
  verification_available: boolean;
  public_token: string | null;
}

/*
 * This narrow interface lets us call the newly deployed RPC immediately
 * without requiring the generated Supabase types file to be regenerated
 * first.
 */
interface PublicVerificationRpcClient {
  rpc: (
    fn: 'enterprise_public_profile_verification',
    args: {
      p_profile_id: string;
    },
  ) => PromiseLike<{
    data: PublicVerificationResult[] | null;
    error: {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    } | null;
  }>;
}

const socialLinks: {
  key: string;
  urlPrefix: string;
  Icon: IconType;
  color: string;
  label: string;
  darkBrand?: boolean;
}[] = [
  {
    key: 'instagram',
    urlPrefix: 'https://instagram.com/',
    Icon: SiInstagram,
    color: '#E1306C',
    label: 'Instagram',
  },
  {
    key: 'twitter',
    urlPrefix: 'https://x.com/',
    Icon: SiX,
    color: '#000000',
    label: 'X',
    darkBrand: true,
  },
  {
    key: 'linkedin',
    urlPrefix: 'https://linkedin.com/in/',
    Icon: FaLinkedinIn,
    color: '#0A66C2',
    label: 'LinkedIn',
  },
  {
    key: 'facebook',
    urlPrefix: 'https://facebook.com/',
    Icon: SiFacebook,
    color: '#1877F2',
    label: 'Facebook',
  },
  {
    key: 'snapchat',
    urlPrefix: 'https://snapchat.com/add/',
    Icon: SiSnapchat,
    color: '#FFFC00',
    label: 'Snapchat',
  },
  {
    key: 'tiktok',
    urlPrefix: 'https://tiktok.com/@',
    Icon: SiTiktok,
    color: '#010101',
    label: 'TikTok',
    darkBrand: true,
  },
  {
    key: 'youtube',
    urlPrefix: 'https://youtube.com/@',
    Icon: SiYoutube,
    color: '#FF0000',
    label: 'YouTube',
  },
  {
    key: 'telegram',
    urlPrefix: 'https://t.me/',
    Icon: SiTelegram,
    color: '#26A5E4',
    label: 'Telegram',
  },
  {
    key: 'threads',
    urlPrefix: 'https://threads.net/@',
    Icon: SiThreads,
    color: '#000000',
    label: 'Threads',
    darkBrand: true,
  },
];

export default function PublicProfile() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [phones, setPhones] = useState<PhoneData[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [showShareForm, setShowShareForm] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const [shareForm, setShareForm] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  const [growthDismissed, setGrowthDismissed] = useState(
    () => sessionStorage.getItem('zl_growth_dismissed') === '1',
  );

  const [showInstallGuide, setShowInstallGuide] = useState(false);

  const [brandPrimary, setBrandPrimary] = useState('#F5C518');
  const [brandAccent, setBrandAccent] = useState('#0A0F2C');

  const [
    representativeVerificationToken,
    setRepresentativeVerificationToken,
  ] = useState<string | null>(null);

  const metaName =
    profile?.name_public && profile?.name
      ? profile.name
      : profile?.username || username || 'Professional';

  const metaTitleParts = [
    metaName,
    profile?.title_public && profile?.title ? profile.title : null,
    'ZebraLink Digital Business Card',
  ].filter(Boolean);

  const metaDescParts = [
    `Connect with ${metaName}`,
    profile?.title_public && profile?.title ? profile.title : null,
    profile?.company_public && profile?.company
      ? `at ${profile.company}`
      : null,
  ].filter(Boolean);

  usePageMeta({
    title: metaTitleParts.join(' | '),
    description: `${metaDescParts.join(
      ', ',
    )}. View digital business card, contact details, and social links on ZebraLink.`,
    ogImage:
      profile?.profile_photo_public && profile?.profile_photo_url
        ? profile.profile_photo_url
        : 'https://zebralinkcard.com/zebralink-icon-512.png',
    ogUrl: `https://zebralinkcard.com/${username}`,
    ogType: 'profile',
  });

  useEffect(() => {
    if (username) {
      fetchProfile();
    }
  }, [username]);

  useEffect(() => {
    setIsOwner(false);

    if (user && profile) {
      supabase
        .from('profiles')
        .select('username')
        .eq('user_id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          setIsOwner(data?.username === profile.username);
        });
    }
  }, [user, profile?.username]);

  const fetchProfile = async () => {
    setRepresentativeVerificationToken(null);

    const { data, error } = await supabase.rpc('get_public_profile', {
      p_username: username,
    });

    if (error || !data || data.length === 0) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const profileData = data[0] as PublicProfileData;

    setProfile(profileData);

    /*
     * Enterprise representative verification.
     *
     * The browser receives only the safe result produced by
     * enterprise_public_profile_verification().
     *
     * Enterprise membership tables and internal verification
     * records are never queried directly from this page.
     */
    try {
      const verificationClient =
        supabase as unknown as PublicVerificationRpcClient;

      const {
        data: verificationData,
        error: verificationError,
      } = await verificationClient.rpc(
        'enterprise_public_profile_verification',
        {
          p_profile_id: profileData.id,
        },
      );

      if (verificationError) {
        console.error(
          'Could not load representative verification:',
          verificationError,
        );

        setRepresentativeVerificationToken(null);
      } else {
        const verification =
          verificationData && verificationData.length > 0
            ? verificationData[0]
            : null;

        if (
          verification?.verification_available === true &&
          verification.public_token
        ) {
          setRepresentativeVerificationToken(
            verification.public_token,
          );
        } else {
          setRepresentativeVerificationToken(null);
        }
      }
    } catch (verificationLookupError) {
      console.error(
        'Representative verification lookup failed:',
        verificationLookupError,
      );

      setRepresentativeVerificationToken(null);
    }

    // Fetch brand colors
    const { data: brandData } = await supabase
      .from('profiles')
      .select('brand_primary, brand_accent')
      .eq('id', profileData.id)
      .maybeSingle();

    if (brandData?.brand_primary) {
      setBrandPrimary(brandData.brand_primary);
    }

    if (brandData?.brand_accent) {
      setBrandAccent(brandData.brand_accent);
    }

    // Fetch public phone numbers
    const { data: phoneData } = await supabase.rpc(
      'get_public_phones',
      {
        p_profile_id: profileData.id,
      },
    );

    if (phoneData) {
      setPhones(phoneData as PhoneData[]);
    }

    setLoading(false);
  };

  const generateVCard = () => {
    if (!profile) return;

    let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';

    if (profile.name_public && profile.name) {
      vcard += `FN:${profile.name}\n`;
      vcard += `N:${profile.name};;;;\n`;
    }

    if (profile.title_public && profile.title) {
      vcard += `TITLE:${profile.title}\n`;
    }

    if (profile.company_public && profile.company) {
      vcard += `ORG:${profile.company}\n`;
    }

    if (profile.email_public && profile.email) {
      vcard += `EMAIL:${profile.email}\n`;
    }

    if (profile.website_public && profile.website) {
      vcard += `URL:${profile.website}\n`;
    }

    phones.forEach((phone) => {
      const fullNumber = `${phone.country_code}${phone.number}`;

      if (phone.label === 'WhatsApp') {
        vcard += `TEL;TYPE=X-WHATSAPP:${fullNumber}\n`;
      } else if (phone.label === 'Office') {
        vcard += `TEL;TYPE=WORK:${fullNumber}\n`;
      } else if (phone.label === 'Home') {
        vcard += `TEL;TYPE=HOME:${fullNumber}\n`;
      } else {
        vcard += `TEL;TYPE=CELL:${fullNumber}\n`;
      }
    });

    socialLinks.forEach(({ key, urlPrefix }) => {
      const publicKey =
        `${key}_public` as keyof PublicProfileData;

      const valueKey =
        key as keyof PublicProfileData;

      if (profile[publicKey] && profile[valueKey]) {
        vcard += `URL;type=${key}:${urlPrefix}${profile[valueKey]}\n`;
      }
    });

    vcard += 'END:VCARD';

    const blob = new Blob([vcard], {
      type: 'text/vcard',
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;
    a.download = `${profile.name || profile.username}.vcf`;

    a.click();

    URL.revokeObjectURL(url);
  };

  const handleShareContact = async (
    e: React.FormEvent,
  ) => {
    e.preventDefault();

    if (!profile) return;

    const name = shareForm.name.trim();
    const email = shareForm.email.trim();
    const phone = shareForm.phone.trim();

    if (!name) {
      toast({
        title: 'Validation error',
        description: 'Name is required',
        variant: 'destructive',
      });

      return;
    }

    if (!phone) {
      toast({
        title: 'Validation error',
        description: 'Phone number is required',
        variant: 'destructive',
      });

      return;
    }

    const phoneDigits = phone.replace(/\D/g, '');

    if (
      !/^[0-9+\s()-]{7,30}$/.test(phone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      toast({
        title: 'Validation error',
        description: 'Please enter a valid phone number',
        variant: 'destructive',
      });

      return;
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      toast({
        title: 'Validation error',
        description:
          'Please enter a valid email address or leave it blank',
        variant: 'destructive',
      });

      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } =
        await supabase.functions.invoke('submit-lead', {
          body: {
            profile_id: profile.id,
            name,
            email: email || null,
            phone,
            event_name: profile.event_mode_enabled
              ? profile.event_name
              : null,
          },
        });

      if (error) {
        throw error;
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      setShareSuccess(true);

      setShareForm({
        name: '',
        email: '',
        phone: '',
      });

      setTimeout(() => {
        setShowShareForm(false);
        setShareSuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Lead submission failed:', error);

      toast({
        title: 'Error',
        description:
          'Failed to share contact. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary text-xl">
          Loading...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <a href="/">
          <img
            src={zebraLinkLogo}
            alt="ZebraLink"
            className="w-20 h-20 mb-6 opacity-50 hover:opacity-70 transition-opacity cursor-pointer"
          />
        </a>

        <h1 className="text-2xl font-bold text-foreground mb-2">
          Profile not found
        </h1>

        <p className="text-muted-foreground">
          The profile you're looking for doesn't exist or has
          been removed.
        </p>
      </div>
    );
  }

  if (!profile) return null;

  if (profile.is_active === false && !isOwner) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <a href="/">
          <img
            src={zebraLinkLogo}
            alt="ZebraLink"
            className="w-16 h-16 mb-6 opacity-40 hover:opacity-60 transition-opacity"
          />
        </a>

        <h1 className="text-xl font-bold text-foreground mb-2">
          Card Unavailable
        </h1>

        <p className="text-muted-foreground text-sm">
          This card is currently inactive.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen py-8 px-4 ${
        isOwner ? 'pb-28' : ''
      }`}
      style={
        {
          '--brand-primary': brandPrimary,
          '--brand-accent': brandAccent,
        } as React.CSSProperties
      }
    >
      <div className="max-w-md mx-auto space-y-6 animate-fade-in">
        {/* Back Button */}
        <button
          onClick={() =>
            window.history.length > 1
              ? window.history.back()
              : (window.location.href = '/')
          }
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Event Badge */}
        {profile.event_mode_enabled && (
          <div className="flex items-center justify-center gap-2 text-sm text-primary bg-primary/10 rounded-full px-4 py-2 mx-auto w-fit animate-pulse-gold">
            <MapPin className="w-4 h-4" />

            <span>
              {profile.event_name
                ? `Scanned at ${profile.event_name}`
                : 'Event Mode Active'}
            </span>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-card rounded-2xl p-8 border border-border text-center animate-slide-up">
          {/* Photo */}
          {profile.profile_photo_public &&
            profile.profile_photo_url && (
              <div className="relative w-28 h-28 mx-auto mb-6">
                <div
                  className="w-28 h-28 rounded-full overflow-hidden border-4"
                  style={{
                    borderColor: `${brandPrimary}50`,
                  }}
                >
                  <img
                    src={profile.profile_photo_url}
                    alt={profile.name || 'Profile'}
                    className="w-full h-full object-cover"
                  />
                </div>

                {profile.company_logo_url && (
                  <div className="absolute bottom-0 right-0 w-11 h-11 rounded-full overflow-hidden border-4 border-card bg-background">
                    <img
                      src={profile.company_logo_url}
                      alt="Company Logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            )}

          {/* Name */}
          {profile.name_public && profile.name && (
            <h1 className="text-2xl font-bold text-foreground mb-1">
              {profile.name}
            </h1>
          )}

          {/* Title */}
          {profile.title_public && profile.title && (
            <p
              className="font-medium"
              style={{
                color: brandPrimary,
              }}
            >
              {profile.title}
            </p>
          )}

          {/* Company */}
          {profile.company_public && profile.company && (
            <p className="text-muted-foreground text-sm">
              {profile.company}
            </p>
          )}

          {/* Verified representative badge */}
          {representativeVerificationToken && (
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/verify/representative/${representativeVerificationToken}`,
                )
              }
              className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                color: brandPrimary,
                border: `1px solid ${brandPrimary}70`,
                background: `${brandPrimary}10`,
              }}
              data-testid="badge-verified-representative"
            >
              <ShieldCheck className="w-4 h-4" />
              Verified Representative
            </button>
          )}

          {/* Bio */}
          {profile.bio_public && profile.bio && (
            <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
              {profile.bio}
            </p>
          )}

          {/* Contact Info */}
          <div className="mt-6 space-y-3">
            {profile.email_public && profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center justify-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                <Mail className="w-4 h-4" />
                {profile.email}
              </a>
            )}

            {profile.website_public &&
              profile.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
                >
                  <Globe className="w-4 h-4" />

                  {profile.website.replace(
                    /^https?:\/\//,
                    '',
                  )}
                </a>
              )}

            {phones.map((phone, index) => (
              <a
                key={index}
                href={`tel:${phone.country_code}${phone.number}`}
                className="flex items-center justify-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                <Phone className="w-4 h-4" />

                {phone.country_code} {phone.number}

                <span className="text-xs text-muted-foreground">
                  ({phone.label})
                </span>
              </a>
            ))}
          </div>

          {/* Social Links */}
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {socialLinks.map(
              ({
                key,
                urlPrefix,
                Icon,
                color,
                label,
                darkBrand,
              }) => {
                const publicKey =
                  `${key}_public` as keyof PublicProfileData;

                const valueKey =
                  key as keyof PublicProfileData;

                const value = profile[valueKey];

                if (!profile[publicKey] || !value) {
                  return null;
                }

                const href =
                  key === 'linkedin' &&
                  typeof value === 'string' &&
                  value.startsWith('company/')
                    ? `https://linkedin.com/${value}`
                    : `${urlPrefix}${value}`;

                return (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={label}
                    className="w-12 h-12 rounded-xl flex items-center justify-center hover:scale-110 transition-transform"
                    style={{
                      backgroundColor: darkBrand
                        ? '#FFFFFF'
                        : `${color}20`,
                      border: darkBrand
                        ? '1px solid #e2e8f0'
                        : undefined,
                    }}
                  >
                    <Icon
                      style={{
                        color,
                      }}
                      className="w-6 h-6"
                    />
                  </a>
                );
              },
            )}
          </div>

          {/* Video */}
          {profile.youtube_video_url_public &&
            profile.youtube_video_url && (
              <div className="mt-6">
                <a
                  href={profile.youtube_video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  Watch Video
                </a>
              </div>
            )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={generateVCard}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-opacity hover:opacity-90 active:opacity-80"
            style={{
              background: brandPrimary,
              color: brandAccent,
            }}
            data-testid="button-save-contacts"
          >
            <Download className="w-5 h-5" />
            Save to Contacts
          </button>

          {profile.lead_capture_enabled !== false && (
            <button
              onClick={() => setShowShareForm(true)}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-90 active:opacity-80"
              style={{
                background: 'transparent',
                border: `1.5px solid ${brandPrimary}`,
                color: brandPrimary,
              }}
              data-testid="button-share-contact"
            >
              <Share2 className="w-5 h-5" />
              Share My Contact
            </button>
          )}

          {representativeVerificationToken && (
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/verify/representative/${representativeVerificationToken}`,
                )
              }
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-90 active:opacity-80"
              style={{
                background: `${brandPrimary}14`,
                border: `1.5px solid ${brandPrimary}`,
                color: brandPrimary,
              }}
              data-testid="button-verify-representative"
            >
              <ShieldCheck className="w-5 h-5" />
              Verify Representative
            </button>
          )}
        </div>

        {/* Share Contact Form Modal */}
        {showShareForm &&
          profile.lead_capture_enabled !== false && (
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-card rounded-2xl p-6 border border-border w-full max-w-md animate-scale-in">
                {shareSuccess ? (
                  <div className="text-center py-6">
                    <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
                      <Check className="w-8 h-8 text-success" />
                    </div>

                    <h3 className="text-xl font-semibold text-foreground">
                      Contact Shared!
                    </h3>

                    <p className="text-muted-foreground mt-2">
                      {profile.name
                        ? `${profile.name} will be in touch.`
                        : 'They will be in touch.'}
                    </p>

                    <div className="mt-6 p-4 rounded-xl bg-primary/10 border border-primary/30 text-left">
                      <div className="flex items-center gap-3 mb-3">
                        <a href="/">
                          <img
                            src={zebraLinkLogo}
                            alt="ZebraLink"
                            className="w-8 h-8 hover:opacity-80 transition-opacity"
                          />
                        </a>

                        <div>
                          <p className="font-semibold text-foreground text-sm">
                            Get your own digital card
                          </p>

                          <p className="text-xs text-muted-foreground">
                            Share your contacts instantly,
                            just like this
                          </p>
                        </div>
                      </div>

                      <a
                        href="/auth?mode=signup"
                        className="block w-full text-center bg-primary text-primary-foreground font-semibold py-2.5 rounded-lg text-sm hover:opacity-90 transition-opacity"
                      >
                        Create Your Free ZebraLink Card →
                      </a>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="text-xl font-semibold text-foreground mb-1">
                      Share Your Contact
                    </h3>

                    <p className="text-sm text-muted-foreground mb-4">
                      Leave your details so{' '}
                      {profile.name || 'they'} can save your
                      contact and follow up with you.
                    </p>

                    <form
                      onSubmit={handleShareContact}
                      className="space-y-4"
                    >
                      <div>
                        <label className="text-sm font-medium text-foreground">
                          Name *
                        </label>

                        <Input
                          value={shareForm.name}
                          onChange={(e) =>
                            setShareForm({
                              ...shareForm,
                              name: e.target.value,
                            })
                          }
                          placeholder="Your full name"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-foreground">
                          Email{' '}
                          <span className="text-muted-foreground font-normal">
                            (optional)
                          </span>
                        </label>

                        <Input
                          type="email"
                          value={shareForm.email}
                          onChange={(e) =>
                            setShareForm({
                              ...shareForm,
                              email: e.target.value,
                            })
                          }
                          placeholder="your@email.com"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-foreground">
                          Phone *
                        </label>

                        <Input
                          type="tel"
                          value={shareForm.phone}
                          onChange={(e) =>
                            setShareForm({
                              ...shareForm,
                              phone: e.target.value,
                            })
                          }
                          placeholder="+234 800 000 0000"
                          required
                        />
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button
                          type="button"
                          variant="ghost"
                          className="flex-1"
                          onClick={() =>
                            setShowShareForm(false)
                          }
                        >
                          Cancel
                        </Button>

                        <Button
                          type="submit"
                          variant="gold"
                          className="flex-1"
                          disabled={isSubmitting}
                        >
                          {isSubmitting
                            ? 'Sending...'
                            : 'Share My Contact'}
                        </Button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          )}

        {/* Organic Growth Banner */}
        {!growthDismissed && !isOwner && (
          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 relative">
            <button
              onClick={() => {
                setGrowthDismissed(true);

                sessionStorage.setItem(
                  'zl_growth_dismissed',
                  '1',
                );
              }}
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Dismiss"
            >
              <XIcon className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <a href="/">
                <img
                  src={zebraLinkLogo}
                  alt="ZebraLink"
                  className="w-9 h-9 hover:opacity-80 transition-opacity"
                />
              </a>

              <div>
                <p className="font-semibold text-foreground text-sm">
                  Get your own digital card - Free
                </p>

                <p className="text-xs text-muted-foreground">
                  Share your contacts instantly, just like this
                </p>
              </div>
            </div>

            <a
              href="/auth?mode=signup"
              className="block w-full text-center bg-primary text-primary-foreground font-semibold py-2.5 rounded-xl text-sm hover:opacity-90 transition-opacity mb-3"
            >
              Create Your Free ZebraLink Card
            </a>

            <button
              onClick={() =>
                setShowInstallGuide(!showInstallGuide)
              }
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors mx-auto"
            >
              {showInstallGuide ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}

              How to add ZebraLink to your home screen
            </button>

            {showInstallGuide && (
              <div className="mt-3 space-y-3 text-xs text-muted-foreground border-t border-border pt-3">
                <div>
                  <p className="font-medium text-foreground mb-1">
                    iPhone (Safari)
                  </p>

                  <p>
                    1. Tap the <strong>Share</strong> button at
                    the bottom of Safari
                  </p>

                  <p>
                    2. Scroll down and tap{' '}
                    <strong>"Add to Home Screen"</strong>
                  </p>

                  <p>
                    3. Tap <strong>Add</strong> - ZebraLink now
                    appears as an app icon
                  </p>
                </div>

                <div>
                  <p className="font-medium text-foreground mb-1">
                    Android (Chrome)
                  </p>

                  <p>
                    1. Tap the <strong>three-dot menu</strong> in
                    the top right
                  </p>

                  <p>
                    2. Tap <strong>"Add to Home Screen"</strong>{' '}
                    or <strong>"Install App"</strong>
                  </p>

                  <p>
                    3. Tap <strong>Add</strong> - ZebraLink is
                    now on your home screen
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-2 pb-4">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            <img
              src={zebraLinkLogo}
              alt="ZebraLink"
              className="w-4 h-4"
            />

            Powered by ZebraLink
          </a>
        </div>
      </div>

      {/* Owner bottom bar */}
      {isOwner && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur border-t border-border px-4 py-3">
          <div className="max-w-md mx-auto space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
              <span className="flex items-center gap-1.5">
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    profile.is_active !== false
                      ? 'bg-green-500'
                      : 'bg-red-500'
                  }`}
                />

                Card{' '}
                {profile.is_active !== false
                  ? 'Active'
                  : 'Inactive'}
              </span>

              <span className="flex items-center gap-1.5">
                <Share2 className="w-3 h-3" />

                Lead Capture{' '}
                {profile.lead_capture_enabled !== false
                  ? 'On'
                  : 'Off'}
              </span>
            </div>

            <div className="flex gap-3">
              <Button
                variant="gold-outline"
                className="flex-1"
                onClick={() => navigate('/my-card')}
              >
                <QrCode className="w-4 h-4 mr-2" />
                View QR Code
              </Button>

              <Button
                variant="gold"
                className="flex-1"
                onClick={() =>
                  navigate('/dashboard?tab=profile')
                }
              >
                <Settings className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}