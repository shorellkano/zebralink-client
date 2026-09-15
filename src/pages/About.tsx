import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { ArrowLeft, ArrowRight, Zap, Globe, Users, ShieldCheck, User } from 'lucide-react';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import { usePageMeta } from '@/hooks/use-page-meta';

export default function About() {
  const navigate = useNavigate();
  usePageMeta({
    title: 'About ZebraLink | Africa\'s Intelligent Digital Business Card Platform',
    description: 'ZebraLink is built for African professionals. Learn how we use NFC, QR codes, and AI-powered lead capture to transform professional networking across Africa.',
    ogUrl: 'https://zebralinkcard.com/about',
  });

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
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">About Us</p>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4 leading-tight">
              We are building Africa's networking layer
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed">
              ZebraLink is a digital business card platform designed from the ground up for African professionals and brands. We believe your network is your net worth - and sharing it should be instant, smart, and yours to control.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            {[
              {
                icon: Zap,
                title: 'Instant sharing',
                desc: 'Share your full profile in one tap or scan. No app downloads, no friction, no lost cards.',
              },
              {
                icon: Globe,
                title: 'Made for Africa',
                desc: 'Designed around how African professionals network - at events, markets, boardrooms and everywhere in between.',
              },
              {
                icon: Users,
                title: 'Lead capture',
                desc: 'Every connection is tracked. Know who scanned your card, when, and follow up with confidence.',
              },
              {
                icon: ShieldCheck,
                title: 'You stay in control',
                desc: 'Choose exactly what information is visible on your public profile. Update it anytime, instantly.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card border border-border rounded-xl p-5">
                <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center mb-3">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <p className="font-semibold text-foreground mb-1">{title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-card border border-primary/20 rounded-2xl p-6 mb-10">
            <h2 className="text-lg font-bold text-foreground mb-3">Our mission</h2>
            <p className="text-muted-foreground leading-relaxed text-sm">
              Paper business cards get lost, go out of date, and damage the environment. We are replacing them with something smarter - a living digital card that updates in real time, captures leads automatically, and works anywhere in the world with just a QR code or NFC tap.
            </p>
            <p className="text-muted-foreground leading-relaxed text-sm mt-3">
              For corporate brands, ZebraLink goes further - one card that doubles as a digital business card and a corporate identity card, giving every employee a branded, connected presence that reflects the company they represent.
            </p>
          </div>

          {/* Founder */}
          <div className="bg-card border border-border rounded-2xl p-6 mb-10">
            <h2 className="text-lg font-bold text-foreground mb-4">Meet the founder</h2>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                <User className="w-7 h-7 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-base">Olusola Akano</p>
                <p className="text-sm text-primary font-medium">Founder & CEO</p>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  Building the infrastructure for how African professionals connect, share, and grow their networks.
                </p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Button variant="gold" onClick={() => navigate('/auth')}>
              Create Your Free Card
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
