import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageMeta } from '@/hooks/use-page-meta';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { BrandOrderModal } from '@/components/BrandOrderModal';
import {
  ArrowLeft, ArrowRight, Building2, CreditCard, Smartphone,
  Check, Users, BarChart3, Palette, Zap, MessageCircle, RotateCcw, Wifi
} from 'lucide-react';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

const WHATSAPP = '2348027244825';

const GOLD = 'linear-gradient(135deg, #b8860b 0%, #d4a520 25%, #f5c518 50%, #ffd700 70%, #c8a000 100%)';
const CARD_BG = 'linear-gradient(160deg, #16439e 0%, #246bcd 45%, #123c90 100%)';
const CARD_SHADOW = `
  0 40px 80px rgba(0,0,0,0.9),
  0 20px 40px rgba(0,0,0,0.7),
  0 8px 16px rgba(0,0,0,0.5),
  0 2px 4px rgba(0,0,0,0.4),
  inset 0 1px 0 rgba(255,255,255,0.08),
  inset 0 -1px 0 rgba(0,0,0,0.5)
`.trim();

function SimChip() {
  return (
    <div style={{
      width: '36px', height: '28px',
      background: GOLD,
      borderRadius: '4px',
      border: '0.5px solid rgba(255,200,0,0.4)',
      padding: '3px',
      display: 'grid',
      gridTemplateColumns: '1fr 2fr 1fr',
      gridTemplateRows: '1fr 1fr 1fr',
      gap: '2px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.3)',
    }}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} style={{
          background: i === 4 ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.25)',
          borderRadius: '1px',
        }} />
      ))}
    </div>
  );
}

