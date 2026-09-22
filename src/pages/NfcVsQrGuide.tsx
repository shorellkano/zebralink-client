import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Nfc,
  QrCode,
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
    question: 'Is NFC better than a QR code for a business card?',
    answer:
      'Neither is universally better. NFC is fast for in-person tap-to-share interactions, while QR codes are flexible and work well on screens, printed materials and event displays. ZebraLink supports both so you can use the right method for the situation.',
  },
  {
    question: 'Do QR business cards require an app?',
    answer:
      'No. A ZebraLink QR code opens the digital business card in a web browser, so the recipient does not need to install an app.',
  },
  {
    question: 'Do NFC business cards work on every phone?',
    answer:
      'NFC works on many modern smartphones, but support and tap position can vary by device. That is why having a QR code as a backup sharing method is useful.',
  },
  {
    question: 'Can both NFC and QR open the same digital business card?',
    answer:
      'Yes. With ZebraLink, NFC tap and QR code sharing can both direct people to the same digital business card.',
  },
  {
    question: 'Which is better for networking events?',
    answer:
      'NFC is convenient for one-to-one introductions, while QR can be especially useful when several people need to scan from a presentation, stand or printed display. Using both gives you more flexibility.',
  },
  {
    question: 'Can NFC or QR business cards capture leads?',
    answer:
      'Yes. ZebraLink can support lead capture after someone opens your digital business card, whether they arrived through NFC or QR.',
  },
];

const comparisonRows = [
  ['Best for', 'Fast one-to-one sharing', 'Scanning from phones, screens and print'],
  ['Physical action', 'Tap a compatible phone', 'Open camera and scan'],
  ['Requires a physical card', 'Usually yes', 'No'],
  ['Works on printed materials', 'Not by itself', 'Yes'],
  ['Useful at events', 'Excellent for introductions', 'Excellent for stands and group visibility'],
  ['Backup option', 'QR recommended', 'Direct link can also be used'],
];

