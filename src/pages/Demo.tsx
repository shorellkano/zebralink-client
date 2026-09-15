import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageMeta } from '@/hooks/use-page-meta';
import { Download, Share2, Globe, Phone, Mail, ArrowRight, X as XIcon, Smartphone, ArrowLeft } from 'lucide-react';
import { SiInstagram, SiTiktok, SiYoutube } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa6';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import demoPhoto from '@/assets/demo-profile-photo.png';
import demoLogo from '@/assets/demo-agency-logo.png';

const BRAND_PRIMARY = '#E85D04';
const BRAND_ACCENT = '#1A0600';

const demo = {
  name: 'Adaeze Okafor',
  title: 'Founder & Creative Director',
  company: 'Bloom Creative Agency',
  bio: 'Brand strategist and creative director helping African businesses find their voice on the global stage. Thanks for connecting.',
  email: 'adaeze@bloomcreative.africa',
  website: 'https://bloomcreative.africa',
  phone: '+234 803 555 0000',
  instagram: 'adaeze.creates',
  linkedin: 'adaeze-okafor',
  tiktok: 'adaezecreates',
  youtube: 'adaezecreates',
};

const socials = [
  { href: `https://instagram.com/${demo.instagram}`, Icon: SiInstagram, label: 'Instagram', color: '#E1306C', handle: demo.instagram },
  { href: `https://linkedin.com/in/${demo.linkedin}`, Icon: FaLinkedinIn, label: 'LinkedIn', color: '#0A66C2', handle: demo.linkedin },
  { href: `https://tiktok.com/@${demo.tiktok}`, Icon: SiTiktok, label: 'TikTok', color: '#010101', handle: demo.tiktok },
  { href: `https://youtube.com/@${demo.youtube}`, Icon: SiYoutube, label: 'YouTube', color: '#FF0000', handle: demo.youtube },
];

function CardContent({ onShare, onSave }: { onShare: () => void; onSave: () => void }) {
  return (
    <div className="bg-background min-h-full">
      <div
        className="relative w-full h-32"
        style={{ background: `linear-gradient(135deg, ${BRAND_PRIMARY}cc, ${BRAND_ACCENT})` }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 70%, white 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        />
      </div>

      <div className="relative px-4 -mt-9 mb-2.5">
        <img
          src={demoPhoto}
          alt="Adaeze Okafor"
          className="w-18 h-18 rounded-xl border-4 border-background shadow-xl object-cover"
          style={{ width: 72, height: 72, borderColor: BRAND_PRIMARY }}
        />
      </div>

      <div className="px-4 space-y-3.5 pb-8">
        <div>
          <h1 className="text-base font-extrabold text-foreground tracking-tight leading-tight">{demo.name}</h1>
          <p className="text-xs font-semibold mt-0.5" style={{ color: BRAND_PRIMARY }}>{demo.title}</p>
          <div className="flex items-center gap-1 mt-0.5">
            <img src={demoLogo} alt="Bloom Creative Agency" className="w-3.5 h-3.5 rounded object-contain" />
            <p className="text-[10px] text-muted-foreground">{demo.company}</p>
          </div>
        </div>

        <p className="text-[10px] text-muted-foreground leading-relaxed">{demo.bio}</p>

        <div className="space-y-1.5">
          <a href={`tel:${demo.phone}`} className="flex items-center gap-2.5 p-2 rounded-lg border border-border bg-card" data-testid="link-demo-phone">
            <div className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: BRAND_PRIMARY }}>
              <Phone className="w-3 h-3 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-foreground truncate">{demo.phone}</p>
              <p className="text-[9px] text-muted-foreground">Call or WhatsApp</p>
            </div>
          </a>

          <a href={`mailto:${demo.email}`} className="flex items-center gap-2.5 p-2 rounded-lg border border-border bg-card" data-testid="link-demo-email">
            <div className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: BRAND_PRIMARY }}>
              <Mail className="w-3 h-3 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-foreground truncate">{demo.email}</p>
              <p className="text-[9px] text-muted-foreground">Send an Email</p>
            </div>
          </a>

          <a href={demo.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 p-2 rounded-lg border border-border bg-card" data-testid="link-demo-website">
            <div className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: BRAND_PRIMARY }}>
              <Globe className="w-3 h-3 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-foreground truncate">{demo.website.replace('https://', '')}</p>
              <p className="text-[9px] text-muted-foreground">Visit Website</p>
            </div>
          </a>

          {socials.map(({ href, Icon, label, color, handle }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 p-2 rounded-lg border border-border bg-card" data-testid={`link-demo-${label.toLowerCase()}`}>
              <div className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: color }}>
                <Icon className="w-3 h-3 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-foreground truncate">@{handle}</p>
                <p className="text-[9px] text-muted-foreground">{label}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="space-y-2 pt-0.5">
          <button
            onClick={onSave}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg font-bold text-[11px] transition-opacity hover:opacity-90 active:opacity-80"
            style={{ background: BRAND_PRIMARY, color: '#fff' }}
            data-testid="button-demo-save-contacts"
          >
            <Download className="w-3.5 h-3.5" />
            Save to Contacts
          </button>
          <button
            onClick={onShare}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg font-bold text-[11px] transition-all hover:opacity-90"
            style={{ border: `1.5px solid ${BRAND_PRIMARY}`, color: BRAND_PRIMARY, background: 'transparent' }}
            data-testid="button-demo-share"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share My Contact
          </button>
        </div>

        <a href="/" className="flex items-center justify-center gap-1 pt-1 hover:opacity-80 transition-opacity">
          <img src={zebraLinkLogo} alt="ZebraLink" className="w-3 h-3 opacity-50" />
          <span className="text-[9px] text-muted-foreground">Powered by <span className="font-semibold">ZebraLink</span></span>
        </a>
      </div>
    </div>
  );
}

