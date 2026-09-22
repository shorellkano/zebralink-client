import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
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
  Wifi,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { NfcOrderModal } from '@/components/NfcOrderModal';
import { SeoSchema } from '@/components/SeoSchema';
import { usePageMeta } from '@/hooks/use-page-meta';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

const faqs = [
  ['What is an NFC business card?', 'An NFC business card is a physical card with a contactless chip. When someone taps it with a compatible smartphone, it opens your digital business card without requiring an app.'],
  ['How does a ZebraLink NFC card work?', 'Your ZebraLink NFC card links to your digital business card. Tap the card to open your profile, or use the QR code as an alternative sharing method.'],
  ['How much is the ZebraLink NFC Card?', "The Founders' NFC Card is currently priced at NGN 40,000 per physical card."],
  ['What does the NFC Plan include?', 'NFC Plan access unlocks up to 10 digital cards on your ZebraLink account, plus the physical tap-to-share NFC card and QR sharing.'],
  ['If I buy more than one NFC card, do I get more than 10 digital cards?', 'No. Buying multiple physical NFC cards does not multiply the 10-digital-card account allowance. NFC entitlement is account-level.'],
  ['Can an NFC business card capture leads?', 'Yes. ZebraLink allows the person viewing your digital card to share their details with you, helping turn networking conversations into leads.'],
  ['Can I follow up with contacts on WhatsApp?', 'Yes. ZebraLink supports lead capture and WhatsApp follow-up after a connection is made.'],
  ['Is NFC better than a paper business card?', 'They serve different needs. Paper cards are familiar, while NFC cards can open an updatable digital profile, support lead capture and work together with QR sharing.'],
];

const features = [
  [Nfc, 'Tap to share', 'Open your digital business card with a simple NFC tap on a compatible smartphone.'],
  [QrCode, 'QR backup', 'Share the same profile through QR when NFC is not the preferred option.'],
  [ContactRound, 'Lead capture', 'Give new contacts a simple way to share their details back with you.'],
  [MessageCircle, 'WhatsApp follow-up', 'Continue the conversation after a meeting, event or introduction.'],
  [Smartphone, 'No app required', 'The person receiving your card can open it in a browser without installing ZebraLink.'],
  [BadgeCheck, 'Up to 10 digital cards', 'NFC Plan access unlocks up to 10 digital cards on your ZebraLink account.'],
];

