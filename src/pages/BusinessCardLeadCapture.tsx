import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ContactRound,
  MessageCircle,
  Nfc,
  QrCode,
  Smartphone,
  Sparkles,
  Target,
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
    question: 'What is a lead capture business card?',
    answer:
      'A lead capture business card does more than share your own contact details. It also gives the person viewing your card a way to share their details back with you, helping turn networking interactions into leads you can follow up with.',
  },
  {
    question: 'Can a digital business card capture leads?',
    answer:
      'Yes. ZebraLink digital business cards are designed to support lead capture so contacts can share their details after opening your card.',
  },
  {
    question: 'How can ZebraLink help at conferences and networking events?',
    answer:
      'You can share your ZebraLink card by QR code or NFC tap, let the other person view your details, capture their information and continue the conversation after the event.',
  },
  {
    question: 'Does the other person need the ZebraLink app?',
    answer:
      'No. A ZebraLink digital business card opens in the browser, so the other person does not need to install an app to view your profile.',
  },
  {
    question: 'Can I follow up with leads on WhatsApp?',
    answer:
      'Yes. ZebraLink is designed around practical networking workflows, including lead capture and WhatsApp follow-up after a connection is made.',
  },
  {
    question: 'Is this useful for sales teams?',
    answer:
      'Yes. Sales teams can use ZebraLink during meetings, exhibitions, events and introductions to share professional information and capture contact details for follow-up.',
  },
  {
    question: 'Can I use ZebraLink without an NFC card?',
    answer:
      'Yes. You can start with a digital business card and share it by QR code. NFC is an optional physical sharing method available through the ZebraLink NFC Plan.',
  },
  {
    question: 'How many digital cards can I create?',
    answer:
      'Free accounts can create up to 3 digital cards. NFC Plan accounts can create up to 10 digital cards on the account.',
  },
];

const benefits = [
  {
    icon: ContactRound,
    title: 'Capture the contact',
    body:
      'Give the person you meet a simple route to share their details back with you.',
  },
  {
    icon: QrCode,
    title: 'Share by QR',
    body:
      'Put your card on a phone, presentation, event stand or printed material and let people scan instantly.',
  },
  {
    icon: Nfc,
    title: 'Tap with NFC',
    body:
      'Use a physical NFC card for fast contactless sharing when you want a premium in-person experience.',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp follow-up',
    body:
      'Keep the conversation moving after the meeting instead of hoping the other person reaches out first.',
  },
  {
    icon: Smartphone,
    title: 'No app required',
    body:
      'The person opening your card can view it in a browser without installing ZebraLink.',
  },
  {
    icon: BadgeCheck,
    title: 'Multiple professional cards',
    body:
      'Use different digital cards for different roles, brands, businesses or professional contexts.',
  },
];

const useCases = [
  {
    icon: Users,
    title: 'Networking events',
    body:
      'Capture the people you meet at conferences, mixers, exhibitions and industry events.',
  },
  {
    icon: Target,
    title: 'Sales conversations',
    body:
      'Turn introductions and product conversations into contacts your sales team can follow up with.',
  },
  {
    icon: Building2,
    title: 'Corporate teams',
    body:
      'Give staff a consistent digital business card experience while supporting lead capture across the team.',
  },
  {
    icon: Sparkles,
    title: 'Founders & consultants',
    body:
      'Present your professional identity clearly and make it easy for prospects to share their details with you.',
  },
];

