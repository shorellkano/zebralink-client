import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePageMeta } from '@/hooks/use-page-meta';
import { Button } from '@/components/ui/button';
import { NfcOrderModal } from '@/components/NfcOrderModal';
import {
  ArrowRight,
  Sparkles,
  Wifi,
  BarChart3,
  Lock,
  Building2,
  CreditCard,
  Smartphone,
  CalendarCheck,
  Tag,
  MessageCircle,
  ChevronRight,
  Download,
  Share,
} from 'lucide-react';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import { Footer } from '@/components/Footer';
import { SeoSchema } from '@/components/SeoSchema';
import { usePWAInstall } from '@/hooks/use-pwa-install';

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [showNfcOrder, setShowNfcOrder] = useState(false);
  const [showEventMode, setShowEventMode] =
    useState(false);
  const [showInstallModal, setShowInstallModal] =
    useState(false);

  const {
    canInstall,
    isInstalled,
    isIOS,
    install,
  } = usePWAInstall();

  usePageMeta({
    title:
      'ZebraLink | Digital & NFC Business Cards',
    description:
      'Create digital and NFC business cards with ZebraLink. Share by QR or NFC tap, capture leads, manage multiple cards and follow up on WhatsApp - built for African professionals and businesses.',
    ogUrl: 'https://zebralinkcard.com/',
  });

  const handleInstall = async () => {
    if (canInstall && !isIOS) {
      install();
    }

    setShowInstallModal(true);
  };

  useEffect(() => {
    if (!showInstallModal) return;

    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowInstallModal(false);
      }
    };

    document.addEventListener(
      'keydown',
      handler
    );

    return () =>
      document.removeEventListener(
        'keydown',
        handler
      );
  }, [showInstallModal]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-hidden">
      <SeoSchema />

      <header className="py-4 px-4 relative z-10">

        <div className="container mx-auto flex items-center justify-between">

          <div className="flex items-center gap-2">
            <img
              src={zebraLinkLogo}
              alt="ZebraLink"
              className="w-9 h-9"
            />

            <span className="font-bold text-xl text-foreground tracking-tight">
              ZebraLink
            </span>
          </div>

          <Button
            variant="gold"
            size="sm"
            onClick={() =>
              navigate('/brands')
            }
          >
            Brands
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>

        </div>

      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-8 relative">

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-2xl mx-auto text-center relative z-10 animate-fade-in w-full">

          <div className="flex justify-center gap-1 mb-8">

            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={`w-1.5 rounded-full ${
                  i % 2 === 0
                    ? 'h-8 bg-foreground'
                    : 'h-6 bg-primary'
                }`}
              />
            ))}

          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-foreground mb-4 leading-[0.95] tracking-tight">
            Digital & NFC
            <br />
            <span className="text-gradient-gold">
              Business Cards for Africa
            </span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground mb-10 max-w-lg mx-auto leading-relaxed">
            Create, share and manage digital business cards with QR and NFC,
            capture leads and follow up through WhatsApp.
          </p>

          {user ? (
            <Button
              variant="gold"
              size="xl"
              onClick={() =>
                navigate('/my-card')
              }
              className="mb-3"
            >
              Go to My Card

              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          ) : (
            <Button
              variant="gold"
              size="xl"
              onClick={() =>
                navigate(
                  '/auth?mode=signup'
                )
              }
              className="mb-3"
            >
              Create Your Card - Free

              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          )}

          <div className="mb-3">

            <button
              onClick={() =>
                navigate('/demo')
              }
              data-testid="button-view-demo"
              className="flex items-center gap-2 mx-auto text-sm font-semibold text-primary hover:text-primary/80 transition-colors px-4 py-2 rounded-full border border-primary/30 hover:border-primary/60 bg-primary/5"
            >
              <Smartphone className="w-4 h-4" />

              See a Live Demo Card
            </button>

          </div>

          <div className="mb-14">

            <button
              onClick={handleInstall}
              data-testid="button-download-app"
              className="flex items-center gap-2 mx-auto text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2 rounded-full border border-border hover:border-primary/40 bg-background/50"
            >
              {isIOS ? (
                <Share className="w-4 h-4 text-primary" />
              ) : (
                <Download className="w-4 h-4 text-primary" />
              )}

              {isInstalled
                ? 'Installed - Find it on your phone'
                : isIOS
                ? 'Add to Home Screen'
                : 'Download as App'}
            </button>

          </div>

          {showInstallModal && (
            <div
              className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 px-4 pb-4 sm:pb-0"
              onClick={() =>
                setShowInstallModal(false)
              }
            >
              <div
                className="w-full max-w-sm bg-card border border-border rounded-2xl overflow-hidden shadow-2xl"
                onClick={(e) =>
                  e.stopPropagation()
                }
              >
                <div
                  style={{
                    height: '3px',
                    background:
                      'linear-gradient(90deg,#b8860b,#f5c518,#c8a000)',
                  }}
                />

                <div className="p-5">

                  <div className="flex items-center justify-between mb-4">

                    <p className="font-bold text-foreground text-base">
                      {isIOS
                        ? 'Add ZebraLink to Home Screen'
                        : isInstalled
                        ? 'Find ZebraLink on Your Phone'
                        : 'Installing ZebraLink'}
                    </p>

                    <button
                      onClick={() =>
                        setShowInstallModal(
                          false
                        )
                      }
                      className="text-muted-foreground hover:text-foreground text-xl leading-none"
                    >
                      &times;
                    </button>

                  </div>

                  {isIOS ? (
                    <ol className="space-y-3 text-sm text-muted-foreground">

                      <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold">
                          1
                        </span>

                        <span>
                          Open{' '}
                          <strong className="text-foreground">
                            zebralinkcard.com
                          </strong>{' '}
                          in{' '}
                          <strong className="text-foreground">
                            Safari
                          </strong>{' '}
                          (not Chrome)
                        </span>
                      </li>

                      <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold">
                          2
                        </span>

                        <span>
                          Tap the{' '}
                          <strong className="text-foreground">
                            Share
                          </strong>{' '}
                          <Share className="w-3.5 h-3.5 inline mb-0.5" />{' '}
                          icon at the bottom of Safari
                        </span>
                      </li>

                      <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold">
                          3
                        </span>

                        <span>
                          Scroll down and tap{' '}
                          <strong className="text-foreground">
                            "Add to Home Screen"
                          </strong>
                        </span>
                      </li>

                      <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold">
                          4
                        </span>

                        <span>
                          Tap{' '}
                          <strong className="text-foreground">
                            Add
                          </strong>{' '}
                          - ZebraLink appears on your
                          home screen
                        </span>
                      </li>

                    </ol>
                  ) : (
                    <div className="space-y-4 text-sm">

                      <p className="text-muted-foreground text-xs">
                        Open{' '}
                        <strong className="text-foreground">
                          zebralinkcard.com
                        </strong>{' '}
                        in Chrome on your phone,
                        then:
                      </p>

                      <ol className="space-y-3 text-muted-foreground">

                        <li className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold">
                            1
                          </span>

                          <span>
                            Tap the{' '}
                            <strong className="text-foreground">
                              3 dots â‹®
                            </strong>{' '}
                            menu at the top-right of
                            Chrome
                          </span>
                        </li>

                        <li className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold">
                            2
                          </span>

                          <span>
                            Tap{' '}
                            <strong className="text-foreground">
                              "Add to Home Screen"
                            </strong>{' '}
                            or{' '}
                            <strong className="text-foreground">
                              "Install App"
                            </strong>
                          </span>
                        </li>

                        <li className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold">
                            3
                          </span>

                          <span>
                            Tap{' '}
                            <strong className="text-foreground">
                              Add
                            </strong>{' '}
                            to confirm
                          </span>
                        </li>

                        <li className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold">
                            4
                          </span>

                          <span>
                            ZebraLink will appear{' '}
                            <strong className="text-foreground">
                              directly on your home
                              screen
                            </strong>
                          </span>
                        </li>

                      </ol>

                    </div>
                  )}

                  <button
                    onClick={() =>
                      setShowInstallModal(false)
                    }
                    className="mt-5 w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
                  >
                    Got it
                  </button>

                </div>

              </div>
            </div>
          )}

          <button
            onClick={() =>
              setShowEventMode(true)
            }
            data-testid="feature-event-mode"
            className="w-full max-w-sm mx-auto mb-5 flex items-center gap-4 px-4 py-3.5 rounded-2xl border border-primary/50 bg-primary/5 hover:bg-primary/10 active:scale-[0.98] transition-all text-left group"
            style={{
              boxShadow:
                '0 0 20px rgba(245,197,24,0.08)',
            }}
          >
            <div className="w-11 h-11 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/30 transition-colors">
              <CalendarCheck className="w-5 h-5 text-primary" />
            </div>

            <div className="flex-1 min-w-0">

              <div className="flex items-center gap-2 mb-0.5">

                <p className="text-sm font-bold text-foreground">
                  Event Mode
                </p>

                <span className="text-[9px] font-bold text-primary bg-primary/15 px-1.5 py-0.5 rounded-full uppercase tracking-wide">
                  New
                </span>

              </div>

              <p className="text-xs text-muted-foreground">
                Auto-tag every contact by event
              </p>

            </div>

            <div className="flex items-center gap-1 text-primary flex-shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
              <ChevronRight className="w-4 h-4" />
            </div>

          </button>

          <div className="grid grid-cols-4 gap-3 mb-16 max-w-sm mx-auto w-full">

            {[
              {
                icon: Wifi,
                label: 'QR & NFC',
                desc: 'Tap or scan',
              },
              {
                icon: BarChart3,
                label: 'Lead Capture',
                desc: 'Every connection',
              },
              {
                icon: Lock,
                label: 'You Control',
                desc: 'Your privacy',
              },
              {
                icon: CreditCard,
                label: '3 Cards Free',
                desc: 'Up to 3 digital cards',
              },
            ].map(
              ({
                icon: Icon,
                label,
                desc,
              }) => (
                <div
                  key={label}
                  className="text-center"
                  data-testid={`feature-${label
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`}
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center mx-auto mb-2">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>

                  <p className="text-xs font-semibold text-foreground leading-tight">
                    {label}
                  </p>

                  <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                    {desc}
                  </p>
                </div>
              )
            )}

          </div>

          <div className="bg-card border border-primary/20 rounded-2xl p-5 max-w-sm mx-auto mb-6">

            <div className="flex items-center justify-center gap-2 mb-2">

              <Sparkles className="w-4 h-4 text-primary" />

              <span className="font-semibold text-sm text-foreground">
                Founders' NFC Card
              </span>

            </div>

            <div className="flex items-baseline justify-center gap-2 mb-1">

              <p className="text-2xl font-bold text-primary">
                â‚¦40,000
              </p>

              <span className="text-xs text-muted-foreground line-through">
                â‚¦50,000
              </span>

            </div>

            <p className="text-xs text-primary/80 font-medium mb-1">
              Founders price - limited time
            </p>

            <p className="text-xs text-muted-foreground mb-1">
              Physical NFC tap card Â· QR code Â·
              Lead capture Â· Verified badge Â·{' '}
              <strong className="text-primary">
                Event Mode
              </strong>
            </p>

            <p className="text-xs text-muted-foreground mb-3">
              Includes NFC access + up to 10 digital cards on your account.
            </p>

            <Button
              variant="gold-outline"
              className="w-full"
              size="sm"
              onClick={() =>
                setShowNfcOrder(true)
              }
            >
              Order Your NFC Card
            </Button>

          </div>

          <div className="bg-card border border-primary/30 rounded-2xl p-5 max-w-sm mx-auto mb-12">

            <div className="flex items-center gap-2 mb-2">

              <Building2 className="w-4 h-4 text-primary" />

              <span className="text-xs font-bold text-primary uppercase tracking-wider">
                For Brands & Companies
              </span>

            </div>

            <h2 className="text-base font-bold text-foreground mb-1">
              2-in-1 Corporate Smart Card
            </h2>

            <div className="flex gap-2 flex-wrap mb-3">

              <div className="flex items-center gap-1 bg-primary/10 border border-primary/20 rounded-full px-2.5 py-1 text-xs text-foreground">
                <Smartphone className="w-3 h-3 text-primary" />
                Digital Business Card
              </div>

              <div className="flex items-center gap-1 bg-primary/10 border border-primary/20 rounded-full px-2.5 py-1 text-xs text-foreground">
                <CreditCard className="w-3 h-3 text-primary" />
                Corporate ID Card
              </div>

            </div>

            <p className="text-xs text-muted-foreground mb-4">
              From â‚¦20,000/card - minimum 5
              units. Custom brand design, lead
              capture and NFC included.
            </p>

            <Button
              variant="gold"
              className="w-full"
              size="sm"
              onClick={() =>
                navigate('/brands')
              }
            >
              See Corporate Pricing

              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

          </div>

        </div>

      </main>

      <NfcOrderModal
        open={showNfcOrder}
        onClose={() => setShowNfcOrder(false)}
      />

      {showEventMode && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() =>
            setShowEventMode(false)
          }
        >
          <div
            className="bg-card rounded-2xl border border-primary/30 w-full max-w-sm overflow-hidden"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div className="bg-gradient-to-r from-primary/20 to-primary/5 border-b border-primary/20 px-5 py-4">

              <div className="flex items-center justify-between">

                <div>

                  <div className="flex items-center gap-2 mb-1">

                    <div className="w-5 h-5 rounded-md bg-primary/20 flex items-center justify-center">
                      <Sparkles className="w-3 h-3 text-primary" />
                    </div>

                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
                      ZebraLink Intelligence
                    </span>

                  </div>

                  <h3 className="text-base font-extrabold text-foreground">
                    Event Mode
                  </h3>

                  <p className="text-xs text-muted-foreground mt-0.5">
                    Turn every event into a lead
                    pipeline
                  </p>

                </div>

                <button
                  onClick={() =>
                    setShowEventMode(false)
                  }
                  className="text-muted-foreground hover:text-foreground transition-colors ml-4 flex-shrink-0"
                >
                  <ChevronRight className="w-5 h-5 rotate-90" />
                </button>

              </div>

            </div>

            <div className="px-5 py-4 space-y-3">

              {[
                {
                  icon: CalendarCheck,
                  title:
                    'Activate before an event',
                  desc:
                    'Name your event, e.g. "Lagos Tech Week 2026"',
                },
                {
                  icon: Tag,
                  title:
                    'Every scan is auto-tagged',
                  desc:
                    'Contacts captured are labelled with the event name automatically',
                },
                {
                  icon: MessageCircle,
                  title:
                    'Follow up via WhatsApp',
                  desc:
                    '"Hi Tunde, great connecting at Lagos Tech Week!"',
                },
                {
                  icon: BarChart3,
                  title:
                    'See your event ROI',
                  desc:
                    '"You captured 87 leads at XYZ Conference"',
                },
              ].map(
                (
                  {
                    icon: Icon,
                    title,
                    desc,
                  },
                  i,
                  arr
                ) => (
                  <div
                    key={title}
                    className="flex gap-3"
                  >
                    <div className="flex flex-col items-center gap-1 flex-shrink-0">

                      <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5 text-primary" />
                      </div>

                      {i <
                        arr.length - 1 && (
                        <div className="w-px flex-1 bg-border" />
                      )}

                    </div>

                    <div className="pb-3">

                      <p className="text-xs font-bold text-foreground">
                        {title}
                      </p>

                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {desc}
                      </p>

                    </div>

                  </div>
                )
              )}

            </div>

            <div className="bg-primary/8 border-t border-primary/20 px-5 py-3 flex items-center justify-between">

              <div>
                <p className="text-xs text-foreground font-medium">
                  Included with your{' '}
                  <span className="text-primary font-bold">
                    Founders' NFC Card
                  </span>
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  NFC access + up to 10 digital cards on your account
                </p>
              </div>

              <button
                onClick={() => {
                  setShowEventMode(false);
                  navigate('/brands');
                }}
                className="text-xs text-primary font-bold hover:opacity-80 transition-opacity flex items-center gap-1"
              >
                Get yours

                <ChevronRight className="w-3.5 h-3.5" />
              </button>

            </div>

          </div>
        </div>
      )}

      <Footer />

    </div>
  );
}
