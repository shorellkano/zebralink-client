import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePageMeta } from '@/hooks/use-page-meta';
import { usePWAInstall } from '@/hooks/use-pwa-install';
import { NfcOrderModal } from '@/components/NfcOrderModal';
import { Footer } from '@/components/Footer';
import { SeoSchema } from '@/components/SeoSchema';
import { MarketingHeader } from '@/components/MarketingHeader';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  ArrowRight, IdCard, Building2, ShieldCheck, Check, Smartphone, Wifi,
  CalendarCheck, Download, Share, Users, ContactRound, LockKeyhole, CreditCard,
} from 'lucide-react';
import personalShowcase from '@/assets/zebralink-personal-showcase.webp';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

const primaryButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#FFD32A] px-5 py-3 text-sm font-bold text-[#163775] transition-colors hover:bg-yellow-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-300';
const secondaryButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/45 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

const benefits = [
  { icon: ShieldCheck, title: 'Verify representatives', description: 'Give customers a way to check a representative’s organisation affiliation.' },
  { icon: Users, title: 'Protect business relationships', description: 'Keep the leads captured through Enterprise in the organisation’s workspace.' },
  { icon: LockKeyhole, title: 'Manage staff access', description: 'Centralise staff profiles and manage permissions as your team changes.' },
];

