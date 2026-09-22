import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CreditCard,
  MessageCircle,
  Nfc,
  QrCode,
  Recycle,
  Smartphone,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { SeoSchema } from '@/components/SeoSchema';
import { usePageMeta } from '@/hooks/use-page-meta';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

const faqItems = [
  {
    question: 'What is an alternative to a paper business card?',
    answer:
      'A digital business card is a modern alternative to a traditional paper business card. It can be shared by QR code, link or NFC tap and can be updated without reprinting.',
  },
  {
    question: 'Are digital business cards better than paper business cards?',
    answer:
      'They solve different needs. Paper cards are familiar and physical, while digital cards are easier to update, can support lead capture and can be shared through QR or NFC.',
  },
  {
    question: 'Can I still use a physical card with ZebraLink?',
    answer:
      'Yes. ZebraLink supports physical NFC business cards, so you can keep the physical handover experience while linking it to an updatable digital profile.',
  },
  {
    question: 'Do people need an app to view my ZebraLink card?',
    answer:
      'No. ZebraLink profiles open in a browser, so the person receiving your card does not need to install an app.',
  },
  {
    question: 'Can ZebraLink help me capture leads?',
    answer:
      'Yes. ZebraLink can help the person viewing your card share their own contact details back with you, making follow-up easier after networking.',
  },
  {
    question: 'Can I use QR codes instead of NFC?',
    answer:
      'Yes. ZebraLink digital cards can be shared by QR code. NFC is an optional physical sharing method for users who want a tap-to-share experience.',
  },
  {
    question: 'How many ZebraLink digital cards can I create?',
    answer:
      'Free accounts can create up to 3 digital cards. NFC Plan accounts can create up to 10 digital cards on the account.',
  },
  {
    question: 'Can I use ZebraLink for a team or company?',
    answer:
      'Yes. ZebraLink supports professional and corporate use cases for teams, businesses and brands.',
  },
];

const comparisonRows = [
  ['Updating details', 'Requires reprinting', 'Update your digital profile'],
  ['Sharing method', 'Physical handover', 'QR, link or NFC tap'],
  ['Lead capture', 'Not built in', 'Designed to support lead capture'],
  ['Follow-up', 'Depends on recipient action', 'Supports WhatsApp follow-up'],
  ['Multiple identities', 'Separate printed cards', 'Multiple digital cards per account'],
  ['No app required', 'Not applicable', 'Opens in a browser'],
];

const benefits = [
  {
    icon: Recycle,
    title: 'Update without reprinting',
    body:
      'Change your role, company, contact details or profile without ordering a new batch of cards.',
  },
  {
    icon: QrCode,
    title: 'Share by QR',
    body:
      'Let people scan your card from your phone, presentation, event material or printed collateral.',
  },
  {
    icon: Nfc,
    title: 'Keep a physical tap experience',
    body:
      'Use a ZebraLink NFC card when you still want something physical to hand over or tap.',
  },
  {
    icon: Users,
    title: 'Capture the contact back',
    body:
      'Give the person you meet a way to share their details with you instead of only receiving yours.',
  },
  {
    icon: MessageCircle,
    title: 'Follow up after networking',
    body:
      'Continue the conversation on WhatsApp instead of hoping a paper card gets used later.',
  },
  {
    icon: Smartphone,
    title: 'No app required',
    body:
      'Recipients can open your ZebraLink profile in their browser without installing anything.',
  },
];

