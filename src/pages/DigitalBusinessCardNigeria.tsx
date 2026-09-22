import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  Check,
  ContactRound,
  CreditCard,
  MessageCircle,
  Nfc,
  QrCode,
  Smartphone,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { NfcOrderModal } from '@/components/NfcOrderModal';
import { SeoSchema } from '@/components/SeoSchema';
import { usePageMeta } from '@/hooks/use-page-meta';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

const faqItems = [
  {
    question: 'What is a digital business card?',
    answer:
      'A digital business card is an online contact profile that can be shared by link, QR code or NFC tap. Unlike a printed paper card, the information can be updated without reprinting the card.',
  },
  {
    question: 'Can a business card capture leads?',
    answer:
      'Yes. ZebraLink is designed to do more than display your contact details. People you meet can share their details with you, helping you turn networking conversations into follow-up opportunities.',
  },
  {
    question: 'What is an NFC business card?',
    answer:
      'An NFC business card is a physical card with a contactless chip. When someone taps the card with a compatible smartphone, it can open your ZebraLink digital business card without requiring them to install an app.',
  },
  {
    question: 'Is a digital business card better than a paper business card?',
    answer:
      'They solve different needs. Paper business cards are familiar and simple, while digital cards can be updated, shared remotely, connected to QR or NFC, and used for lead capture. Many professionals use a digital card as a modern replacement or companion to printed cards.',
  },
  {
    question: 'Do I need an app to share a ZebraLink card?',
    answer:
      'No. ZebraLink cards are designed to open in a web browser. You can share your card through a link, QR code or NFC tap.',
  },
  {
    question: 'How many digital cards can I create?',
    answer:
      'A free ZebraLink account can create up to 3 digital cards. An account with NFC Plan access can create up to 10 digital cards.',
  },
  {
    question: 'Can I follow up with contacts on WhatsApp?',
    answer:
      'Yes. ZebraLink is built around practical networking workflows, including lead capture and WhatsApp follow-up after you meet someone.',
  },
];

const comparisonRows = [
  {
    label: 'Update contact details',
    paper: 'Usually requires reprinting',
    zebra: 'Update your digital card',
  },
  {
    label: 'Share remotely',
    paper: 'Limited',
    zebra: 'Send a link or QR code',
  },
  {
    label: 'Tap to share',
    paper: 'No',
    zebra: 'Yes with an NFC card',
  },
  {
    label: 'Capture the other person\'s details',
    paper: 'No built-in lead capture',
    zebra: 'Lead capture built into the experience',
  },
  {
    label: 'Follow up after networking',
    paper: 'Manual',
    zebra: 'Designed for WhatsApp follow-up',
  },
  {
    label: 'Multiple professional identities',
    paper: 'Separate printed cards',
    zebra: 'Up to 3 free or 10 with NFC Plan',
  },
];