function CardMockup() {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flex flex-col items-center gap-4">
      <div style={{ perspective: '900px' }}>
        <div
          className="animate-card-float"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(6deg) rotateY(-8deg)',
          }}
        >
          <div
            style={{
              width: '340px',
              height: '214px',
              position: 'relative',
              transformStyle: 'preserve-3d',
              transition: 'transform 0.75s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              cursor: 'pointer',
            }}
            onClick={() => setFlipped(!flipped)}
          >

            {/* FRONT - Corporate ID */}
            <div style={{
              position: 'absolute', width: '100%', height: '100%',
              backfaceVisibility: 'hidden',
              borderRadius: '16px',
              overflow: 'hidden',
              background: CARD_BG,
              boxShadow: CARD_SHADOW,
            }}>
              {/* Gloss overlay */}
              <div style={{
                position: 'absolute', inset: 0, zIndex: 10, borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 35%, transparent 55%)',
                pointerEvents: 'none',
              }} />

              {/* Card edge highlight */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
                background: 'rgba(255,255,255,0.15)',
              }} />

              {/* Gold top strip */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
                background: GOLD,
                boxShadow: '0 1px 6px rgba(245,197,24,0.6)',
              }} />

              {/* Top row: logo + chip */}
              <div style={{ position: 'absolute', top: '18px', left: '20px', right: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '6px',
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Building2 size={14} color="rgba(255,255,255,0.5)" />
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', fontWeight: 600, letterSpacing: '0.05em' }}>YOUR BRAND</span>
                </div>
                <SimChip />
              </div>

              {/* Employee info */}
              <div style={{ position: 'absolute', top: '68px', left: '20px', right: '20px', display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
                {/* Photo */}
                <div style={{
                  width: '52px', height: '52px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(245,197,24,0.15) 0%, rgba(255,255,255,0.05) 100%)',
                  border: '1.5px solid rgba(245,197,24,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 0 12px rgba(245,197,24,0.15)',
                }}>
                  <Users size={20} color="rgba(245,197,24,0.5)" />
                </div>
                <div style={{ paddingBottom: '2px' }}>
                  <p style={{ color: '#ffffff', fontWeight: 700, fontSize: '15px', lineHeight: 1.2, margin: 0, textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
                    Adebayo Okonkwo
                  </p>
                  <p style={{ color: '#f5c518', fontWeight: 600, fontSize: '10px', margin: '3px 0 2px', letterSpacing: '0.03em' }}>
                    Head of Business Development
                  </p>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '9.5px', margin: 0, letterSpacing: '0.02em' }}>
                    Acme Corp Nigeria Ltd
                  </p>
                </div>
              </div>

              {/* Subtle zebra stripe pattern bottom-right */}
              <div style={{
                position: 'absolute', bottom: 0, right: 0, width: '80px', height: '60px',
                overflow: 'hidden', opacity: 0.04,
              }}>
                {[0, 10, 20, 30, 40, 50].map(i => (
                  <div key={i} style={{
                    position: 'absolute', left: `${i - 20}px`, top: 0, bottom: 0,
                    width: '6px', background: 'white',
                    transform: 'skewX(-20deg)',
                  }} />
                ))}
              </div>

              {/* Bottom row */}
              <div style={{ position: 'absolute', bottom: '14px', left: '20px', right: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '9px', fontFamily: 'monospace', letterSpacing: '0.15em' }}>
                  ZL 0000 0000 4821
                </span>
                <img src={zebraLinkLogo} alt="ZebraLink" style={{ width: '18px', height: '18px', opacity: 0.3 }} />
              </div>
            </div>

            {/* BACK - NFC / Digital */}
            <div style={{
              position: 'absolute', width: '100%', height: '100%',
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              borderRadius: '16px',
              overflow: 'hidden',
              background: CARD_BG,
              boxShadow: CARD_SHADOW,
            }}>
              {/* Gloss overlay */}
              <div style={{
                position: 'absolute', inset: 0, zIndex: 10, borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 35%, transparent 55%)',
                pointerEvents: 'none',
              }} />

              {/* Magnetic stripe */}
              <div style={{
                position: 'absolute', top: '28px', left: 0, right: 0, height: '36px',
                background: 'linear-gradient(to bottom, #16439e 0%, #123c90 50%, #16439e 100%)',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.8), inset 0 -2px 4px rgba(0,0,0,0.8)',
              }} />

              {/* Gold bottom strip */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px',
                background: GOLD,
                boxShadow: '0 -1px 6px rgba(245,197,24,0.6)',
              }} />

              {/* Center content */}
              <div style={{ position: 'absolute', top: '78px', left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                {/* QR code */}
                <div style={{
                  width: '64px', height: '64px', background: 'white',
                  borderRadius: '8px', padding: '6px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
                }}>
                  <div style={{ width: '100%', height: '100%', display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px' }}>
                    {[1,1,1,1,1,1,1, 1,0,0,0,0,0,1, 1,0,1,0,1,0,1, 1,0,0,0,0,0,1, 1,1,0,1,0,1,1, 0,1,1,0,1,0,0, 1,0,1,1,0,0,1].map((v, i) => (
                      <div key={i} style={{ background: v ? '#0b0b1a' : 'transparent', borderRadius: '0.5px' }} />
                    ))}
                  </div>
                </div>

                {/* NFC icon */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <div style={{
                    width: '20px', height: '20px', borderRadius: '50%',
                    border: '1.5px solid rgba(245,197,24,0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(245,197,24,0.08)',
                  }}>
                    <Wifi size={10} color="#f5c518" style={{ transform: 'rotate(90deg)' }} />
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '9px', fontWeight: 700, margin: 0, letterSpacing: '0.05em' }}>
                    TAP OR SCAN TO CONNECT
                  </p>
                </div>
                <p style={{ color: 'rgba(245,197,24,0.6)', fontSize: '9px', fontFamily: 'monospace', margin: 0 }}>
                  zebralink.card/adebayo
                </p>
              </div>

              {/* Bottom: ZebraLink */}
              <div style={{ position: 'absolute', bottom: '14px', left: '20px', right: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <img src={zebraLinkLogo} alt="ZebraLink" style={{ width: '14px', height: '14px', opacity: 0.6 }} />
                  <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '9px', fontWeight: 600, letterSpacing: '0.08em' }}>ZEBRALINK</span>
                </div>
                <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '8px', fontFamily: 'monospace' }}>NFC ENABLED</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      <button
        onClick={() => setFlipped(!flipped)}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <RotateCcw className="w-3 h-3" />
        {flipped ? 'See front (Corporate ID)' : 'See back (NFC / QR)'}
      </button>
    </div>
  );
}