export default function BusinessCardLeadCapture() {
  const navigate = useNavigate();

  usePageMeta({
    title: 'Lead Capture Business Card | ZebraLink',
    description:
      'Use a digital business card to capture leads at networking events, meetings and conferences. Share by QR or NFC and follow up on WhatsApp with ZebraLink.',
    ogUrl: 'https://zebralinkcard.com/business-card-lead-capture',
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
    name: 'ZebraLink Lead Capture Business Cards',
    serviceType: 'Digital business card with lead capture',
    provider: {
      '@type': 'Organization',
      name: 'ZebraLink',
      url: 'https://zebralinkcard.com/',
    },
    areaServed: {
      '@type': 'Place',
      name: 'Africa',
    },
    url: 'https://zebralinkcard.com/business-card-lead-capture',
    description:
      'Digital business cards with QR sharing, optional NFC tap, lead capture and WhatsApp follow-up for networking, events, sales teams and professional use.',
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
                <Target className="w-3.5 h-3.5" />
                Lead Capture Business Card
              </div>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[0.98]">
                Business Cards That Capture Leads
                <span className="block text-gradient-gold mt-2">
                  Not Just Share Details.
                </span>
              </h1>

              <p className="mt-6 text-base md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
                ZebraLink helps professionals, founders and sales teams turn meetings,
                events and introductions into captured contacts they can follow up with
                after the conversation ends.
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
                  'Lead capture',
                  'QR sharing',
                  'Optional NFC tap',
                  'WhatsApp follow-up',
                  'No app required',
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
              Why lead capture matters
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              A business card should help you continue the conversation.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Traditional business cards usually send your details in one direction.
              ZebraLink is designed to make networking more useful by giving the other
              person a way to share their details back with you.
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
            <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr_0.9fr] gap-8 items-center">
              <div>
                <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                  How it works
                </p>
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                  From introduction to follow-up in four steps.
                </h2>

                <div className="mt-8 space-y-5">
                  {[
                    ['01', 'Share your ZebraLink card', 'Show your QR code or use an NFC tap during a meeting, conference or introduction.'],
                    ['02', 'Open your digital profile', 'Your professional information opens in the other person’s browser without requiring an app.'],
                    ['03', 'Capture their details', 'Give the person you met a simple way to share their own contact details back with you.'],
                    ['04', 'Follow up', 'Continue the conversation after the event or meeting, including through WhatsApp.'],
                  ].map(([number, title, body]) => (
                    <div key={number} className="flex gap-4">
                      <div className="shrink-0 w-9 h-9 rounded-full border border-primary/30 bg-primary/10 flex items-center justify-center text-xs font-black text-primary">
                        {number}
                      </div>
                      <div>
                        <h3 className="font-bold">{title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                          {body}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <aside className="rounded-3xl border border-primary/30 bg-background p-7 md:p-8">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-primary" />
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">
                    Networking workflow
                  </span>
                </div>

                <h3 className="text-2xl font-extrabold tracking-tight">
                  Stop losing good conversations after the event.
                </h3>

                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  A strong introduction is only useful if you can continue it. ZebraLink
                  helps you move from “nice meeting you” to a contact you can actually
                  follow up with.
                </p>

                <div className="mt-6 space-y-3 text-sm">
                  {[
                    'Share by QR or NFC',
                    'Capture contact details',
                    'Use multiple professional cards',
                    'Continue the conversation on WhatsApp',
                    'Start free with up to 3 digital cards',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <Button
                  variant="gold"
                  className="w-full mt-7"
                  size="lg"
                  onClick={() => navigate('/auth?mode=signup')}
                >
                  Create Your Free Card
                </Button>
              </aside>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
              Built for real networking
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Capture leads wherever business conversations happen.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {useCases.map(({ icon: Icon, title, body }) => (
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
            <div className="max-w-3xl mx-auto text-center mb-10">
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                Paper business card vs lead capture
              </p>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                Sharing your details is only half the job.
              </h2>
            </div>

            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-5">
              <article className="rounded-2xl border border-border bg-background p-7">
                <h3 className="font-bold text-xl mb-5">
                  Standard paper business card
                </h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>Your details are printed on the card.</p>
                  <p>The other person has to save or contact you later.</p>
                  <p>You may leave without collecting their details.</p>
                  <p>Follow-up depends heavily on the recipient taking action.</p>
                </div>
              </article>

              <article className="rounded-2xl border border-primary/30 bg-background p-7">
                <h3 className="font-bold text-xl mb-5 text-primary">
                  ZebraLink lead capture business card
                </h3>
                <div className="space-y-3 text-sm">
                  <p>Share an updatable digital profile by QR or NFC.</p>
                  <p>Give the contact a route to share their details back.</p>
                  <p>Keep the connection after the meeting or event.</p>
                  <p>Use WhatsApp follow-up to continue the conversation.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-4xl mx-auto rounded-3xl border border-primary/30 bg-primary/5 px-6 py-10 md:px-10 md:py-12">
            <div className="grid md:grid-cols-[1fr_auto] gap-8 items-center">
              <div>
                <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                  Digital or NFC
                </p>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                  Start with a digital card. Add NFC when you want a physical tap experience.
                </h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  Free accounts can create up to 3 digital cards. ZebraLink NFC Plan
                  accounts can create up to 10 digital cards and use a physical NFC card
                  for contactless sharing.
                </p>
              </div>

              <Button
                variant="gold"
                size="xl"
                onClick={() => navigate('/auth?mode=signup')}
              >
                Start Free
              </Button>
            </div>
          </div>
        </section>

        <section className="border-y border-border/60 bg-card/30">
          <div className="container mx-auto px-4 py-16 md:py-20">
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                  Frequently asked questions
                </p>
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                  Lead capture, networking and digital business cards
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
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-4xl mx-auto rounded-3xl border border-primary/30 bg-primary/5 px-6 py-10 md:px-10 md:py-12 text-center">
            <Target className="w-8 h-8 text-primary mx-auto mb-4" />
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Turn your next introduction into a contact you can follow up with.
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Create your ZebraLink digital business card, share it by QR or NFC and
              make networking more useful than simply handing over contact details.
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