export default function PaperBusinessCardAlternative() {
  const navigate = useNavigate();

  usePageMeta({
    title: 'Paper Business Card Alternative | ZebraLink',
    description:
      'Looking for an alternative to paper business cards? ZebraLink lets you share digital business cards by QR or NFC, capture leads and update details without reprinting.',
    ogUrl: 'https://zebralinkcard.com/paper-business-card-alternative',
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
    name: 'ZebraLink Digital Business Card',
    serviceType: 'Paper business card alternative',
    provider: {
      '@type': 'Organization',
      name: 'ZebraLink',
      url: 'https://zebralinkcard.com/',
    },
    areaServed: {
      '@type': 'Place',
      name: 'Africa',
    },
    url: 'https://zebralinkcard.com/paper-business-card-alternative',
    description:
      'A digital business card alternative to standard paper business cards with QR sharing, optional NFC tap, lead capture and WhatsApp follow-up.',
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SeoSchema />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      <header className="border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
            aria-label="Go to ZebraLink home"
          >
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-9 h-9" />
            <span className="font-bold text-xl tracking-tight">ZebraLink</span>
          </button>

          <Button
            variant="gold"
            size="sm"
            onClick={() => navigate('/auth?mode=signup')}
          >
            Create Your Card
          </Button>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-border/60">
          <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary uppercase tracking-wider mb-6">
                <CreditCard className="w-3.5 h-3.5" />
                Paper Business Card Alternative
              </div>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[0.98]">
                A Modern Alternative to
                <span className="block text-gradient-gold mt-2">
                  Traditional Paper Business Cards.
                </span>
              </h1>

              <p className="mt-6 text-base md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
                ZebraLink gives you a digital business card you can update, share by QR
                or NFC, use to capture leads and continue conversations after networking.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  variant="gold"
                  size="xl"
                  onClick={() => navigate('/auth?mode=signup')}
                  className="w-full sm:w-auto"
                >
                  Start Free
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>

                <Button
                  variant="gold-outline"
                  size="xl"
                  onClick={() => navigate('/nfc-business-card-nigeria')}
                  className="w-full sm:w-auto"
                >
                  Explore NFC Cards
                  <Nfc className="w-5 h-5 ml-2" />
                </Button>
              </div>

              <div className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs md:text-sm text-muted-foreground">
                {[
                  'Update without reprinting',
                  'QR sharing',
                  'Optional NFC tap',
                  'Lead capture',
                  'WhatsApp follow-up',
                ].map((item) => (
                  <span key={item} className="flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-primary" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
              Why professionals are moving beyond paper
            </p>

            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Your business card should change when your business changes.
            </h2>

            <p className="mt-4 text-muted-foreground leading-relaxed">
              Traditional cards are useful, but the information printed on them is fixed.
              A digital business card gives you more flexibility while keeping the
              professional purpose of a business card.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {benefits.map(({ icon: Icon, title, body }) => (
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
            <div className="max-w-3xl mx-auto text-center mb-10">
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                Paper vs digital business cards
              </p>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                Compare the traditional card with a ZebraLink digital card.
              </h2>
            </div>

            <div className="max-w-5xl mx-auto overflow-x-auto rounded-2xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-background">
                  <tr className="border-b border-border">
                    <th className="text-left p-4 font-bold">Feature</th>
                    <th className="text-left p-4 font-bold">Paper business card</th>
                    <th className="text-left p-4 font-bold text-primary">
                      ZebraLink digital card
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {comparisonRows.map(([feature, paper, digital]) => (
                    <tr key={feature} className="border-b border-border/60 last:border-0">
                      <td className="p-4 font-semibold">{feature}</td>
                      <td className="p-4 text-muted-foreground">{paper}</td>
                      <td className="p-4">{digital}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr_0.9fr] gap-8 items-center">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                You do not have to choose only one
              </p>

              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                Keep the physical card experience. Add digital intelligence.
              </h2>

              <p className="mt-4 text-muted-foreground leading-relaxed">
                ZebraLink NFC cards let you keep something physical in your hand while
                linking it to an updatable digital profile. That gives you the familiarity
                of a business card with the flexibility of digital sharing.
              </p>

              <div className="mt-6 space-y-3 text-sm">
                {[
                  'Tap to open your digital profile',
                  'Use QR as an alternative sharing method',
                  'Capture contact details from people you meet',
                  'Update your profile without replacing the physical card',
                  'Follow up on WhatsApp',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <Button
                variant="gold"
                size="lg"
                className="mt-7"
                onClick={() => navigate('/nfc-business-card-nigeria')}
              >
                Explore ZebraLink NFC Cards
              </Button>
            </div>

            <aside className="rounded-3xl border border-primary/30 bg-primary/5 p-7 md:p-8">
              <Sparkles className="w-7 h-7 text-primary mb-4" />

              <h3 className="text-2xl font-extrabold tracking-tight">
                Start digital. Add NFC when you need it.
              </h3>

              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                You can begin with a ZebraLink digital business card without buying a
                physical card.
              </p>

              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="font-bold">Free Account</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Up to 3 digital cards.
                  </p>
                </div>

                <div className="rounded-xl border border-primary/30 bg-background p-4">
                  <p className="font-bold text-primary">NFC Plan</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Physical NFC sharing plus up to 10 digital cards on your account.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section className="border-y border-border/60 bg-card/30">
          <div className="container mx-auto px-4 py-16 md:py-20">
            <div className="max-w-3xl mx-auto text-center mb-10">
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                Better for follow-up
              </p>

              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                A business card should help create the next conversation.
              </h2>

              <p className="mt-4 text-muted-foreground leading-relaxed">
                A traditional card often ends at the handover. ZebraLink is designed to
                help the interaction continue through lead capture and follow-up.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {[
                {
                  icon: QrCode,
                  title: 'Share instantly',
                  body:
                    'Use QR or NFC to open your profile while the conversation is still happening.',
                },
                {
                  icon: Users,
                  title: 'Capture the contact',
                  body:
                    'Give the other person a simple way to share their own details with you.',
                },
                {
                  icon: Zap,
                  title: 'Follow up quickly',
                  body:
                    'Continue the conversation after the meeting instead of waiting for the card to be used.',
                },
              ].map(({ icon: Icon, title, body }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-border bg-background p-6"
                >
                  <Icon className="w-6 h-6 text-primary mb-4" />
                  <h3 className="font-bold mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {body}
                  </p>
                </article>
              ))}
            </div>

            <div className="text-center mt-8">
              <Button
                variant="gold-outline"
                size="lg"
                onClick={() => navigate('/business-card-lead-capture')}
              >
                Learn About Lead Capture
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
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
                Paper business cards, digital cards and NFC
              </h2>
            </div>

            <div className="space-y-3">
              {faqItems.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-2xl border border-border bg-background p-5"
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

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-4xl mx-auto rounded-3xl border border-primary/30 bg-primary/5 px-6 py-10 md:px-10 md:py-12 text-center">
            <CreditCard className="w-8 h-8 text-primary mx-auto mb-4" />

            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Ready to move beyond the standard paper business card?
            </h2>

            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Create a ZebraLink digital business card, share it by QR or NFC and keep
              your professional information easier to update and easier to use.
            </p>

            <Button
              variant="gold"
              size="xl"
              className="mt-7"
              onClick={() => navigate('/auth?mode=signup')}
            >
              Create Your Free Card
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