export default function Brands() {
  const navigate = useNavigate();
  const [showOrder, setShowOrder] = useState(false);
  usePageMeta({
    title: 'Corporate Digital Business Cards for African Brands | ZebraLink',
    description: 'Order branded NFC digital business cards for your team. ZebraLink Brand Cards include your logo, employee name, role, and photo. Minimum 5 cards. Lagos, Nigeria.',
    ogUrl: 'https://zebralinkcard.com/brands',
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="py-4 px-4 border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-7 h-7" />
            <span className="font-bold text-sm text-foreground">ZebraLink</span>
          </a>
          <Button variant="gold" size="sm" onClick={() => setShowOrder(true)}>
            Order Now
          </Button>
        </div>
      </header>

      <main className="flex-1 px-4 py-10">
        <div className="max-w-2xl mx-auto space-y-12">

          {/* Hero */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 mb-4 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5">
              <Building2 className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-bold text-primary uppercase tracking-wider">For Brands & Companies</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-3 leading-tight">
              One card. Two powerful identities.
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed mb-10 max-w-lg mx-auto">
              Give every employee a smart card branded to your company that works as their digital business card and their corporate ID, all in one tap.
            </p>

            {/* Card mockup */}
            <CardMockup />

            {/* Dual use pills */}
            <div className="flex gap-3 flex-wrap justify-center mt-10 mb-6">
              <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 text-sm font-medium text-foreground">
                <Smartphone className="w-4 h-4 text-primary" />
                Digital Business Card
              </div>
              <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 text-sm font-medium text-foreground">
                <CreditCard className="w-4 h-4 text-primary" />
                Corporate Identity Card
              </div>
            </div>

            <Button variant="gold" size="lg" className="w-full sm:w-auto" onClick={() => setShowOrder(true)}>
              Order Corporate Cards
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {/* How it works */}
          <div>
            <h2 className="text-xl font-bold text-foreground mb-4">How the 2-in-1 works</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: Palette, title: 'Your brand on every card', desc: 'We design each card with your logo and brand colours.' },
                { icon: Smartphone, title: 'Tap or scan to share', desc: "Anyone can tap or scan the QR and the employee's full profile opens instantly." },
                { icon: CreditCard, title: 'Corporate ID built in', desc: 'Name, role, department, photo. Doubles as an ID at events and offices.' },
                { icon: BarChart3, title: 'Lead capture for every scan', desc: 'Every scan is tracked. Your team collects contacts automatically.' },
                { icon: Users, title: 'Each employee, their own profile', desc: 'Update details anytime. No reprinting needed.' },
                { icon: Zap, title: 'Lives forever', desc: 'Details change, roles change, the card stays the same.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="bg-card border border-border rounded-xl p-4 flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm mb-0.5">{title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h2 className="text-xl font-bold text-foreground mb-1">Pricing</h2>
            <p className="text-sm text-muted-foreground mb-4">Minimum order: 5 cards. Volume discounts apply.</p>
            <div className="space-y-3">
              <div className="bg-card border border-border rounded-xl px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-foreground">Starter Pack</p>
                  <p className="text-sm text-muted-foreground">5 cards, perfect to start</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-primary">₦30,000</p>
                  <p className="text-xs text-muted-foreground">per card · ₦150,000 total</p>
                </div>
              </div>
              <div className="bg-primary/5 border border-primary/30 rounded-xl px-5 py-4 flex items-center justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-bl-lg">
                  BEST VALUE
                </div>
                <div>
                  <p className="font-bold text-foreground">Brand Pack</p>
                  <p className="text-sm text-muted-foreground">20 cards, equip your team</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-primary">₦20,000</p>
                  <p className="text-xs text-muted-foreground">per card · ₦400,000 total</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Need a custom quantity? Contact us on WhatsApp.
            </p>
          </div>

          {/* What's included */}
          <div className="bg-card border border-primary/20 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-foreground mb-4">What's included with every card</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Premium branded NFC smart card',
                'Your logo and brand colours on every card',
                'QR code, works on iPhone and Android',
                'Corporate ID mode (name, role, photo)',
                'Unique digital profile per employee',
                'Lead capture, collect contacts on every scan',
                'Lifetime profile updates, no reprinting',
                'ZebraLink dashboard for each employee',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="space-y-3">
            <Button variant="gold" size="lg" className="w-full" onClick={() => setShowOrder(true)}>
              Order Corporate Cards
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              variant="gold-outline"
              size="lg"
              className="w-full"
              onClick={() => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello ZebraLink, I have a question about corporate card orders.')}`, '_blank')}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Ask a Question on WhatsApp
            </Button>
          </div>

        </div>
      </main>

      <BrandOrderModal open={showOrder} onClose={() => setShowOrder(false)} />
      <Footer />
    </div>
  );
}