export default function DigitalBusinessCardNigeria() {
  const navigate = useNavigate();
  const [showNfcOrder, setShowNfcOrder] = useState(false);

  usePageMeta({
    title: 'Digital Business Card Nigeria | ZebraLink NFC & QR',
    description:
      'Create a digital business card in Nigeria with QR, NFC, lead capture and WhatsApp follow-up. Start free or order a ZebraLink NFC card.',
    ogUrl: 'https://zebralinkcard.com/digital-business-card-nigeria',
  });

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'ZebraLink Digital Business Card Nigeria',
    serviceType: 'Digital and NFC business card platform',
    provider: {
      '@type': 'Organization',
      name: 'ZebraLink',
      url: 'https://zebralinkcard.com/',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Nigeria',
    },
    url: 'https://zebralinkcard.com/digital-business-card-nigeria',
    description:
      'Digital business cards with QR sharing, NFC options, lead capture and WhatsApp follow-up for professionals and teams in Nigeria.',
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SeoSchema />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceSchema),
        }}
      />

      <header className="border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
            aria-label="Go to ZebraLink home"
          >
            <img
              src={zebraLinkLogo}
              alt="ZebraLink"
              className="w-9 h-9"
            />
            <span className="font-bold text-xl tracking-tight">
              ZebraLink
            </span>
          </button>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/brands')}
              className="hidden sm:inline-flex"
            >
              For Brands
            </Button>

            <Button
              variant="gold"
              size="sm"
              onClick={() => navigate('/auth?mode=signup')}
            >
              Create Your Card
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-border/60">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[720px] rounded-full bg-primary/5 blur-3xl" />
          </div>

          <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary uppercase tracking-wider mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Digital Business Card Nigeria
              </div>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[0.98]">
                Digital Business Cards in Nigeria
                <span className="block text-gradient-gold mt-2">
                  That Do More Than Share Contact Details
                </span>
              </h1>

              <p className="mt-6 text-base md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
                ZebraLink combines a digital business card, QR sharing, optional NFC tap,
                lead capture and WhatsApp follow-up so networking can continue after the
                first introduction.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  variant="gold"
                  size="xl"
                  onClick={() => navigate('/auth?mode=signup')}
                  className="w-full sm:w-auto"
                >
                  Create Your Card - Free
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>

                <Button
                  variant="gold-outline"
                  size="xl"
                  onClick={() => setShowNfcOrder(true)}
                  className="w-full sm:w-auto"
                >
                  Order an NFC Card
                  <Nfc className="w-5 h-5 ml-2" />
                </Button>
              </div>

              <div className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs md:text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-primary" />
                  Up to 3 digital cards free
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-primary" />
                  QR sharing
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-primary" />
                  NFC option
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-primary" />
                  No app required to view
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
              Beyond the standard business card
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              A business card should help you remember the connection, not just the name.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Traditional paper business cards remain useful for simple introductions.
              ZebraLink adds a digital layer for people who want easier sharing, updated
              details, lead capture and faster follow-up.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {[
              {
                icon: ContactRound,
                title: 'Share your details',
                body:
                  'Give people one digital profile for your phone number, links, role and professional identity.',
              },
              {
                icon: BarChart3,
                title: 'Capture their details',
                body:
                  'Turn a networking interaction into a lead instead of hoping someone contacts you later.',
              },
              {
                icon: MessageCircle,
                title: 'Continue on WhatsApp',
                body:
                  'Move from introduction to follow-up using a communication channel already familiar to many professionals in Nigeria.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <article
                key={title}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border/60 bg-card/30">
          <div className="container mx-auto px-4 py-16 md:py-20">
            <div className="max-w-5xl mx-auto">
              <div className="max-w-3xl mb-10">
                <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                  Paper business card vs digital business card
                </p>
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                  Keep what works about a business card. Add what paper cannot do.
                </h2>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-background">
                <div className="grid grid-cols-[1.1fr_1fr_1fr] bg-muted/40 border-b border-border">
                  <div className="p-4 text-xs md:text-sm font-bold">Capability</div>
                  <div className="p-4 text-xs md:text-sm font-bold">Paper card</div>
                  <div className="p-4 text-xs md:text-sm font-bold text-primary">
                    ZebraLink
                  </div>
                </div>

                {comparisonRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[1.1fr_1fr_1fr] border-b border-border last:border-b-0"
                  >
                    <div className="p-4 text-xs md:text-sm font-semibold">
                      {row.label}
                    </div>
                    <div className="p-4 text-xs md:text-sm text-muted-foreground">
                      {row.paper}
                    </div>
                    <div className="p-4 text-xs md:text-sm text-foreground">
                      {row.zebra}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
              Lead capture business card
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Your business card can become the beginning of a lead pipeline.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              A standard business card mainly gives your information to someone else.
              ZebraLink can also help you collect their details, organise the connection
              and continue the conversation.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {[
              {
                number: '01',
                icon: Smartphone,
                title: 'Share',
                body: 'Send your ZebraLink by link, QR code or NFC tap.',
              },
              {
                number: '02',
                icon: Users,
                title: 'Capture',
                body: 'Give the other person a simple way to share their details.',
              },
              {
                number: '03',
                icon: BadgeCheck,
                title: 'Identify',
                body: 'Keep the connection tied to your professional card and context.',
              },
              {
                number: '04',
                icon: Zap,
                title: 'Follow up',
                body: 'Continue the conversation through WhatsApp after the meeting.',
              },
            ].map(({ number, icon: Icon, title, body }) => (
              <article
                key={number}
                className="relative rounded-2xl border border-border bg-card p-5"
              >
                <span className="absolute top-4 right-4 text-xs font-black text-primary/50">
                  {number}
                </span>
                <Icon className="w-6 h-6 text-primary mb-5" />
                <h3 className="font-bold mb-2">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border/60 bg-card/30">
          <div className="container mx-auto px-4 py-16 md:py-20">
            <div className="max-w-3xl mx-auto text-center mb-10">
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                QR and NFC business cards
              </p>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                Share the same professional identity in more than one way.
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-5 max-w-4xl mx-auto">
              <article className="rounded-2xl border border-border bg-background p-7">
                <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center mb-5">
                  <QrCode className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">QR business card</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Let people scan a QR code to open your digital business card. QR sharing
                  works well on screens, printed materials, presentations, event stands and
                  physical cards.
                </p>
              </article>

              <article className="rounded-2xl border border-primary/30 bg-background p-7">
                <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center mb-5">
                  <Nfc className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">NFC business card</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Tap a compatible smartphone to open your ZebraLink card. The Founders&apos;
                  NFC Card currently costs ₦40,000 and includes NFC Plan access with up to
                  10 digital cards on your account.
                </p>

                <Button
                  variant="gold-outline"
                  className="mt-5"
                  onClick={() => setShowNfcOrder(true)}
                >
                  Order Your NFC Card
                </Button>
              </article>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
              Built for networking across Africa
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Built for founders, professionals, sales teams and businesses across Africa.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {[
              {
                icon: BriefcaseBusiness,
                title: 'Professionals',
                body: 'Share your role, contacts and links without relying only on a printed card.',
              },
              {
                icon: Sparkles,
                title: 'Founders & consultants',
                body: 'Keep different professional identities organised with multiple digital cards.',
              },
              {
                icon: Users,
                title: 'Sales & networking teams',
                body: 'Use lead capture to make more of conferences, meetings and introductions.',
              },
              {
                icon: Building2,
                title: 'Brands & companies',
                body: 'ZebraLink also offers corporate smart cards combining digital business cards and corporate ID use cases.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <article
                key={title}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <Icon className="w-6 h-6 text-primary mb-4" />
                <h3 className="font-bold mb-2">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border/60 bg-card/30">
          <div className="container mx-auto px-4 py-16 md:py-20">
            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
              <article className="rounded-2xl border border-border bg-background p-7">
                <div className="flex items-center gap-2 mb-4">
                  <Smartphone className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">Free digital business card</h2>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  Start with a free ZebraLink account and create up to 3 digital cards.
                  Share them by link or QR code and use ZebraLink as your digital networking
                  identity.
                </p>

                <Button
                  variant="gold"
                  onClick={() => navigate('/auth?mode=signup')}
                >
                  Create Your Card - Free
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </article>

              <article className="rounded-2xl border border-primary/30 bg-background p-7">
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">NFC Plan</h2>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  Order a ZebraLink NFC Card and unlock NFC Plan access with up to 10
                  digital cards on your account. Buying more than one physical NFC card does
                  not multiply the 10-card account allowance.
                </p>

                <Button
                  variant="gold-outline"
                  onClick={() => setShowNfcOrder(true)}
                >
                  Order Your NFC Card
                </Button>
              </article>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                Frequently asked questions
              </p>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                Digital business cards, paper cards, NFC and lead capture
              </h2>
            </div>

            <div className="space-y-3">
              {faqItems.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-2xl border border-border bg-card p-5"
                >
                  <summary className="cursor-pointer list-none flex items-start justify-between gap-4 font-bold">
                    <span>{item.question}</span>
                    <span className="text-primary text-xl leading-none group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed pr-6">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 pb-20">
          <div className="max-w-4xl mx-auto rounded-3xl border border-primary/30 bg-primary/5 px-6 py-10 md:px-10 md:py-12 text-center">
            <Sparkles className="w-7 h-7 text-primary mx-auto mb-4" />
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Ready to move beyond the standard paper business card?
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Create your ZebraLink digital business card free, or add an NFC card when
              you want a physical tap-to-share experience.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
              <Button
                variant="gold"
                size="xl"
                onClick={() => navigate('/auth?mode=signup')}
              >
                Create Your Card - Free
              </Button>

              <Button
                variant="gold-outline"
                size="xl"
                onClick={() => setShowNfcOrder(true)}
              >
                Order an NFC Card
              </Button>
            </div>
          </div>
        </section>
      </main>

      <NfcOrderModal
        open={showNfcOrder}
        onClose={() => setShowNfcOrder(false)}
      />

      <Footer />
    </div>
  );
}