function PhoneFrame({ onShare, onSave }: { onShare: () => void; onSave: () => void }) {
  return (
    <div className="relative flex-shrink-0">
      {/* Left buttons */}
      <div className="absolute -left-[4px] top-[80px] w-[4px] h-7 bg-zinc-600 rounded-l-sm" />
      <div className="absolute -left-[4px] top-[120px] w-[4px] h-9 bg-zinc-600 rounded-l-sm" />
      <div className="absolute -left-[4px] top-[162px] w-[4px] h-9 bg-zinc-600 rounded-l-sm" />
      {/* Right button */}
      <div className="absolute -right-[4px] top-[120px] w-[4px] h-12 bg-zinc-600 rounded-r-sm" />

      {/* Phone body */}
      <div
        style={{
          width: 270,
          height: 580,
          borderRadius: 46,
          background: 'linear-gradient(160deg, #2a2a2a 0%, #111 100%)',
          boxShadow: '0 0 0 2px #444, 0 24px 64px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)',
          padding: 10,
        }}
      >
        {/* Screen */}
        <div
          className="relative w-full h-full overflow-hidden bg-background"
          style={{ borderRadius: 38 }}
        >
          {/* Status bar - hides scrolling content behind the island */}
          <div className="absolute top-0 left-0 right-0 z-10 bg-background" style={{ height: 46 }} />
          {/* Dynamic island */}
          <div
            className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20"
            style={{ width: 80, height: 24, background: '#000', borderRadius: 16 }}
          />
          {/* Scrollable content - starts below the status bar */}
          <div className="absolute inset-0 overflow-y-auto pt-12" style={{ scrollbarWidth: 'none' }}>
            <CardContent onShare={onShare} onSave={onSave} />
          </div>
          {/* Home indicator */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-16 h-0.5 bg-foreground/20 rounded-full z-20" />
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  const navigate = useNavigate();
  const [showShareCta, setShowShareCta] = useState(false);

  usePageMeta({
    title: 'Demo Card | ZebraLink - See How It Works',
    description: 'See a live example of a ZebraLink digital business card. Tap "Save to Contacts" to see the full experience.',
    ogUrl: 'https://zebralinkcard.com/demo',
  });

  const generateVCard = () => {
    let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
    vcard += `FN:${demo.name}\n`;
    vcard += `N:${demo.name};;;;\n`;
    vcard += `TITLE:${demo.title}\n`;
    vcard += `ORG:${demo.company}\n`;
    vcard += `EMAIL:${demo.email}\n`;
    vcard += `URL:${demo.website}\n`;
    vcard += `TEL;TYPE=CELL:${demo.phone}\n`;
    vcard += `URL;type=Instagram:https://instagram.com/${demo.instagram}\n`;
    vcard += `URL;type=LinkedIn:https://linkedin.com/in/${demo.linkedin}\n`;
    vcard += `URL;type=TikTok:https://tiktok.com/@${demo.tiktok}\n`;
    vcard += `URL;type=YouTube:https://youtube.com/@${demo.youtube}\n`;
    vcard += 'NOTE:Connected via ZebraLink - zebralinkcard.com\n';
    vcard += 'END:VCARD';
    const blob = new Blob([vcard], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${demo.name.replace(/\s+/g, '_')}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ctaPanel = (
    <div className="flex flex-col justify-center gap-5 max-w-xs">
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-foreground leading-tight mb-2">
          One Tap.<br />
          <span style={{ color: BRAND_PRIMARY }}>Infinite Connection.</span>
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          This is exactly what your contacts see when they scan your NFC card or QR code. No app needed.
        </p>
      </div>

      <div className="space-y-2">
        {[
          'Scroll the card to explore all links',
          'Tap Save to Contacts - it actually works',
          'Create your own card in under 3 minutes',
        ].map((step, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: BRAND_PRIMARY }}>
              <span className="text-white text-[10px] font-bold">{i + 1}</span>
            </div>
            <p className="text-sm text-foreground">{step}</p>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <button
          onClick={() => navigate('/auth')}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white transition-opacity hover:opacity-90"
          style={{ background: BRAND_PRIMARY }}
          data-testid="button-demo-cta"
        >
          Create My Free Card
          <ArrowRight className="w-4 h-4" />
        </button>
        <p className="text-center text-xs text-muted-foreground">Free forever. No credit card needed.</p>
      </div>

      <div className="flex items-center gap-2">
        <Smartphone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        <p className="text-xs text-muted-foreground">Your colors, your photo, your links. Fully yours.</p>
      </div>
    </div>
  );

  return (
    <>
      <div
        className="min-h-screen flex flex-col items-center py-8 px-4"
        style={{
          background: 'radial-gradient(ellipse at 70% 10%, #E85D0418 0%, transparent 55%), radial-gradient(ellipse at 10% 90%, #F5C51814 0%, transparent 55%)',
          backgroundColor: 'hsl(var(--background))',
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-7 w-full">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg border border-border hover:border-primary/40 bg-card"
            data-testid="button-demo-back"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <a href="/" className="flex items-center gap-2 mx-auto hover:opacity-80 transition-opacity">
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-6 h-6" />
            <span className="font-bold text-lg text-foreground">ZebraLink</span>
            <span className="text-muted-foreground text-sm">Live Demo</span>
          </a>
          <div className="w-16" />
        </div>

        {/* Mobile: stacked vertically | Desktop: side by side */}
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-start md:gap-12">
          <PhoneFrame onShare={() => setShowShareCta(true)} onSave={generateVCard} />
          <div className="w-full max-w-xs">
            {ctaPanel}
          </div>
        </div>
      </div>

      {/* Share CTA Modal */}
      {showShareCta && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowShareCta(false)}
        >
          <div
            className="relative bg-card rounded-2xl p-6 border border-border w-full max-w-sm text-center"
            onClick={e => e.stopPropagation()}
          >
            <button onClick={() => setShowShareCta(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
              <XIcon className="w-5 h-5" />
            </button>
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: `linear-gradient(135deg, ${BRAND_PRIMARY}33, ${BRAND_PRIMARY}11)` }}
            >
              <Share2 className="w-6 h-6" style={{ color: BRAND_PRIMARY }} />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">Want people to share their contact with you?</h3>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              Create your own ZebraLink card and start capturing leads from every connection.
            </p>
            <button
              onClick={() => navigate('/auth')}
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white transition-opacity hover:opacity-90"
              style={{ background: BRAND_PRIMARY }}
              data-testid="button-demo-cta-create"
            >
              Create My Free Card
              <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => setShowShareCta(false)} className="mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors">
              Continue exploring demo
            </button>
          </div>
        </div>
      )}
    </>
  );
}