export default function NfcVsQrGuide() {
  const navigate = useNavigate();

  usePageMeta({
    title: 'NFC Business Card vs QR Code | ZebraLink Guide',
    description:
      'Compare NFC business cards and QR code business cards. Learn when to use tap-to-share, when QR works better, and why ZebraLink supports both.',
    ogUrl: 'https://zebralinkcard.com/guides/nfc-business-card-vs-qr-code',
  });

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'NFC Business Card vs QR Code: Which Should You Use?',
    description:
      'A practical comparison of NFC and QR business card sharing for networking, events and professional use.',
    author: { '@type': 'Organization', name: 'ZebraLink' },
    publisher: {
      '@type': 'Organization',
      name: 'ZebraLink',
      logo: {
        '@type': 'ImageObject',
        url: 'https://zebralinkcard.com/zebralink-icon-512.png',
      },
    },
    mainEntityOfPage:
      'https://zebralinkcard.com/guides/nfc-business-card-vs-qr-code',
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
                  NFC Business Card vs QR Code
                </h1>

                <p className="mt-5 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                  Both can open the same digital business card. The difference is how people
                  reach it. Here is when NFC works best, when QR is more practical, and why
                  using both gives you more flexibility.
                </p>
              </div>

              <div className="mt-14 space-y-12">
                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-4">
                    NFC and QR solve the same problem in different ways.
                  </h2>

                  <p className="text-muted-foreground leading-relaxed">
                    NFC business cards use a contactless chip. The recipient taps the card
                    with a compatible smartphone and your digital profile opens. QR codes use
                    the phone camera instead: the recipient scans the code and reaches the
                    same kind of digital profile.
                  </p>
                </section>

                <section>
                  <div className="grid md:grid-cols-2 gap-5">
                    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6">
                      <Nfc className="w-7 h-7 text-primary mb-4" />
                      <h2 className="text-2xl font-extrabold mb-3">When NFC works best</h2>
                      <div className="space-y-3 text-sm">
                        {[
                          'One-to-one networking introductions',
                          'Premium physical business card experience',
                          'Sales meetings and client visits',
                          'Fast tap-to-share interactions',
                          'When you want a reusable physical card',
                        ].map((item) => (
                          <div key={item} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-6">
                      <QrCode className="w-7 h-7 text-primary mb-4" />
                      <h2 className="text-2xl font-extrabold mb-3">When QR works best</h2>
                      <div className="space-y-3 text-sm">
                        {[
                          'Event stands and exhibitions',
                          'Presentations and screens',
                          'Printed brochures, flyers and posters',
                          'Sharing without a physical NFC card',
                          'Giving several people access at once',
                        ].map((item) => (
                          <div key={item} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-5">
                    NFC vs QR business card comparison
                  </h2>

                  <div className="overflow-x-auto rounded-2xl border border-border">
                    <table className="w-full text-sm">
                      <thead className="bg-card">
                        <tr className="border-b border-border">
                          <th className="text-left p-4 font-bold">Feature</th>
                          <th className="text-left p-4 font-bold">NFC</th>
                          <th className="text-left p-4 font-bold text-primary">QR code</th>
                        </tr>
                      </thead>

                      <tbody>
                        {comparisonRows.map(([feature, nfc, qr]) => (
                          <tr key={feature} className="border-b border-border/60 last:border-0">
                            <td className="p-4 font-semibold">{feature}</td>
                            <td className="p-4 text-muted-foreground">{nfc}</td>
                            <td className="p-4">{qr}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-4">
                    Why ZebraLink supports both
                  </h2>

                  <p className="text-muted-foreground leading-relaxed mb-6">
                    The most practical networking setup is not choosing one method forever.
                    NFC is excellent when you are standing in front of one person. QR is useful
                    when your profile needs to be visible on a screen, poster, brochure or event
                    stand. With ZebraLink, both methods can lead to the same digital business card.
                  </p>

                  <div className="grid md:grid-cols-3 gap-4">
                    {[
                      { icon: Nfc, title: 'Tap', body: 'Use NFC when speed and a physical card experience matter.' },
                      { icon: QrCode, title: 'Scan', body: 'Use QR when visibility and flexible placement matter.' },
                      { icon: Smartphone, title: 'Open', body: 'Both routes can open the same digital business card in the browser.' },
                    ].map(({ icon: Icon, title, body }) => (
                      <div key={title} className="rounded-2xl border border-border bg-background p-5">
                        <Icon className="w-6 h-6 text-primary mb-4" />
                        <h3 className="font-bold mb-2">{title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-4">
                    The real value is what happens after the tap or scan.
                  </h2>

                  <p className="text-muted-foreground leading-relaxed mb-6">
                    Sharing your details is useful, but ZebraLink is designed to make the next
                    step easier too. After someone opens your digital business card, they can
                    share their own details back with you so the interaction becomes a contact
                    you can follow up with.
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-border p-6">
                      <Users className="w-6 h-6 text-primary mb-4" />
                      <h3 className="font-bold text-lg mb-2">Capture the lead</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Give the person you meet a route to share their information back with you.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border p-6">
                      <Zap className="w-6 h-6 text-primary mb-4" />
                      <h3 className="font-bold text-lg mb-2">Follow up</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Continue the conversation after the meeting or event while the interaction
                        is still fresh.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Button
                      variant="gold-outline"
                      onClick={() => navigate('/business-card-lead-capture')}
                    >
                      Learn About Lead Capture
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </section>

                <section>
                  <div className="rounded-3xl border border-primary/30 bg-primary/5 p-7 md:p-9">
                    <h2 className="text-3xl font-extrabold tracking-tight">
                      Start with QR. Add NFC when you want the physical tap experience.
                    </h2>

                    <p className="mt-3 text-muted-foreground leading-relaxed">
                      You can start with a ZebraLink digital business card and share it by QR
                      or direct link. The NFC Plan adds physical NFC sharing and unlocks up to
                      10 digital cards on your account.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <Button variant="gold" onClick={() => navigate('/auth?mode=signup')}>
                        Start Free
                      </Button>

                      <Button
                        variant="gold-outline"
                        onClick={() => navigate('/nfc-business-card-nigeria')}
                      >
                        Explore NFC Cards
                      </Button>
                    </div>
                  </div>
                </section>

                <section>
                  <div className="text-center mb-8">
                    <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                      Frequently asked questions
                    </p>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                      NFC vs QR FAQs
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