export default function Index() {
  const { user } = useAuth();
  const [showNfcOrder, setShowNfcOrder] = useState(false);
  const [showEventMode, setShowEventMode] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const { canInstall, isInstalled, isIOS, install } = usePWAInstall();

  usePageMeta({
    title: 'ZebraLink | Digital & NFC Business Cards for People and Organisations',
    description: 'Connect with confidence. Create and share digital business cards, capture leads and explore ZebraLink Enterprise for representative verification and organisation-owned business relationships.',
    ogUrl: 'https://zebralinkcard.com/',
  });

  const cardPath = user ? '/my-card' : '/auth?mode=signup';
  const handleInstall = async () => {
    if (canInstall && !isIOS) {
      try {
        if (await install()) return;
      } catch {
        // Fall back to the browser's manual installation instructions.
      }
    }
    setShowInstallModal(true);
  };

  return (
    <div className="min-h-screen bg-[#F3F7FF] text-[#143673]">
      <SeoSchema />
      <MarketingHeader />
      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-[#1948AE] via-[#1B53BF] to-[#246BDC] text-white">
          <div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full border-[50px] border-white/5" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-9 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.03fr_1fr] lg:gap-14 lg:py-24">
            <div>
              <p className="mb-5 text-sm font-bold tracking-wide text-[#FFD32A]">One Tap. Infinite Connection.</p>
              <h1 className="max-w-xl text-[clamp(2.6rem,6.2vw,5.05rem)] font-extrabold leading-[1.04] tracking-[-0.045em]">
                Connect with confidence. <span className="text-[#FFD32A]">Do business with trust.</span>
              </h1>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-blue-50 sm:text-lg">
                Share your professional identity, capture valuable business connections and help your organisation build relationships with greater trust.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={cardPath} className={primaryButton}>{user ? 'Go to my card' : 'Get started free'} <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/for-enterprise" className={secondaryButton}>Explore Enterprise <ArrowRight className="h-4 w-4" /></Link>
              </div>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-blue-50">
                <Link to="/demo" data-testid="button-view-demo" className="inline-flex items-center gap-2 hover:text-yellow-300">
                  <Smartphone className="h-4 w-4" /> See a live demo card
                </Link>
                <button type="button" onClick={handleInstall} data-testid="button-download-app" className="inline-flex items-center gap-2 hover:text-yellow-300">
                  {isIOS ? <Share className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                  {isInstalled ? 'App installed' : isIOS ? 'Add to home screen' : 'Install app'}
                </button>
              </div>
            </div>

            <figure className="relative min-w-0">
              <img
                src={personalShowcase}
                alt="Illustrative ZebraLink digital business card and blue NFC card featuring Nigerian professional Tolu Adebayo"
                width={1440}
                height={960}
                fetchPriority="high"
                className="aspect-[3/2] w-full rounded-2xl object-cover shadow-[0_24px_70px_rgba(11,39,103,0.35)]"
              />
              <figcaption className="mt-3 text-right text-xs text-blue-100">Illustrative profile and NFC card</figcaption>
            </figure>
          </div>
        </section>

        <div className="border-b border-blue-100 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-5 py-6 text-xs font-bold text-[#16439E] sm:px-8 sm:text-sm md:grid-cols-4">
            {[
              { icon: Wifi, label: 'Tap or scan to connect' },
              { icon: ContactRound, label: 'Capture valuable leads' },
              { icon: ShieldCheck, label: 'Built around trust' },
              { icon: CreditCard, label: 'Up to 3 cards free' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5"><Icon className="h-5 w-5 shrink-0 text-[#2462CB]" aria-hidden="true" />{label}</div>
            ))}
          </div>
        </div>

        <section id="personal" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-14 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#123776] sm:text-4xl">One platform. Three ways to connect.</h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#49638F]">For individuals building their network, brands sharing their identity and organisations protecting their reputation.</p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <article className="flex flex-col rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#E8F0FF] text-[#174AB7]"><IdCard className="h-6 w-6" /></div>
                <p className="text-sm font-extrabold uppercase tracking-wider text-[#174AB7]">Personal</p>
              </div>
              <h3 className="text-2xl font-extrabold leading-tight tracking-tight">Make every connection count.</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#49638F]">Your professional identity, always within reach.</p>
              <ul className="my-6 space-y-3 text-sm font-medium">
                {['Digital business cards', 'QR and NFC sharing', 'Lead capture and WhatsApp follow-up', 'Event Mode for better follow-up', 'Up to 3 digital cards free'].map(item => (
                  <li key={item} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2162C3]" />{item}</li>
                ))}
              </ul>
              <Link to={cardPath} className="mt-auto inline-flex min-h-11 items-center justify-between gap-2 rounded-lg bg-[#174AB7] px-4 py-3 text-sm font-bold text-white hover:bg-[#123E9C]">{user ? 'Open my card' : 'Create your free card'}<ArrowRight className="h-4 w-4" /></Link>
            </article>

            <article className="flex flex-col rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#E8F0FF] text-[#174AB7]"><Building2 className="h-6 w-6" /></div>
                <p className="text-sm font-extrabold uppercase tracking-wider text-[#174AB7]">Brands</p>
              </div>
              <h3 className="text-2xl font-extrabold leading-tight tracking-tight">Make your brand memorable.</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#49638F]">Smart cards that bring your visual identity to every introduction.</p>
              <ul className="my-6 space-y-3 text-sm font-medium">
                {['Custom-branded NFC cards', '2-in-1 corporate ID and business cards', 'Professional team presentation', 'Bulk orders from 5 units'].map(item => (
                  <li key={item} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2162C3]" />{item}</li>
                ))}
              </ul>
              <p className="mb-4 text-sm font-semibold text-[#174AB7]">From ₦20,000 per card (minimum 5)</p>
              <Link to="/brands" className="mt-auto inline-flex min-h-11 items-center justify-between gap-2 rounded-lg border border-[#174AB7] px-4 py-3 text-sm font-bold text-[#174AB7] hover:bg-blue-50">Explore branded cards<ArrowRight className="h-4 w-4" /></Link>
            </article>

            <article className="flex flex-col rounded-2xl bg-[#174AB7] p-6 text-white shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-yellow-300/15 text-[#FFD32A]"><ShieldCheck className="h-6 w-6" /></div>
                <p className="text-sm font-extrabold uppercase tracking-wider text-[#FFD32A]">Enterprise</p>
              </div>
              <h3 className="text-2xl font-extrabold leading-tight tracking-tight">Protect the relationships you build.</h3>
              <p className="mt-3 text-sm leading-relaxed text-blue-100">Connect your team’s digital identities with your organisation.</p>
              <ul className="my-6 space-y-3 text-sm font-medium">
                {['Representative verification', 'Centralised staff identities', 'Organisation-owned captured leads', 'Staff roles and access management'].map(item => (
                  <li key={item} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD32A]" />{item}</li>
                ))}
              </ul>
              <Link to="/for-enterprise" className={primaryButton + ' mt-auto justify-between'}>Explore Enterprise<ArrowRight className="h-4 w-4" /></Link>
            </article>
          </div>
        </section>

        <section id="enterprise" className="bg-[#123C90] text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-[#FFD32A]">ZebraLink Enterprise</p>
              <h2 className="mt-4 max-w-xl text-4xl font-extrabold leading-tight tracking-[-0.035em] sm:text-5xl">Your people. Your reputation. <span className="text-[#FFD32A]">Your business relationships.</span></h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-blue-50">Help customers verify who represents your organisation, while ensuring business relationships and captured leads remain with the organisation.</p>
              <Link to="/for-enterprise" className={primaryButton + ' mt-7'}>Discover Enterprise <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="space-y-3">
              {benefits.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex items-start gap-4 rounded-xl border border-white/15 bg-[#2155AA] p-5">
                  <Icon className="mt-1 h-6 w-6 shrink-0 text-[#FFD32A]" aria-hidden="true" />
                  <div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-blue-100">{description}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-5 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2">
          <article className="rounded-2xl border border-blue-100 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <CreditCard className="h-6 w-6 text-[#174AB7]" />
              <h2 className="text-xl font-extrabold">Founders’ NFC Card</h2>
            </div>
            <div className="mt-4 flex items-baseline gap-3"><span className="text-4xl font-extrabold text-[#174AB7]">₦40,000</span><span className="text-sm text-[#49638F] line-through">₦50,000</span></div>
            <p className="mt-3 text-sm leading-relaxed text-[#49638F]">Founders price – limited time. Physical NFC tap card, QR code, lead capture, verified badge and Event Mode. Includes NFC access and up to 10 digital cards.</p>
            <button type="button" onClick={() => setShowNfcOrder(true)} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#174AB7] px-5 py-3 text-sm font-bold text-white hover:bg-[#123E9C]">Order your NFC card <ArrowRight className="h-4 w-4" /></button>
          </article>
          <article className="rounded-2xl bg-[#E3EDFF] p-6 sm:p-8">
            <div className="flex items-center gap-3"><CalendarCheck className="h-6 w-6 text-[#174AB7]" /><h2 className="text-xl font-extrabold">Event Mode</h2></div>
            <h3 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight">Turn introductions into follow-ups.</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#49638F]">Tag the contacts you capture by event and continue conversations on WhatsApp, even after the event ends.</p>
            <button type="button" data-testid="feature-event-mode" onClick={() => setShowEventMode(true)} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#174AB7] px-5 py-3 text-sm font-bold text-[#174AB7] hover:bg-white">See how Event Mode works <ArrowRight className="h-4 w-4" /></button>
          </article>
        </section>

        <section className="border-t border-blue-100 bg-white py-12 text-center sm:py-16">
          <div className="mx-auto max-w-2xl px-5">
            <img src={zebraLinkLogo} alt="" className="mx-auto h-11 w-11 rounded-lg bg-[#174AB7] p-1 object-contain" />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Your next connection starts here.</h2>
            <p className="mt-3 text-[#49638F]">Create your card or speak with us about your organisation.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to={cardPath} className={primaryButton}>{user ? 'My card' : 'Get started free'} <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/for-enterprise" className="inline-flex min-h-12 items-center rounded-xl border border-[#174AB7] px-5 py-3 text-sm font-bold text-[#174AB7] hover:bg-blue-50">For organisations</Link>
              {!user && <Link to="/auth" className="inline-flex min-h-12 items-center rounded-xl px-5 py-3 text-sm font-bold text-[#174AB7] hover:bg-blue-50">Sign in</Link>}
            </div>
          </div>
        </section>
      </main>

      <NfcOrderModal open={showNfcOrder} onClose={() => setShowNfcOrder(false)} />
      <Dialog open={showEventMode} onOpenChange={setShowEventMode}>
        <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl bg-[#16439E] text-white">
          <DialogHeader>
            <DialogTitle>Event Mode</DialogTitle>
            <DialogDescription className="text-blue-100">Turn every event into a lead pipeline.</DialogDescription>
          </DialogHeader>
          <ol className="space-y-4 text-sm">
            {[
              ['Activate before an event', 'Name your event, e.g. Lagos Tech Week.'],
              ['Capture contacts', 'Contacts captured are labelled with the event name automatically.'],
              ['Follow up via WhatsApp', 'Continue the conversation with context.'],
              ['Review your event results', 'See the leads captured at each event.'],
            ].map(([title, description], index) => (
              <li key={title} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#FFD32A] font-bold text-[#16439E]">{index + 1}</span>
                <div><p className="font-bold">{title}</p><p className="mt-1 text-blue-100">{description}</p></div>
              </li>
            ))}
          </ol>
          <button onClick={() => { setShowEventMode(false); setShowNfcOrder(true); }} className={primaryButton}>Get the Founders’ NFC Card</button>
        </DialogContent>
      </Dialog>
      <Dialog open={showInstallModal} onOpenChange={setShowInstallModal}>
        <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl bg-[#16439E] text-white">
          <DialogHeader>
            <DialogTitle>{isInstalled ? 'ZebraLink is installed' : 'Install ZebraLink'}</DialogTitle>
            <DialogDescription className="text-blue-100">{isInstalled ? 'Open ZebraLink from your home screen.' : 'Add ZebraLink to your home screen for quick access.'}</DialogDescription>
          </DialogHeader>
          {!isInstalled && (
            <ol className="list-decimal space-y-3 pl-5 text-sm text-blue-50">
              {isIOS ? (
                <><li>Open zebralinkcard.com in Safari.</li><li>Tap the Share icon.</li><li>Select Add to Home Screen, then Add.</li></>
              ) : (
                <><li>Open zebralinkcard.com in your mobile browser.</li><li>Open the browser menu.</li><li>Choose Install app or Add to Home Screen and confirm, if available.</li></>
              )}
            </ol>
          )}
          <button onClick={() => setShowInstallModal(false)} className={primaryButton}>Got it</button>
        </DialogContent>
      </Dialog>
      <div style={{ '--background': '219 75% 30%', '--border': '219 55% 45%', '--muted-foreground': '218 70% 88%', '--foreground': '0 0% 100%' } as CSSProperties}>
        <Footer />
      </div>
    </div>
  );
}
