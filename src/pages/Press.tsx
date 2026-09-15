import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageMeta } from '@/hooks/use-page-meta';
import { ArrowLeft, Download, Mail, MessageCircle, Calendar, MapPin, Users, Briefcase, GraduationCap, Globe, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import ceoPhoto from '@/assets/CEO_Savvi_Photo_Jpeg_1774949582848.png';
import ceoPhotoAlt from '@/assets/Chiefo_image_2_1774949524440.jpg';

const PRESS_CONTACT_WHATSAPP = '2348027244825';
const PRESS_EMAIL = 'hello@zebralinkcard.com';

const PRESS_RELEASE_FULL = `FOR IMMEDIATE RELEASE

ZebraLink Launches Africa's First Intelligent Digital Business Card: Turning Every Handshake into a Business Relationship

Lagos, Nigeria - 2026

LAGOS, NIGERIA - ZebraLink today announced the launch of its intelligent digital business card platform, purpose-built for the African professional. Combining NFC tap technology, QR code sharing, real-time lead capture, and AI-powered event intelligence, ZebraLink gives every user a smart, living professional identity that works as hard as they do, with no app required for the person receiving the card.

The platform debuts at a moment when Africa's professional class is growing faster than the tools designed to serve it. Traditional paper business cards are lost, forgotten, or never followed up on. Generic digital card apps treat networking as a passive exchange of contact information. ZebraLink is built around a different premise: that every professional interaction is a potential business relationship, and every one of them deserves to be tracked, organized, and acted on.

At the heart of ZebraLink's offering is ZebraLink Intelligence, a suite of smart networking features exclusive to the platform. Its flagship capability, Event Mode, allows users to activate an event context before a conference, trade show, or meetup. Every lead captured while Event Mode is active is automatically tagged with the event name, enabling the user to see exactly who they met, where, and when. After the event, ZebraLink can send personalized WhatsApp follow-up messages to each contact, turning cold introductions into warm ongoing relationships.

"Networking in Africa is deeply personal. Relationships are everything. But we lose more connections than we keep, not because we don't want to follow up, but because we don't have the right tools to do it. ZebraLink changes that. We are giving every African professional an intelligent identity, one that remembers who you met, keeps your details always current, and helps you build the relationships that build your career." - Olusola Akano, Founder & CEO, ZebraLink

ZebraLink launches with two offerings: the Founders' NFC Card for individual professionals at N40,000 (founders' pricing, limited time), which includes full access to Event Mode and ZebraLink Intelligence; and the Corporate Brand Card programme for businesses and teams, starting from N20,000 per card with a minimum order of 5 units.

The company is headquartered in Lagos, Nigeria, and was founded by Olusola Akano, a strategic marketer with over 8 years of experience driving digital innovation across Africa and Europe. ZebraLink is accessible at zebralinkcard.com.

About ZebraLink:
ZebraLink is a Lagos-based technology company building the infrastructure for intelligent professional networking in Africa. The platform combines NFC smart card technology, QR code sharing, real-time lead capture, and AI-powered event intelligence to give every African professional a smart, living digital identity.

Press enquiries: hello@zebralinkcard.com
Website: zebralinkcard.com`;

export default function Press() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  usePageMeta({
    title: 'Press Room | ZebraLink - Africa\'s Digital Business Card Platform',
    description: 'ZebraLink press room: media resources, press releases, founder bio, brand assets, and press contact for Africa\'s first intelligent digital business card platform.',
    ogUrl: 'https://zebralinkcard.com/press',
  });

  const downloadPressRelease = () => {
    const blob = new Blob([PRESS_RELEASE_FULL], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ZebraLink-Press-Release-2026.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="py-4 px-4 border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-7 h-7" />
            <span className="font-bold text-sm text-foreground">ZebraLink</span>
          </a>
          <a
            href={`mailto:${PRESS_EMAIL}`}
            className="flex items-center gap-1.5 text-xs text-primary hover:underline font-medium"
          >
            <Mail className="w-3.5 h-3.5" />
            Press Enquiry
          </a>
        </div>
      </header>

      <main className="flex-1 px-4 py-10">
        <div className="max-w-3xl mx-auto space-y-14">

          {/* Masthead */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 mb-4 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5">
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Press Room</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-3">
              ZebraLink Media Resources
            </h1>
            <p className="text-muted-foreground text-base max-w-xl mx-auto leading-relaxed">
              Africa's first intelligent digital business card platform. Everything a journalist or media professional needs to cover our story.
            </p>
          </div>

          {/* Press Release */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="bg-primary/10 border-b border-primary/20 px-6 py-5">
              <span className="text-[10px] font-bold text-primary bg-primary/15 px-2 py-0.5 rounded-full uppercase tracking-wider">For Immediate Release</span>
              <h2 className="text-xl font-bold text-foreground mt-2 leading-snug">
                ZebraLink Launches Africa's First Intelligent Digital Business Card: Turning Every Handshake into a Business Relationship
              </h2>
            </div>

            <div className="px-6 py-6 space-y-5 text-sm text-foreground leading-relaxed">
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pb-3 border-b border-border">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> 2026</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Lagos, Nigeria</span>
              </div>

              {/* Preview - always visible */}
              <p>
                <strong>LAGOS, NIGERIA</strong> - ZebraLink today announced the launch of its intelligent digital business card platform, purpose-built for the African professional. Combining NFC tap technology, QR code sharing, real-time lead capture, and AI-powered event intelligence, ZebraLink gives every user a smart, living professional identity that works as hard as they do, with no app required for the person receiving the card.
              </p>

              <blockquote className="border-l-4 border-primary pl-5 py-1 my-2 italic text-muted-foreground bg-primary/5 rounded-r-xl">
                "Networking in Africa is deeply personal. Relationships are everything. But we lose more connections than we keep, not because we don't want to follow up, but because we don't have the right tools to do it. ZebraLink changes that."
                <br />
                <span className="text-xs font-semibold not-italic text-foreground mt-2 block">- Olusola Akano, Founder &amp; CEO, ZebraLink</span>
              </blockquote>

              {/* Full content - shown when expanded */}
              {expanded && (
                <div className="space-y-5">
                  <p>
                    The platform debuts at a moment when Africa's professional class is growing faster than the tools designed to serve it. Traditional paper business cards are lost, forgotten, or never followed up on. Generic digital card apps treat networking as a passive exchange of contact information. ZebraLink is built around a different premise: that every professional interaction is a potential business relationship, and every one of them deserves to be tracked, organized, and acted on.
                  </p>

                  <p>
                    At the heart of ZebraLink's offering is <strong>ZebraLink Intelligence</strong>, a suite of smart networking features exclusive to the platform. Its flagship capability, <strong>Event Mode</strong>, allows users to activate an event context before a conference, trade show, or meetup. Every lead captured while Event Mode is active is automatically tagged with the event name, enabling the user to see exactly who they met, where, and when. After the event, ZebraLink can send personalized WhatsApp follow-up messages to each contact, turning cold introductions into warm ongoing relationships.
                  </p>

                  <div>
                    <p className="font-semibold text-foreground mb-3">The ZebraLink platform delivers:</p>
                    <div className="space-y-2">
                      {[
                        { title: 'NFC + QR sharing', desc: 'Tap or scan to share a full digital profile instantly. The recipient needs no app; it opens in any browser.' },
                        { title: 'Real-time lead capture', desc: 'When someone scans your card and fills in their contact, it is saved to your dashboard automatically.' },
                        { title: 'Event Mode (ZebraLink Intelligence)', desc: 'Enable before any event. Every lead captured during that event is tagged with the event name, giving you instant context and segmentation.' },
                        { title: 'Automated WhatsApp follow-ups', desc: 'After an event, send personalized follow-up messages to every lead captured, with one tap.' },
                        { title: 'Corporate 2-in-1 card', desc: 'For businesses, ZebraLink doubles as a corporate identity card, branded with the company logo, showing employee name, role, and photo.' },
                        { title: 'Privacy controls', desc: 'Users choose exactly what information is visible on their public profile.' },
                        { title: 'Verified badge', desc: 'A trust signal for professionals who have completed identity verification on the platform.' },
                      ].map(({ title, desc }) => (
                        <div key={title} className="flex items-start gap-3">
                          <span className="text-primary font-bold mt-0.5 flex-shrink-0">+</span>
                          <p className="text-muted-foreground"><strong className="text-foreground">{title}:</strong> {desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p>
                    ZebraLink launches with two offerings: the <strong>Founders' NFC Card</strong> for individual professionals at ₦40,000 (founders' pricing, limited time), which includes full access to Event Mode and ZebraLink Intelligence; and the <strong>Corporate Brand Card</strong> programme for businesses and teams, starting from ₦20,000 per card with a minimum order of 5 units.
                  </p>

                  <p>
                    The company is headquartered in Lagos, Nigeria, and was founded by Olusola Akano, a strategic marketer with over 8 years of experience driving digital innovation across Africa and Europe. ZebraLink is accessible at <a href="https://zebralinkcard.com" target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">zebralinkcard.com</a>.
                  </p>

                  <div className="bg-background border border-border rounded-xl p-4 text-xs text-muted-foreground space-y-1">
                    <p className="font-semibold text-foreground text-sm mb-2">About ZebraLink</p>
                    <p>
                      ZebraLink is a Lagos-based technology company building the infrastructure for intelligent professional networking in Africa. The platform combines NFC smart card technology, QR code sharing, real-time lead capture, and AI-powered event intelligence to give every African professional a smart, living digital identity.
                    </p>
                    <p className="pt-1">
                      <strong className="text-foreground">Website:</strong> zebralinkcard.com &nbsp;|&nbsp;
                      <strong className="text-foreground">Press enquiries:</strong> {PRESS_EMAIL}
                    </p>
                  </div>
                </div>
              )}

              {/* Read more / collapse + download */}
              <div className="flex items-center gap-3 pt-2 border-t border-border">
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  {expanded ? 'Show Less' : 'Read Full Release'}
                </button>
                <span className="text-border">|</span>
                <button
                  onClick={downloadPressRelease}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download (.txt)
                </button>
              </div>
            </div>
          </div>

          {/* Founder / CEO */}
          <div>
            <h2 className="text-xl font-bold text-foreground mb-5">Meet the Founder</h2>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              {/* Gold accent top line */}
              <div style={{ height: '3px', background: 'linear-gradient(90deg, #b8860b 0%, #f5c518 50%, #c8a000 100%)' }} />

              <div className="flex flex-col sm:flex-row">
                {/* Photo */}
                <div
                  className="sm:w-56 w-full flex-shrink-0 relative overflow-hidden"
                  style={{ minHeight: '280px', background: '#f5f5f0' }}
                >
                  <img
                    src={ceoPhoto}
                    alt="Olusola Akano - Founder & CEO, ZebraLink"
                    className="w-full h-full object-cover object-top"
                    style={{ minHeight: '280px' }}
                  />
                  {/* Right-edge fade */}
                  <div style={{
                    position: 'absolute', top: 0, right: 0, bottom: 0, width: '48px',
                    background: 'linear-gradient(to right, transparent, var(--card, #fff))',
                    pointerEvents: 'none',
                  }} />
                  {/* Bottom fade */}
                  <div style={{
                    position: 'absolute', left: 0, right: 0, bottom: 0, height: '56px',
                    background: 'linear-gradient(to bottom, transparent, var(--card, #fff))',
                    pointerEvents: 'none',
                  }} />
                </div>

                {/* Bio */}
                <div className="p-6 flex flex-col gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">Olusola Akano</h3>
                    <p className="text-primary font-semibold text-sm mt-0.5">Founder & CEO, ZebraLink</p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Briefcase className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      Lead Strategist, Upbeatz Marcom
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <GraduationCap className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      University of Sunderland, UK
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Globe className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      Lagos · London
                    </div>
                  </div>

                  <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                    <p>
                      Olusola Akano is a strategic marketer and digital innovator with over 8 years of experience building and scaling brands across Africa and Europe. Educated in Business & Management at the University of Sunderland, UK, Olusola currently serves as Lead Strategist at Upbeatz Marcom, a digital marketing agency operating in Lagos and London, where he has spent years at the intersection of brand strategy, technology, and African professional culture.
                    </p>
                    <p>
                      Working across industries and continents, Olusola saw a persistent problem: African professionals are extraordinary at building relationships in person, yet most of those relationships disappear. Buried in a stack of paper business cards, saved as unnamed phone contacts, or simply never followed up on. The tools available to them were built for a different market and did not understand how networking actually works in Africa.
                    </p>
                    <p>
                      ZebraLink was built from that conviction. Not just a smarter business card, but an intelligent networking identity: one that remembers every connection, tags every event, and helps every professional follow up with the kind of warmth and context that African business culture demands.
                    </p>

                    <blockquote className="border-l-3 border-primary pl-4 italic text-foreground/80">
                      "Your network is your net worth. ZebraLink exists to make sure no African professional ever loses a connection that could change their life."
                    </blockquote>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1 border-t border-border">
                    <a
                      href="/ceo-olusola-akano.png"
                      download="Sola-Akano-ZebraLink-CEO.png"
                      className="inline-flex items-center gap-1.5 text-xs bg-primary/10 border border-primary/20 text-primary rounded-full px-3 py-1.5 hover:bg-primary/20 transition-colors font-medium"
                    >
                      <Download className="w-3 h-3" />
                      Download Headshot (PNG)
                    </a>
                    <a
                      href="/ceo-olusola-akano-2.jpg"
                      download="Sola-Akano-ZebraLink-Studio.jpg"
                      className="inline-flex items-center gap-1.5 text-xs bg-card border border-border text-muted-foreground rounded-full px-3 py-1.5 hover:border-primary/50 transition-colors font-medium"
                    >
                      <Download className="w-3 h-3" />
                      Download Alt Photo (JPG)
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Brand Assets */}
          <div>
            <h2 className="text-xl font-bold text-foreground mb-2">Brand Assets</h2>
            <p className="text-sm text-muted-foreground mb-5">
              Use these assets when covering ZebraLink. Please do not alter the logo colours or proportions.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-card border border-border rounded-xl p-5 flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                  <img src={zebraLinkLogo} alt="ZebraLink logo" className="w-10 h-10" />
                </div>
                <p className="text-sm font-semibold text-foreground text-center">ZebraLink Logo</p>
                <a
                  href="/zebralink-icon-512.png"
                  download="ZebraLink-Logo-512.png"
                  className="w-full inline-flex items-center justify-center gap-1.5 text-xs bg-primary/10 border border-primary/20 text-primary rounded-full px-3 py-2 hover:bg-primary/20 transition-colors font-medium"
                >
                  <Download className="w-3 h-3" />
                  Download (512px PNG)
                </a>
              </div>

              <div className="bg-foreground border border-border rounded-xl p-5 flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <img src={zebraLinkLogo} alt="ZebraLink logo on dark" className="w-10 h-10" />
                </div>
                <p className="text-sm font-semibold text-background text-center">On Dark Background</p>
                <a
                  href="/zebralink-icon-192.png"
                  download="ZebraLink-Logo-192.png"
                  className="w-full inline-flex items-center justify-center gap-1.5 text-xs bg-white/10 border border-white/20 text-white rounded-full px-3 py-2 hover:bg-white/20 transition-colors font-medium"
                >
                  <Download className="w-3 h-3" />
                  Download (192px PNG)
                </a>
              </div>

              <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-2.5">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Brand Colours</p>
                {[
                  { name: 'ZebraLink Gold', hex: '#F5C518', bg: '#F5C518' },
                  { name: 'ZebraLink Navy', hex: '#0A0F2C', bg: '#0A0F2C' },
                  { name: 'White', hex: '#FFFFFF', bg: '#FFFFFF' },
                ].map(({ name, hex, bg }) => (
                  <div key={hex} className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg border border-border flex-shrink-0" style={{ background: bg }} />
                    <div>
                      <p className="text-xs font-semibold text-foreground">{name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{hex}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Company Facts */}
          <div>
            <h2 className="text-xl font-bold text-foreground mb-5">Quick Facts</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Founded', value: '2024' },
                { label: 'Headquarters', value: 'Lagos, Nigeria' },
                { label: 'Platform', value: 'zebralinkcard.com' },
                { label: 'Founder', value: 'Olusola Akano' },
                { label: 'Mission', value: 'Intelligent networking for Africa' },
                { label: 'Technology', value: 'NFC + QR + AI lead capture' },
                { label: 'Key Feature', value: 'Event Mode (ZebraLink Intelligence)' },
                { label: 'Operations', value: 'Lagos, Nigeria' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-card border border-border rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</span>
                  <span className="text-sm font-semibold text-foreground text-right">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Press Contact */}
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 text-center">
            <Users className="w-8 h-8 text-primary mx-auto mb-3" />
            <h2 className="text-lg font-bold text-foreground mb-1">Press Enquiries</h2>
            <p className="text-sm text-muted-foreground mb-5 max-w-sm mx-auto">
              For interviews, additional assets, fact-checking, or any media enquiries, reach our team directly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={`mailto:${PRESS_EMAIL}`}
                className="inline-flex items-center justify-center gap-2 bg-card border border-border rounded-full px-5 py-2.5 text-sm font-medium text-foreground hover:border-primary/50 transition-colors"
              >
                <Mail className="w-4 h-4 text-primary" />
                {PRESS_EMAIL}
              </a>
              <a
                href={`https://wa.me/${PRESS_CONTACT_WHATSAPP}?text=${encodeURIComponent('Hello ZebraLink, I am a journalist/media professional and would like to speak about ZebraLink.')}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="gold" className="w-full sm:w-auto">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  WhatsApp Press Line
                </Button>
              </a>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Founder available for interviews on: digital business cards, African professional networking, NFC technology, and founder journeys.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
