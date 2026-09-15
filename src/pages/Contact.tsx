import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { ArrowLeft, MessageCircle, Mail, Phone, Instagram, Building2 } from 'lucide-react';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import { usePageMeta } from '@/hooks/use-page-meta';

const WHATSAPP_NUMBER = '2348027244825';
const EMAIL = 'hello@zebralinkcard.com';
const INSTAGRAM = 'zebralinkcard';
const PHONE = '+234 802 724 4825';

export default function Contact() {
  const navigate = useNavigate();
  usePageMeta({
    title: 'Contact ZebraLink | Digital Business Cards for Africa',
    description: 'Get in touch with ZebraLink. Reach us on WhatsApp, email, or Instagram. Questions about digital business cards, NFC cards, or corporate orders welcome.',
    ogUrl: 'https://zebralinkcard.com/contact',
  });

  const openWhatsApp = (subject: string) => {
    const msg = encodeURIComponent(`Hello ZebraLink, I'd like to ask about: ${subject}`);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="py-4 px-4 border-b border-border">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-7 h-7" />
            <span className="font-bold text-sm text-foreground">ZebraLink</span>
          </a>
        </div>
      </header>

      <main className="flex-1 px-4 py-10">
        <div className="max-w-2xl mx-auto">

          <div className="mb-10">
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Contact Us</p>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4 leading-tight">
              We'd love to hear from you
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed">
              Have questions or partnership ideas? We reply within 24 hours.
            </p>
          </div>

          <div className="space-y-4 mb-10">

            {/* WhatsApp */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-green-500/15 flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-5 h-5 text-green-500" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground mb-1">WhatsApp</p>
                  <p className="text-sm text-muted-foreground mb-3">Fastest way to reach us - we reply within 24 hours.</p>
                  <div className="flex flex-col gap-2">
                    <Button variant="gold-outline" size="sm" className="w-fit" onClick={() => openWhatsApp('general enquiry')}>
                      General Enquiry
                    </Button>
                    <Button variant="gold-outline" size="sm" className="w-fit" onClick={() => openWhatsApp('corporate brand card order')}>
                      Corporate Card Order
                    </Button>
                    <Button variant="gold-outline" size="sm" className="w-fit" onClick={() => openWhatsApp('support / technical issue')}>
                      Support Issue
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Phone */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground mb-1">Phone</p>
                  <p className="text-sm text-muted-foreground mb-2">Call us directly during business hours.</p>
                  <a
                    href={`tel:${PHONE.replace(/\s/g, '')}`}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {PHONE}
                  </a>
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground mb-1">Email</p>
                  <p className="text-sm text-muted-foreground mb-2">For partnerships, formal requests or detailed enquiries.</p>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {EMAIL}
                  </a>
                </div>
              </div>
            </div>

            {/* Instagram */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-pink-500/15 flex items-center justify-center flex-shrink-0">
                  <Instagram className="w-5 h-5 text-pink-500" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground mb-1">Instagram</p>
                  <p className="text-sm text-muted-foreground mb-2">Follow us and DM us anytime.</p>
                  <a
                    href={`https://instagram.com/${INSTAGRAM}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    @{INSTAGRAM}
                  </a>
                </div>
              </div>
            </div>

            {/* Corporate orders */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground mb-1">Corporate card orders</p>
                  <p className="text-sm text-muted-foreground mb-3">
                    Ordering branded NFC cards for your team? View our pricing and order directly on the homepage.
                  </p>
                  <Button variant="gold" size="sm" onClick={() => navigate('/')}>
                    View Corporate Pricing
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
            <p className="text-sm text-muted-foreground">
              We reply to all messages within 24 hours.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