export default function NfcBusinessCardNigeria() {
  const navigate = useNavigate();
  const [showNfcOrder, setShowNfcOrder] = useState(false);

  usePageMeta({
    title: 'NFC Business Card Nigeria | ZebraLink Smart Card',
    description:
      "Order an NFC business card in Nigeria with QR sharing, lead capture and WhatsApp follow-up. ZebraLink Founders' NFC Card is NGN 40,000.",
    ogUrl: 'https://zebralinkcard.com/nfc-business-card-nigeria',
  });

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: "ZebraLink Founders' NFC Card",
    description:
      'Physical NFC business card linked to a ZebraLink digital business card with QR sharing, lead capture and WhatsApp follow-up.',
    brand: { '@type': 'Brand', name: 'ZebraLink' },
    url: 'https://zebralinkcard.com/nfc-business-card-nigeria',
    offers: {
      '@type': 'Offer',
      priceCurrency: 'NGN',
      price: '40000',
      availability: 'https://schema.org/InStock',
      url: 'https://zebralinkcard.com/nfc-business-card-nigeria',
    },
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />

      <header className="border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
            aria-label="Go to ZebraLink home"
          >
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-9 h-9" />
            <span className="font-bold text-xl">ZebraLink</span>
          </button>

          <Button variant="gold" size="sm" onClick={() => setShowNfcOrder(true)}>
            Order NFC Card
          </Button>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-border/60">
          <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary uppercase tracking-wider mb-6">
                <Wifi className="w-3.5 h-3.5" />
                NFC Business Card Nigeria
              </div>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[0.98]">
                NFC Business Cards in Nigeria
                <span className="block text-gradient-gold mt-2">
                  Tap. Connect. Capture the Lead.
                </span>
              </h1>

              <p className="mt-6 text-base md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
                ZebraLink combines a physical NFC business card with a digital business
                card, QR sharing, lead capture and WhatsApp follow-up for professionals,
                founders, sales teams and companies.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <Button variant="gold" size="xl" onClick={() => setShowNfcOrder(true)}>
                  Order Your NFC Card
                  <Nfc className="w-5 h-5 ml-2" />
                </Button>

                <Button
                  variant="gold-outline"
                  size="xl"
                  onClick={() => navigate('/digital-business-card-nigeria')}
                >
                  Learn About Digital Cards
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>

              <div className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs md:text-sm text-muted-foreground">
                {[
                  "Founders' price: ₦40,000",
                  'Physical NFC tap card',
                  'QR sharing included',
                  'Up to 10 digital cards',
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
              Smart business card for modern networking
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              More than a contactless business card.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              A ZebraLink NFC card is not just a physical card with a chip. It connects
              the tap to a digital profile designed to help you share details, collect
              leads and keep the conversation moving.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {features.map(([Icon, title, body]) => (
              <article key={title as string} className="rounded-2xl border border-border bg-card p-6">
                <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">{title as string}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{body as string}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border/60 bg-card/30">
          <div className="container mx-auto px-4 py-16 md:py-20">
            <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr_0.9fr] gap-8 items-center">
              <div>
                <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                  How ZebraLink NFC works
                </p>
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                  One tap opens the door. The digital card does the rest.
                </h2>

                <div className="mt-8 space-y-5">
                  {[
                    ['01', 'Tap the NFC card', 'A compatible smartphone reads the contactless NFC chip.'],
                    ['02', 'Open the ZebraLink profile', 'Your digital business card opens in the browser without requiring the viewer to install an app.'],
                    ['03', 'Share or capture details', 'The visitor can view your information and share their own details back with you.'],
                    ['04', 'Follow up', 'Use the connection for WhatsApp follow-up after the meeting or event.'],
                  ].map(([number, title, body]) => (
                    <div key={number} className="flex gap-4">
                      <div className="shrink-0 w-9 h-9 rounded-full border border-primary/30 bg-primary/10 flex items-center justify-center text-xs font-black text-primary">
                        {number}
                      </div>
                      <div>
                        <h3 className="font-bold">{title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <aside className="rounded-3xl border border-primary/30 bg-background p-7 md:p-8">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">
                    Founders&apos; NFC Card
                  </span>
                </div>

                <div className="flex items-end gap-3 mb-2">
                  <span className="text-4xl font-extrabold text-primary">₦40,000</span>
                  <span className="text-sm text-muted-foreground line-through mb-1">₦50,000</span>
                </div>

                <p className="text-xs text-primary font-semibold mb-6">
                  Founders&apos; price - limited time
                </p>

                <div className="space-y-3 text-sm">
                  {[
                    'Physical NFC business card',
                    'QR code sharing',
                    'Lead capture',
                    'WhatsApp follow-up',
                    'NFC Plan access',
                    'Up to 10 digital cards on your account',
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
                  onClick={() => setShowNfcOrder(true)}
                >
                  Order Your NFC Card
                </Button>
              </aside>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
              Lead capture with NFC
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              The goal is not just to be remembered. It is to keep the connection.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Standard paper cards normally pass your details in one direction. ZebraLink
              can also help the other person share their details with you, so a tap can
              become the start of a follow-up conversation.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {[
              [Nfc, 'Tap at the moment of interest', 'Use the physical card during meetings, conferences, sales conversations and introductions.'],
              [Users, 'Capture the person you met', 'Give the visitor a route to share their contact details instead of relying only on them saving yours.'],
              [Zap, 'Follow up while the meeting is fresh', 'Continue the conversation on WhatsApp instead of letting a paper card disappear into a wallet or drawer.'],
            ].map(([Icon, title, body]) => (
              <article key={title as string} className="rounded-2xl border border-border bg-card p-6">
                <Icon className="w-6 h-6 text-primary mb-4" />
                <h3 className="font-bold mb-2">{title as string}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{body as string}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border/60 bg-card/30">
          <div className="container mx-auto px-4 py-16 md:py-20">
            <div className="max-w-3xl mx-auto text-center mb-10">
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">
                Paper business card vs NFC business card
              </p>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                A physical card, without being limited to paper.
              </h2>
            </div>

            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-5">
              <article className="rounded-2xl border border-border bg-background p-7">
                <h3 className="font-bold text-xl mb-5">Traditional paper business card</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>Printed information is fixed until you reprint.</p>
                  <p>Contact sharing usually stops with what is printed on the card.</p>
                  <p>There is no built-in lead capture.</p>
                  <p>Follow-up depends on the recipient taking the next step.</p>
                </div>
              </article>

              <article className="rounded-2xl border border-primary/30 bg-background p-7">
                <h3 className="font-bold text-xl mb-5 text-primary">
                  ZebraLink NFC business card
                </h3>
                <div className="space-y-3 text-sm">
                  <p>Tap or scan to open a digital profile.</p>
                  <p>Update your digital information without replacing the physical card.</p>
                  <p>Use lead capture to collect the other person&apos;s details.</p>
                  <p>Continue the interaction through WhatsApp follow-up.</p>
                </div>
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
              One NFC card for professionals, founders, teams and companies.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {[
              [CreditCard, 'Professionals', 'Carry one smart business card that opens an updatable digital profile.'],
              [Sparkles, 'Founders & consultants', 'Present a modern professional identity and keep multiple digital cards under one account.'],
              [Users, 'Sales & networking teams', 'Use lead capture to get more value from events, meetings and introductions.'],
              [Building2, 'Brands & companies', 'Explore ZebraLink corporate smart cards for teams and company use cases.'],
            ].map(([Icon, title, body]) => (
              <article key={title as string} className="rounded-2xl border border-border bg-card p-5">
                <Icon className="w-6 h-6 text-primary mb-4" />
                <h3 className="font-bold mb-2">{title as string}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{body as string}</p>
              </article>
            ))}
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
                  NFC business cards, smart cards and contactless networking
                </h2>
              </div>

              <div className="space-y-3">
                {faqs.map(([question, answer]) => (
                  <details key={question} className="group rounded-2xl border border-border bg-background p-5">
                    <summary className="cursor-pointer list-none flex items-start justify-between gap-4 font-bold">
                      <span>{question}</span>
                      <span className="text-primary text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                    </summary>
                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed pr-6">{answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-4xl mx-auto rounded-3xl border border-primary/30 bg-primary/5 px-6 py-10 md:px-10 md:py-12 text-center">
            <Nfc className="w-8 h-8 text-primary mx-auto mb-4" />
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Ready to order your ZebraLink NFC Card?
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Get the physical tap-to-share card and unlock NFC Plan access with up to
              10 digital cards on your account.
            </p>

            <Button
              variant="gold"
              size="xl"
              className="mt-7"
              onClick={() => setShowNfcOrder(true)}
            >
              Order Your NFC Card - ₦40,000
            </Button>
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
