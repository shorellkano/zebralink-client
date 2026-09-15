import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { Menu, LogOut, Share2, ExternalLink, Plus, Lock, ArrowLeft, X, ToggleLeft, ToggleRight, Settings, User, QrCode, Users, ShoppingCart, Info, Shield, HelpCircle, SlidersHorizontal } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

const FREE_CARD_LIMIT = 3;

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
}

export default function MyCard() {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<CardProfile[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [profileLoading, setProfileLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [creatingCard, setCreatingCard] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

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
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user!.id);

    if (error) {
      const msg = `${error.message} (code: ${error.code})`;
      console.error('Error fetching profiles in MyCard:', error);
      setFetchError(msg);
    } else if (data) {
      const sorted = [...data].sort((a, b) => {
        if (a.is_primary && !b.is_primary) return -1;
        if (!a.is_primary && b.is_primary) return 1;
        const aDate = (a as any).created_at ? new Date((a as any).created_at).getTime() : 0;
        const bDate = (b as any).created_at ? new Date((b as any).created_at).getTime() : 0;
        return aDate - bDate;
      });
      setProfiles(sorted);
    }
    setProfileLoading(false);
  };

  // A user is unlimited if ANY of their profiles has nfc_purchased = true
  const hasUnlimitedCards = profiles.some(p => p.nfc_purchased === true);
  const atLimit = !hasUnlimitedCards && profiles.length >= FREE_CARD_LIMIT;

  const handleCreateCard = async () => {
    if (!user || creatingCard) return;

    if (atLimit) {
      toast({
        title: 'Card limit reached',
        description: 'Free accounts can have up to 3 digital cards. Purchase a physical NFC card to unlock unlimited cards.',
        variant: 'destructive',
      });
      return;
    }

    setCreatingCard(true);

    try {
      const base = (user.email?.split('@')[0] || 'user').toLowerCase().replace(/[^a-z0-9_-]/g, '');
      const username = `${base}-${Date.now().toString(36)}`;

      const { data, error } = await supabase
        .from('profiles')
        .insert({ user_id: user.id, username, email: user.email ?? '' })
        .select()
        .single();

      if (!error && data) {
        toast({ title: 'Card created!', description: 'Fill in your new card details below.' });
        navigate(`/dashboard?profileId=${data.id}&tab=profile`);
      } else {
        const errMsg = error ? `${error.message} (code: ${error.code})` : 'Unknown error';
        toast({ title: 'Could not create card', description: errMsg, variant: 'destructive' });
      }
    } catch (err: any) {
      toast({ title: 'Unexpected error', description: err?.message || String(err), variant: 'destructive' });
    } finally {
      setCreatingCard(false);
    }
  };

  const profile = profiles[activeIndex] ?? null;
  const brandPrimary = profile?.brand_primary || '#F5C518';
  const profileUrl = profile ? `${window.location.origin}/${profile.username}` : '';

  const toggleIsActive = async () => {
    if (!profile) return;
    const newVal = !(profile.is_active ?? true);
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: newVal })
      .eq('id', profile.id);
    if (error) {
      toast({ title: 'Failed to update', description: error.message, variant: 'destructive' });
    } else {
      setProfiles(prev => prev.map((p, i) => i === activeIndex ? { ...p, is_active: newVal } : p));
      toast({ title: newVal ? 'Card activated' : 'Card deactivated', description: newVal ? 'Visitors can now see your card.' : 'Your card is now hidden from visitors.' });
    }
  };

  const toggleLeadCapture = async () => {
    if (!profile) return;
    const newVal = !(profile.lead_capture_enabled ?? true);
    const { error } = await supabase
      .from('profiles')
      .update({ lead_capture_enabled: newVal })
      .eq('id', profile.id);
    if (error) {
      toast({ title: 'Failed to update', description: error.message, variant: 'destructive' });
    } else {
      setProfiles(prev => prev.map((p, i) => i === activeIndex ? { ...p, lead_capture_enabled: newVal } : p));
      toast({ title: newVal ? 'Lead capture enabled' : 'Lead capture disabled', description: newVal ? 'Visitors can now share their contact.' : 'Lead capture form is now hidden.' });
    }
  };

  const handleShare = async () => {
    if (!profileUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: profile?.name || 'My ZebraLink Card',
          text: 'Check out my digital business card',
          url: profileUrl,
        });
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(profileUrl);
      toast({ title: 'Link copied!', description: 'Your profile link has been copied to clipboard.' });
    }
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
        <Button variant="gold" onClick={() => { setFetchError(null); setProfileLoading(true); fetchProfiles(); }}>
          Try Again
        </Button>
        <button onClick={handleSignOut} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
          <LogOut className="w-3.5 h-3.5 inline mr-1" />
          Sign Out
        </button>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center gap-4">
        <p className="text-muted-foreground">Set up your profile first to get your digital card.</p>
        <Button variant="gold" onClick={() => navigate('/dashboard')}>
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
            onClick={() => window.history.length > 1 ? window.history.back() : (window.location.href = '/')}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors pr-1"
            data-testid="button-back"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-7 h-7" />
            <span className="font-bold text-sm text-foreground">ZebraLink</span>
          </a>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDrawerOpen(true)}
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
          {/* Card label badge */}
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

          {/* Profile info */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative mb-3">
              {profile?.profile_photo_url ? (
                <img
                  src={profile.profile_photo_url}
                  alt={profile.name || 'Profile'}
                  className="w-20 h-20 rounded-full object-cover"
                  style={{ border: `2px solid ${brandPrimary}` }}
                />
              ) : (
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold"
                  style={{ background: `${brandPrimary}25`, color: brandPrimary }}
                >
                  {(profile?.name || profile?.username)?.[0]?.toUpperCase()}
                </div>
              )}
              {profile?.company_logo_url && (
                <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full overflow-hidden border-2 border-background bg-background">
                  <img src={profile.company_logo_url} alt="Logo" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            <h1 className="text-xl font-bold text-foreground">
              {profile?.name || profile?.username}
            </h1>
            {profile?.title && (
              <p className="text-sm text-muted-foreground">{profile.title}</p>
            )}
            {profile?.company && (
              <p className="text-xs text-muted-foreground">{profile.company}</p>
            )}
          </div>

          {/* QR Code */}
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
            Show this QR code for people to scan and view your profile
          </p>

          {/* Action buttons */}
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
              onClick={() => navigate(`/${profile?.username}`)}
              data-testid="button-preview"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Preview
            </Button>
          </div>
        </div>
      </main>

      {/* Profile Switcher */}
      <div className="border-t border-border bg-background/95 px-4 py-3">
        <div className="flex items-center gap-2 max-w-sm mx-auto">
          <p className="text-xs text-muted-foreground shrink-0 font-medium">My Cards</p>
          <div className="flex-1 flex gap-2 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
            {profiles.map((p, i) => {
              const color = p.brand_primary || '#F5C518';
              const isActive = i === activeIndex;
              return (
                <button
                  key={p.id}
                  onClick={() => setActiveIndex(i)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shrink-0 transition-all"
                  style={{
                    border: `1px solid ${isActive ? color : 'transparent'}`,
                    background: isActive ? `${color}18` : 'hsl(var(--muted))',
                    color: isActive ? color : 'hsl(var(--muted-foreground))',
                  }}
                  data-testid={`button-card-${p.id}`}
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                  {p.profile_label || p.company || p.username}
                </button>
              );
            })}
          </div>
          <button
            onClick={handleCreateCard}
            disabled={creatingCard}
            className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors disabled:opacity-50 ${
              atLimit
                ? 'border border-muted-foreground/30 text-muted-foreground cursor-not-allowed'
                : 'border border-dashed border-primary/50 text-primary hover:border-primary hover:bg-primary/10'
            }`}
            title={atLimit ? 'Upgrade to NFC card for unlimited cards' : 'Add new card'}
            data-testid="button-add-card"
          >
            {atLimit ? <Lock className="w-3.5 h-3.5" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Slide-in Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60" onClick={() => setDrawerOpen(false)} />
          <div className="w-72 bg-card border-l border-border flex flex-col h-full shadow-2xl">

            {/* Drawer Header: avatar + name + email + close */}
            <div className="px-5 pt-5 pb-4 border-b border-border">
              <div className="flex items-start justify-between mb-4">
                {/* Dual circles */}
                <div className="relative">
                  {profile?.profile_photo_url ? (
                    <img
                      src={profile.profile_photo_url}
                      alt={profile.name || 'Profile'}
                      className="w-14 h-14 rounded-full object-cover border-2 border-border"
                    />
                  ) : (
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold border-2 border-border"
                      style={{ background: `${brandPrimary}25`, color: brandPrimary }}
                    >
                      {(profile?.name || profile?.username)?.[0]?.toUpperCase()}
                    </div>
                  )}
                  {profile?.company_logo_url && (
                    <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full overflow-hidden border-2 border-card bg-background">
                      <img src={profile.company_logo_url} alt="Company" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                  data-testid="button-close-drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="font-semibold text-foreground text-sm leading-tight">{profile?.name || profile?.username}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>

              {/* Profile On/Off segmented toggle */}
              <div className="flex mt-4 rounded-lg border border-border overflow-hidden text-sm font-semibold">
                <button
                  onClick={() => { if ((profile?.is_active ?? true) !== false) toggleIsActive(); }}
                  className={`flex-1 py-2 transition-colors ${(profile?.is_active ?? true) === false ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'}`}
                  data-testid="drawer-profile-off"
                >
                  Profile Off
                </button>
                <button
                  onClick={() => { if ((profile?.is_active ?? true) === false) toggleIsActive(); }}
                  className={`flex-1 py-2 transition-colors ${(profile?.is_active ?? true) !== false ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'}`}
                  data-testid="drawer-profile-on"
                >
                  Profile On
                </button>
              </div>
            </div>

            {/* Nav items */}
            <div className="flex-1 overflow-y-auto py-2">
              {[
                { icon: User, label: 'My Profile', action: () => { setDrawerOpen(false); if (profile) navigate(`/${profile.username}`); } },
                { icon: SlidersHorizontal, label: 'Edit Profile', action: () => { setDrawerOpen(false); navigate(profile ? `/dashboard?profileId=${profile.id}&tab=profile` : '/dashboard?tab=profile'); } },
                { icon: QrCode, label: 'My QR Code', action: () => setDrawerOpen(false) },
                { icon: Users, label: 'My Leads', action: () => { setDrawerOpen(false); navigate('/dashboard?tab=leads'); } },
                { icon: ShoppingCart, label: 'Buy NFC Card', action: () => { setDrawerOpen(false); navigate('/brands'); } },
                { icon: Share2, label: `Lead Capture: ${(profile?.lead_capture_enabled ?? true) ? 'On' : 'Off'}`, action: () => { toggleLeadCapture(); }, highlight: true },
                { icon: Info, label: 'About ZebraLink', action: () => { setDrawerOpen(false); navigate('/about'); } },
                { icon: Shield, label: 'Privacy Policy', action: () => { setDrawerOpen(false); navigate('/privacy'); } },
                { icon: HelpCircle, label: 'Help & Support', action: () => { window.open('https://wa.me/2348027244825', '_blank'); setDrawerOpen(false); } },
              ].map(({ icon: Icon, label, action, highlight }) => (
                <button
                  key={label}
                  onClick={action}
                  className={`w-full flex items-center gap-3 px-5 py-3 hover:bg-muted/60 transition-colors text-left ${highlight ? 'text-primary' : 'text-foreground'}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${highlight ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="text-sm font-medium">{label}</span>
                  {highlight && (
                    <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${(profile?.lead_capture_enabled ?? true) ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {(profile?.lead_capture_enabled ?? true) ? 'On' : 'Off'}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Logout at bottom */}
            <div className="px-4 pb-5 pt-3 border-t border-border">
              <button
                onClick={() => { setDrawerOpen(false); handleSignOut(); }}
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
