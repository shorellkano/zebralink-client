import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ContactRound,
  MessageCircle,
  Nfc,
  QrCode,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { SeoSchema } from '@/components/SeoSchema';
import { usePageMeta } from '@/hooks/use-page-meta';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

const faqItems = [
  {
    question: 'What is a digital business card?',
    answer:
      'A digital business card is an online version of a traditional business card. It can contain your contact information, role, company, links and other professional details, and it can be shared through a link, QR code or NFC-enabled physical card.',
  },
  {
    question: 'Do digital business cards need an app?',
    answer:
      'Not necessarily. ZebraLink digital business cards open in a web browser, so the person receiving your card does not need to install an app.',
  },
  {
    question: 'Can digital business cards replace paper business cards?',
    answer:
      'They can replace paper cards in many situations, but they can also be used alongside them. ZebraLink also supports NFC cards for people who want a physical card connected to a digital profile.',
  },
  {
    question: 'Can a digital business card capture leads?',
    answer:
      'Yes. ZebraLink is designed to let the person viewing your card share their own details back with you, helping turn networking conversations into contacts you can follow up with.',
  },
  {
    question: 'Can I share a digital business card by QR code?',
    answer:
      'Yes. QR sharing is one of the main ways to share a ZebraLink digital business card.',
  },
  {
    question: 'What is the difference between a digital business card and an NFC business card?',
    answer:
      'A digital business card is the online profile itself. An NFC business card is a physical card with a contactless chip that opens that digital profile when tapped against a compatible smartphone.',
  },
];

