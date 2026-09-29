import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';

import {
  Menu,
  LogOut,
  Share2,
  ExternalLink,
  Plus,
  Lock,
  ArrowLeft,
  X,
  Settings,
  User,
  QrCode,
  Users,
  ShoppingCart,
  Info,
  Shield,
  HelpCircle,
  SlidersHorizontal,
  Pencil,
  Star,
  CheckCircle2,
  LayoutDashboard,
  Building2,
} from 'lucide-react';

import { toast } from '@/hooks/use-toast';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

const FREE_CARD_LIMIT = 3;
const NFC_CARD_LIMIT = 10;

interface CardProfile {
  id: string;
  username: string;
  name: string | null;
  title: string | null;
  company: string | null;
  profile_photo_url: string | null;
  profile_label: string | null;
  brand_primary: string | null;
  brand_accent: string | null;
  is_primary: boolean | null;
  nfc_purchased: boolean | null;
  is_active: boolean | null;
  lead_capture_enabled: boolean | null;
  company_logo_url: string | null;
  created_at: string | null;
}

export default function MyCard() {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();

  const [profiles, setProfiles] = useState<CardProfile[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const [profileLoading, setProfileLoading] =
    useState(true);

  const [fetchError, setFetchError] =
    useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [settingPrimaryId, setSettingPrimaryId] =
    useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfiles();
    }
  }, [user]);

  const fetchProfiles = async () => {
    if (!user) {
      setProfileLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id);

    if (error) {
      const msg = `${error.message} (code: ${error.code})`;

      console.error(
        'Error fetching profiles in MyCard:',
        error,
      );

      setFetchError(msg);
    } else if (data) {
      const sorted = [...data].sort((a, b) => {
        if (a.is_primary && !b.is_primary) {
          return -1;
        }

        if (!a.is_primary && b.is_primary) {
          return 1;
        }

        const aDate = a.created_at
          ? new Date(a.created_at).getTime()
          : 0;

        const bDate = b.created_at
          ? new Date(b.created_at).getTime()
          : 0;

        return aDate - bDate;
      });

      setProfiles(sorted);
    }

    setProfileLoading(false);
  };

  // NFC entitlement is account-level.
  const hasNfcAccess = profiles.some(
    (profileItem) =>
      profileItem.nfc_purchased === true,
  );

  const cardLimit = hasNfcAccess
    ? NFC_CARD_LIMIT
    : FREE_CARD_LIMIT;

  const atLimit = profiles.length >= cardLimit;

  const handleCreateCard = () => {
    if (!user) return;

    if (atLimit) {
      toast({
        title: hasNfcAccess
          ? 'You have reached your 10-card limit'
          : 'You have reached your free card limit',
        description: hasNfcAccess
          ? 'ZebraLink NFC accounts can have up to 10 digital cards.'
          : 'Free accounts can have up to 3 digital cards. Get a ZebraLink NFC card to unlock up to 10 digital cards.',
        variant: 'destructive',
      });

      return;
    }

    navigate(
      '/dashboard?newCard=true&tab=profile',
    );
  };

  const getCardLabel = (
    profileItem: CardProfile,
  ) =>
    profileItem.profile_label ||
    profileItem.company ||
    profileItem.name ||
    profileItem.username;

  const getProfileUrl = (
    profileItem: CardProfile,
  ) =>
    `${window.location.origin}/${profileItem.username}`;

  const handleShareProfile = async (
    profileItem: CardProfile,
  ) => {
    const url = getProfileUrl(profileItem);

    if (navigator.share) {
      try {
        await navigator.share({
          title:
            profileItem.name ||
            'My ZebraLink Card',
          text:
            'Check out my digital business card',
          url,
        });
      } catch {
        // User cancelled native share.
      }

      return;
    }

    await navigator.clipboard.writeText(url);

    toast({
      title: 'Link copied!',
      description:
        'This card link has been copied to your clipboard.',
    });
  };

  const handleSetPrimary = async (
    profileId: string,
  ) => {
    if (!user || settingPrimaryId) return;

    const selected = profiles.find(
      (item) => item.id === profileId,
    );

    if (!selected || selected.is_primary) {
      return;
    }

    setSettingPrimaryId(profileId);

    try {
      const { error: clearError } =
        await supabase
          .from('profiles')
          .update({
            is_primary: false,
          })
          .eq('user_id', user.id)
          .neq('id', profileId);

      if (clearError) {
        throw clearError;
      }

      const { error: primaryError } =
        await supabase
          .from('profiles')
          .update({
            is_primary: true,
          })
          .eq('id', profileId)
          .eq('user_id', user.id);

      if (primaryError) {
        throw primaryError;
      }

      const nextProfiles = profiles
        .map((item) => ({
          ...item,
          is_primary:
            item.id === profileId,
        }))
        .sort((a, b) => {
          if (
            a.is_primary &&
            !b.is_primary
          ) {
            return -1;
          }

          if (
            !a.is_primary &&
            b.is_primary
          ) {
            return 1;
          }

          const aDate = a.created_at
            ? new Date(
                a.created_at,
              ).getTime()
            : 0;

          const bDate = b.created_at
            ? new Date(
                b.created_at,
              ).getTime()
            : 0;

          return aDate - bDate;
        });

      setProfiles(nextProfiles);

      setActiveIndex(
        Math.max(
          0,
          nextProfiles.findIndex(
            (item) =>
              item.id === profileId,
          ),
        ),
      );

      toast({
        title: 'Primary card updated',
        description: `${getCardLabel(
          selected,
        )} is now your primary card.`,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : String(error);

      toast({
        title:
          'Could not set primary card',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setSettingPrimaryId(null);
    }
  };

  const profile =
    profiles[activeIndex] ?? null;

  const brandPrimary =
    profile?.brand_primary || '#F5C518';

  const profileUrl = profile
    ? `${window.location.origin}/${profile.username}`
    : '';

  const toggleIsActive = async () => {
    if (!profile) return;

    const newVal = !(
      profile.is_active ?? true
    );

    const { error } = await supabase
      .from('profiles')
      .update({
        is_active: newVal,
      })
      .eq('id', profile.id);

    if (error) {
      toast({
        title: 'Failed to update',
        description: error.message,
        variant: 'destructive',
      });

      return;
    }

    setProfiles((prev) =>
      prev.map(
        (profileItem, index) =>
          index === activeIndex
            ? {
                ...profileItem,
                is_active: newVal,
              }
            : profileItem,
      ),
    );

    toast({
      title: newVal
        ? 'Card activated'
        : 'Card deactivated',
      description: newVal
        ? 'Visitors can now see your card.'
        : 'Your card is now hidden from visitors.',
    });
  };

  const toggleLeadCapture =
    async () => {
      if (!profile) return;

      const newVal = !(
        profile.lead_capture_enabled ??
        true
      );

      const { error } = await supabase
        .from('profiles')
        .update({
          lead_capture_enabled: newVal,
        })
        .eq('id', profile.id);

      if (error) {
        toast({
          title: 'Failed to update',
          description: error.message,
          variant: 'destructive',
        });

        return;
      }

      setProfiles((prev) =>
        prev.map(
          (profileItem, index) =>
            index === activeIndex
              ? {
                  ...profileItem,
                  lead_capture_enabled:
                    newVal,
                }
              : profileItem,
        ),
      );

      toast({
        title: newVal
          ? 'Lead capture enabled'
          : 'Lead capture disabled',
        description: newVal
          ? 'Visitors can now share their contact.'
          : 'Lead capture form is now hidden.',
      });
    };

  const handleShare = async () => {
    if (!profile) return;

    await handleShareProfile(profile);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center gap-4">
        <p className="text-muted-foreground text-sm max-w-xs">
          Could not load your cards.
        </p>

        <p className="text-xs font-mono bg-muted text-muted-foreground rounded px-3 py-2 max-w-sm break-all">
          {fetchError}
        </p>

        <Button
          variant="gold"
          onClick={() => {
            setFetchError(null);
            setProfileLoading(true);
            fetchProfiles();
          }}
        >
          Try Again
        </Button>

        <button
          onClick={handleSignOut}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <LogOut className="w-3.5 h-3.5 inline mr-1" />
          Sign Out
        </button>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center gap-4">
        <p className="text-muted-foreground">
          Set up your profile first to get
          your digital card.
        </p>

        <Button
          variant="gold"
          onClick={() =>
            navigate('/dashboard')
          }
        >
          <Settings className="w-4 h-4 mr-2" />
          Set Up Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              navigate('/dashboard')
            }
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors pr-1"
            data-testid="button-back"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <a
            href="/"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <img
              src={zebraLinkLogo}
              alt="ZebraLink"
              className="w-7 h-7"
            />

            <span className="font-bold text-sm text-foreground">
              ZebraLink
            </span>
          </a>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              setDrawerOpen(true)
            }
            title="Menu"
            data-testid="button-menu"
          >
            <Menu className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Card display */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-4">
        <div className="w-full max-w-sm">
          {profile?.profile_label && (
            <div className="flex justify-center mb-3">
              <span
                className="text-xs font-semibold px-3 py-1 rounded-full border"
                style={{
                  color: brandPrimary,
                  borderColor: `${brandPrimary}50`,
                  background: `${brandPrimary}18`,
                }}
                data-testid="text-card-label"
              >
                {profile.profile_label}
              </span>
            </div>
          )}

          <div className="flex flex-col items-center mb-6">
            <div className="relative mb-3">
              {profile?.profile_photo_url ? (
                <img
                  src={
                    profile.profile_photo_url
                  }
                  alt={
                    profile.name ||
                    'Profile'
                  }
                  className="w-20 h-20 rounded-full object-cover"
                  style={{
                    border: `2px solid ${brandPrimary}`,
                  }}
                />
              ) : (
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold"
                  style={{
                    background: `${brandPrimary}25`,
                    color: brandPrimary,
                  }}
                >
                  {(
                    profile?.name ||
                    profile?.username
                  )?.[0]?.toUpperCase()}
                </div>
              )}

              {profile?.company_logo_url && (
                <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full overflow-hidden border-2 border-background bg-background">
                  <img
                    src={
                      profile.company_logo_url
                    }
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <h1 className="text-xl font-bold text-foreground">
              {profile?.name ||
                profile?.username}
            </h1>

            {profile?.title && (
              <p className="text-sm text-muted-foreground">
                {profile.title}
              </p>
            )}

            {profile?.company && (
              <p className="text-xs text-muted-foreground">
                {profile.company}
              </p>
            )}
          </div>

          <div className="bg-white p-5 rounded-2xl mx-auto w-fit mb-4 gold-glow">
            <QRCodeSVG
              value={profileUrl}
              size={220}
              bgColor="#FFFFFF"
              fgColor="#0A0F2C"
              level="M"
              includeMargin={false}
            />
          </div>

          <p className="text-center text-xs text-muted-foreground mb-5">
            Show this QR code for people to
            scan and view your profile
          </p>

          <div className="flex gap-3">
            <Button
              variant="gold"
              className="flex-1"
              onClick={handleShare}
              data-testid="button-share"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>

            <Button
              variant="gold-outline"
              className="flex-1"
              onClick={() =>
                navigate(
                  `/${profile?.username}`,
                )
              }
              data-testid="button-preview"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Preview
            </Button>
          </div>
        </div>
      </main>

      {/* My Cards Manager */}
      <section className="border-t border-border bg-background/95 px-4 py-5">
        <div className="w-full max-w-4xl mx-auto">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  My Cards
                </h2>

                {hasNfcAccess ? (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border border-primary/30 bg-primary/10 text-primary">
                    NFC Plan ·{' '}
                    {profiles.length} of{' '}
                    {NFC_CARD_LIMIT} cards
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border border-border bg-muted text-muted-foreground">
                    Free · {profiles.length}{' '}
                    of {FREE_CARD_LIMIT}{' '}
                    cards
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground mt-1">
                Choose the card you want to
                view, edit, share or make
                primary.
              </p>
            </div>

            <button
              onClick={handleCreateCard}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                atLimit
                  ? 'border border-muted-foreground/30 text-muted-foreground bg-muted/30'
                  : 'border border-primary/40 text-primary hover:bg-primary/10'
              }`}
              title={
                atLimit
                  ? hasNfcAccess
                    ? 'NFC plan limit reached — maximum 10 digital cards'
                    : 'Free plan limit reached — get an NFC card to unlock up to 10 digital cards'
                  : 'Add new card'
              }
              data-testid="button-add-card"
            >
              {atLimit ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}

              {atLimit
                ? `${cardLimit}-card limit reached`
                : 'Add Card'}
            </button>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <p className="text-[11px] text-muted-foreground">
                {hasNfcAccess
                  ? 'NFC plan capacity'
                  : 'Free plan capacity'}
              </p>

              <p className="text-[11px] font-medium text-muted-foreground">
                {profiles.length} /{' '}
                {cardLimit}
              </p>
            </div>

            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    (profiles.length /
                      cardLimit) *
                      100,
                  )}%`,
                }}
              />
            </div>

            {atLimit &&
              !hasNfcAccess && (
                <div className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      You have used all 3
                      free cards.
                    </p>

                    <p className="text-xs text-muted-foreground mt-0.5">
                      Get a ZebraLink NFC
                      card to unlock up to
                      10 digital cards.
                    </p>
                  </div>

                  <Button
                    variant="gold-outline"
                    size="sm"
                    onClick={() =>
                      navigate('/brands')
                    }
                  >
                    Get NFC Card
                  </Button>
                </div>
              )}

            {atLimit &&
              hasNfcAccess && (
                <div className="mt-3 rounded-xl border border-border bg-muted/30 p-3">
                  <p className="text-sm font-semibold text-foreground">
                    You have reached your
                    10-card NFC plan limit.
                  </p>

                  <p className="text-xs text-muted-foreground mt-0.5">
                    This account can hold a
                    maximum of 10 digital
                    cards.
                  </p>
                </div>
              )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {profiles.map(
              (profileItem, index) => {
                const color =
                  profileItem.brand_primary ||
                  '#F5C518';

                const isSelected =
                  index === activeIndex;

                const isPrimary =
                  profileItem.is_primary ===
                  true;

                const isCardActive =
                  profileItem.is_active !==
                  false;

                return (
                  <article
                    key={profileItem.id}
                    className={`rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'border-primary/60 bg-primary/5 shadow-sm'
                        : 'border-border bg-card hover:border-primary/30'
                    }`}
                    data-testid={`card-manager-${profileItem.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() =>
                          setActiveIndex(
                            index,
                          )
                        }
                        className="relative shrink-0"
                        title="View this card"
                      >
                        {profileItem.profile_photo_url ? (
                          <img
                            src={
                              profileItem.profile_photo_url
                            }
                            alt={
                              profileItem.name ||
                              'Card'
                            }
                            className="w-11 h-11 rounded-full object-cover border"
                            style={{
                              borderColor: `${color}80`,
                            }}
                          />
                        ) : (
                          <div
                            className="w-11 h-11 rounded-full flex items-center justify-center font-bold border"
                            style={{
                              background: `${color}20`,
                              color,
                              borderColor: `${color}60`,
                            }}
                          >
                            {(
                              profileItem.name ||
                              profileItem.username
                            )?.[0]?.toUpperCase()}
                          </div>
                        )}

                        {isSelected && (
                          <span className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center border-2 border-card">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>

                      <button
                        onClick={() =>
                          setActiveIndex(
                            index,
                          )
                        }
                        className="flex-1 min-w-0 text-left"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-sm font-semibold text-foreground truncate max-w-[180px]">
                            {getCardLabel(
                              profileItem,
                            )}
                          </p>

                          {isPrimary && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                              <Star className="w-2.5 h-2.5" />
                              Primary
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {[
                            profileItem.name,
                            profileItem.title,
                            profileItem.company,
                          ]
                            .filter(Boolean)
                            .join(' · ') ||
                            profileItem.username}
                        </p>

                        <div className="flex items-center gap-2 mt-2 text-[10px]">
                          <span
                            className={`px-1.5 py-0.5 rounded-full border ${
                              isCardActive
                                ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500'
                                : 'border-border bg-muted text-muted-foreground'
                            }`}
                          >
                            {isCardActive
                              ? 'Active'
                              : 'Off'}
                          </span>

                          {profileItem.nfc_purchased && (
                            <span className="px-1.5 py-0.5 rounded-full border border-primary/20 bg-primary/10 text-primary">
                              NFC
                            </span>
                          )}
                        </div>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-border">
                      <button
                        onClick={() =>
                          setActiveIndex(
                            index,
                          )
                        }
                        className="text-xs rounded-md border border-border px-2 py-1.5 text-foreground hover:bg-muted transition-colors"
                      >
                        View
                      </button>

                      <button
                        onClick={() =>
                          navigate(
                            `/dashboard?profileId=${profileItem.id}&tab=profile`,
                          )
                        }
                        className="inline-flex items-center justify-center gap-1 text-xs rounded-md border border-border px-2 py-1.5 text-foreground hover:bg-muted transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          handleShareProfile(
                            profileItem,
                          )
                        }
                        className="inline-flex items-center justify-center gap-1 text-xs rounded-md border border-border px-2 py-1.5 text-foreground hover:bg-muted transition-colors"
                      >
                        <Share2 className="w-3 h-3" />
                        Share
                      </button>

                      <button
                        onClick={() =>
                          handleSetPrimary(
                            profileItem.id,
                          )
                        }
                        disabled={
                          isPrimary ||
                          settingPrimaryId ===
                            profileItem.id
                        }
                        className={`inline-flex items-center justify-center gap-1 text-xs rounded-md border px-2 py-1.5 transition-colors disabled:cursor-default ${
                          isPrimary
                            ? 'border-primary/30 bg-primary/10 text-primary'
                            : 'border-border text-foreground hover:bg-muted disabled:opacity-60'
                        }`}
                      >
                        <Star className="w-3 h-3" />

                        {isPrimary
                          ? 'Primary'
                          : settingPrimaryId ===
                              profileItem.id
                            ? 'Setting...'
                            : 'Set Primary'}
                      </button>
                    </div>
                  </article>
                );
              },
            )}
          </div>
        </div>
      </section>

      {/* Slide-in Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="flex-1 bg-black/60"
            onClick={() =>
              setDrawerOpen(false)
            }
          />

          <div className="w-72 bg-card border-l border-border flex flex-col h-full shadow-2xl">
            {/* Drawer Header */}
            <div className="px-5 pt-5 pb-4 border-b border-border">
              <div className="flex items-start justify-between mb-4">
                <div className="relative">
                  {profile?.profile_photo_url ? (
                    <img
                      src={
                        profile.profile_photo_url
                      }
                      alt={
                        profile.name ||
                        'Profile'
                      }
                      className="w-14 h-14 rounded-full object-cover border-2 border-border"
                    />
                  ) : (
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold border-2 border-border"
                      style={{
                        background: `${brandPrimary}25`,
                        color: brandPrimary,
                      }}
                    >
                      {(
                        profile?.name ||
                        profile?.username
                      )?.[0]?.toUpperCase()}
                    </div>
                  )}

                  {profile?.company_logo_url && (
                    <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full overflow-hidden border-2 border-card bg-background">
                      <img
                        src={
                          profile.company_logo_url
                        }
                        alt="Company"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <button
                  onClick={() =>
                    setDrawerOpen(false)
                  }
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                  data-testid="button-close-drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="font-semibold text-foreground text-sm leading-tight">
                {profile?.name ||
                  profile?.username}
              </p>

              <p className="text-xs text-muted-foreground mt-0.5">
                {user?.email}
              </p>

              <div className="flex mt-4 rounded-lg border border-border overflow-hidden text-sm font-semibold">
                <button
                  onClick={() => {
                    if (
                      (profile?.is_active ??
                        true) !== false
                    ) {
                      toggleIsActive();
                    }
                  }}
                  className={`flex-1 py-2 transition-colors ${
                    (profile?.is_active ??
                      true) === false
                      ? 'bg-foreground text-background'
                      : 'bg-muted text-muted-foreground'
                  }`}
                  data-testid="drawer-profile-off"
                >
                  Profile Off
                </button>

                <button
                  onClick={() => {
                    if (
                      (profile?.is_active ??
                        true) === false
                    ) {
                      toggleIsActive();
                    }
                  }}
                  className={`flex-1 py-2 transition-colors ${
                    (profile?.is_active ??
                      true) !== false
                      ? 'bg-foreground text-background'
                      : 'bg-muted text-muted-foreground'
                  }`}
                  data-testid="drawer-profile-on"
                >
                  Profile On
                </button>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-2">
              {[
                {
                  icon: User,
                  label: 'My Profile',
                  action: () => {
                    setDrawerOpen(false);

                    if (profile) {
                      navigate(
                        `/${profile.username}`,
                      );
                    }
                  },
                },

                {
                  icon: SlidersHorizontal,
                  label: 'Edit Profile',
                  action: () => {
                    setDrawerOpen(false);

                    navigate(
                      profile
                        ? `/dashboard?profileId=${profile.id}&tab=profile`
                        : '/dashboard?tab=profile',
                    );
                  },
                },

                {
                  icon: QrCode,
                  label: 'My QR Code',
                  action: () =>
                    setDrawerOpen(false),
                },

                {
                  icon: Users,
                  label: 'My Leads',
                  action: () => {
                    setDrawerOpen(false);

                    navigate(
                      '/dashboard?tab=leads',
                    );
                  },
                },

                {
                  icon: LayoutDashboard,
                  label: 'Dashboard',
                  action: () => {
                    setDrawerOpen(false);

                    navigate('/dashboard');
                  },
                },

                {
                  icon: Building2,
                  label: 'Enterprise',
                  action: () => {
                    setDrawerOpen(false);

                    navigate('/enterprise');
                  },
                },

                {
                  icon: ShoppingCart,
                  label: 'Buy NFC Card',
                  action: () => {
                    setDrawerOpen(false);

                    navigate('/brands');
                  },
                },

                {
                  icon: Share2,
                  label: `Lead Capture: ${
                    profile?.lead_capture_enabled ??
                    true
                      ? 'On'
                      : 'Off'
                  }`,
                  action: () => {
                    toggleLeadCapture();
                  },
                  highlight: true,
                },

                {
                  icon: Info,
                  label: 'About ZebraLink',
                  action: () => {
                    setDrawerOpen(false);

                    navigate('/about');
                  },
                },

                {
                  icon: Shield,
                  label: 'Privacy Policy',
                  action: () => {
                    setDrawerOpen(false);

                    navigate('/privacy');
                  },
                },

                {
                  icon: HelpCircle,
                  label: 'Help & Support',
                  action: () => {
                    window.open(
                      'https://wa.me/2348027244825',
                      '_blank',
                    );

                    setDrawerOpen(false);
                  },
                },
              ].map(
                ({
                  icon: Icon,
                  label,
                  action,
                  highlight,
                }) => (
                  <button
                    key={label}
                    onClick={action}
                    className={`w-full flex items-center gap-3 px-5 py-3 hover:bg-muted/60 transition-colors text-left ${
                      highlight
                        ? 'text-primary'
                        : 'text-foreground'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        highlight
                          ? 'text-primary'
                          : 'text-muted-foreground'
                      }`}
                    />

                    <span className="text-sm font-medium">
                      {label}
                    </span>

                    {highlight && (
                      <span
                        className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${
                          profile?.lead_capture_enabled ??
                          true
                            ? 'bg-primary/15 text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {profile?.lead_capture_enabled ??
                        true
                          ? 'On'
                          : 'Off'}
                      </span>
                    )}
                  </button>
                ),
              )}
            </div>

            {/* Logout */}
            <div className="px-4 pb-5 pt-3 border-t border-border">
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  void handleSignOut();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors font-semibold text-sm"
                data-testid="drawer-link-signout"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}