export default function DigitalBusinessCardGuide() {
  const navigate = useNavigate();

  usePageMeta({
    title: 'What Is a Digital Business Card? | ZebraLink Guide',
    description:
      'Learn what a digital business card is, how QR and NFC sharing work, how lead capture works, and how digital cards compare with traditional paper business cards.',
    ogUrl: 'https://zebralinkcard.com/guides/what-is-a-digital-business-card',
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

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'What Is a Digital Business Card?',
    description:
      'A practical guide to digital business cards, QR sharing, NFC cards, lead capture and paper business card alternatives.',
    author: {
      '@type': 'Organization',
      name: 'ZebraLink',
    },
    publisher: {
      '@type': 'Organization',
      name: 'ZebraLink',
      logo: {
        '@type': 'ImageObject',
        url: 'https://zebralinkcard.com/zebralink-icon-512.png',
      },
    },
    mainEntityOfPage:
      'https://zebralinkcard.com/guides/what-is-a-digital-business-card',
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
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
        <section className="border-b border-border/60">
          <div className="container mx-auto px-4 py-16 md:py-24">
            <article className="max-w-4xl mx-auto">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary uppercase tracking-wider mb-6">
                  <Sparkles className="w-3.5 h-3.5" />
                  ZebraLink Guide
                </div>

                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
                  What Is a Digital Business Card?
                </h1>

                <p className="mt-5 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                  A practical guide to digital business cards, QR sharing, NFC, lead capture
                  and how modern networking differs from handing over a traditional paper card.
                </p>
              </div>

              <div className="mt-14 space-y-12">
                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-4">
                    A digital business card is your professional profile online.
                  </h2>

                  <p className="text-muted-foreground leading-relaxed">
                    A digital business card is an online version of the information people
                    normally put on a printed business card. It can include your name, role,
                    company, contact details, website, social links and other professional
                    information. Instead of relying only on a printed card, you can share the
                    digital version through a link, QR code or NFC tap.
                  </p>
                </section>

                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-6">
                    How digital business cards are shared
                  </h2>

                  <div className="grid md:grid-cols-3 gap-4">
                    {[
                      {
                        icon: QrCode,
                        title: 'QR code',
                        body:
                          'Show or print a QR code so another person can scan and open your profile.',
                      },
                      {
                        icon: Nfc,
                        title: 'NFC tap',
                        body:
                          'Use a physical NFC card to open your digital profile on a compatible smartphone.',
                      },
                      {
                        icon: Smartphone,
                        title: 'Direct link',
                        body:
                          'Send your digital business card through WhatsApp, email, social media or messaging apps.',
                      },
                    ].map(({ icon: Icon, title, body }) => (
                      <div key={title} className="rounded-2xl border border-border bg-card p-5">
                        <Icon className="w-6 h-6 text-primary mb-4" />
                        <h3 className="font-bold mb-2">{title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-4">
                    Digital business cards can do more than share your details.
                  </h2>

                  <p className="text-muted-foreground leading-relaxed mb-6">
                    One of the biggest differences between a simple online profile and a
                    networking-focused digital business card is what happens after somebody
                    opens it. ZebraLink is designed to help the other person share their details
                    back with you, so the connection can become a lead you can follow up with.
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-border bg-background p-6">
                      <ContactRound className="w-6 h-6 text-primary mb-4" />
                      <h3 className="font-bold text-lg mb-2">Lead capture</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Give the person you meet a route to share their contact details back
                        with you instead of only receiving yours.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-background p-6">
                      <MessageCircle className="w-6 h-6 text-primary mb-4" />
                      <h3 className="font-bold text-lg mb-2">WhatsApp follow-up</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Continue the conversation after a meeting, event or introduction while
                        the interaction is still fresh.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-5">
                    Digital business card vs paper business card
                  </h2>

                  <div className="overflow-x-auto rounded-2xl border border-border">
                    <table className="w-full text-sm">
                      <thead className="bg-card">
                        <tr className="border-b border-border">
                          <th className="text-left p-4 font-bold">Feature</th>
                          <th className="text-left p-4 font-bold">Paper card</th>
                          <th className="text-left p-4 font-bold text-primary">Digital card</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Update details', 'Reprint required', 'Edit your profile'],
                          ['Sharing', 'Physical handover', 'QR, link or NFC'],
                          ['Lead capture', 'Not built in', 'Can be built into the experience'],
                          ['Follow-up', 'Depends on recipient', 'Can continue digitally'],
                          ['Multiple roles', 'Separate printed cards', 'Multiple cards under one account'],
                        ].map(([feature, paper, digital]) => (
                          <tr key={feature} className="border-b border-border/60 last:border-0">
                            <td className="p-4 font-semibold">{feature}</td>
                            <td className="p-4 text-muted-foreground">{paper}</td>
                            <td className="p-4">{digital}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-6">
                    <Button
                      variant="gold-outline"
                      onClick={() => navigate('/paper-business-card-alternative')}
                    >
                      Compare Paper and Digital Cards
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </section>

                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-4">
                    Who uses digital business cards?
                  </h2>

                  <p className="text-muted-foreground leading-relaxed mb-6">
                    Digital business cards can be useful anywhere professional introductions
                    happen: meetings, conferences, sales conversations, networking events,
                    exhibitions, client visits and online introductions.
                  </p>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {[
                      'Professionals and executives',
                      'Founders and entrepreneurs',
                      'Consultants and freelancers',
                      'Sales teams',
                      'Recruiters',
                      'Corporate teams and brands',
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-3 rounded-xl border border-border p-4">
                        <Check className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-sm font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-4">
                    Do you need NFC to use a digital business card?
                  </h2>

                  <p className="text-muted-foreground leading-relaxed">
                    No. NFC is optional. You can start with a digital ZebraLink card and share
                    it through QR code or a direct link. A physical NFC card adds a tap-to-share
                    experience for people who want a physical card as part of their networking.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button
                      variant="gold-outline"
                      onClick={() => navigate('/digital-business-card-nigeria')}
                    >
                      Digital Business Cards
                    </Button>

                    <Button
                      variant="gold-outline"
                      onClick={() => navigate('/nfc-business-card-nigeria')}
                    >
                      NFC Business Cards
                    </Button>

                    <Button
                      variant="gold-outline"
                      onClick={() => navigate('/business-card-lead-capture')}
                    >
                      Lead Capture
                    </Button>
                  </div>
                </section>

                <section>
                  <div className="rounded-3xl border border-primary/30 bg-primary/5 p-7 md:p-9">
                    <div className="flex items-center gap-2 mb-4">
                      <Users className="w-5 h-5 text-primary" />
                      <span className="text-xs font-bold text-primary uppercase tracking-wider">
                        ZebraLink
                      </span>
                    </div>

                    <h2 className="text-3xl font-extrabold tracking-tight">
                      Start free with up to 3 digital cards.
                    </h2>

                    <p className="mt-3 text-muted-foreground leading-relaxed">
                      Create a ZebraLink digital business card, share it by QR or link and add
                      NFC later if you want a physical tap-to-share card.
                    </p>

                    <Button
                      variant="gold"
                      size="lg"
                      className="mt-6"
                      onClick={() => navigate('/auth?mode=signup')}
                    >
                      Create Your Free Card
                    </Button>
                  </div>
                </section>

                <section>
                  <div className="text-center mb-8">
                    <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                      Frequently asked questions
                    </p>

                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                      Digital business card FAQs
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
                </section>
              </div>
            </article>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
