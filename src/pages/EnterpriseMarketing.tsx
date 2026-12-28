import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, ContactRound, ShieldCheck, Users, UserRoundCheck, Mail, MessageCircle } from 'lucide-react';
import { MarketingHeader } from '@/components/MarketingHeader';
import { Footer } from '@/components/Footer';
import { usePageMeta } from '@/hooks/use-page-meta';
import { useAuth } from '@/contexts/AuthContext';

const enquiryText = 'Hello ZebraLink, I would like to arrange an Enterprise demonstration for my organisation.';
const whatsappUrl = 'https://wa.me/2348027244825?text=' + encodeURIComponent(enquiryText);
const emailUrl = 'mailto:hello@zebralinkcard.com?subject=' + encodeURIComponent('ZebraLink Enterprise demonstration') + '&body=' + encodeURIComponent(enquiryText);

const features = [
  { icon: ShieldCheck, title: 'Representative verification', copy: 'Help customers check whether a person is approved to represent your organisation through ZebraLink.' },
  { icon: Users, title: 'Staff identity and access', copy: 'Organise staff and teams, manage roles, and link approved professional profiles to your organisation.' },
  { icon: ContactRound, title: 'Organisation-owned leads', copy: 'Bring leads captured through your Enterprise workspace together so valuable business contacts stay with the organisation.' },
];

export default function EnterpriseMarketing() {
  const { user } = useAuth();

  usePageMeta({
    title: 'ZebraLink Enterprise | Representative Verification & Organisation-Owned Leads',
    description: 'Help customers verify who represents your organisation, while ensuring business relationships and captured leads remain with the organisation. Request a ZebraLink Enterprise demonstration.',
    ogUrl: 'https://zebralinkcard.com/for-enterprise',
  });

  return (
    <div className="min-h-screen bg-slate-50 text-background">
      <MarketingHeader />
      <main>
        <section className="overflow-hidden bg-background text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-24">
            <div>
              <Link to="/" className="text-sm font-medium text-white/75 hover:text-primary">ZebraLink</Link>
              <span className="mx-2 text-white/60" aria-hidden="true">/</span>
              <span className="text-sm font-bold text-primary">Enterprise</span>
              <h1 className="mt-5 max-w-2xl text-[clamp(2.7rem,6vw,4.8rem)] font-extrabold leading-[1.06] tracking-[-0.045em]">Your people. Your reputation. <span className="text-primary">Your business relationships.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/90 sm:text-xl">Help customers verify who represents your organisation, while ensuring business relationships and captured leads remain with the organisation.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#request-demo" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90">Request corporate demo <ArrowRight className="h-4 w-4" /></a>
                {user && <Link to="/enterprise" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/50 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">Open my workspace</Link>}
              </div>
              <p className="mt-4 text-sm text-white/75">Speak with us about your organisation’s requirements and pilot availability.</p>
            </div>

            <figure className="min-w-0 rounded-2xl border border-white/25 bg-white/10 p-4 sm:p-6">
              <div className="rounded-xl bg-white p-5 text-background shadow-xl sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-background text-white"><Building2 className="h-6 w-6" /></div>
                    <div><p className="font-extrabold">Apex Advisory</p><p className="text-xs text-slate-600">Illustrative organisation</p></div>
                  </div>
                  <ShieldCheck className="h-7 w-7 shrink-0 text-background" aria-hidden="true" />
                </div>
                <div className="flex items-center gap-4 py-5">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary/15 text-background text-lg font-extrabold">TA</div>
                  <div className="min-w-0">
                    <p className="font-extrabold">Tolu Adebayo</p>
                    <p className="mt-1 text-sm text-slate-600">Business Development Manager</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl bg-[#E8F5EC] p-4 text-[#176537]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <div><p className="text-sm font-bold">Organisation-approved status</p><p className="mt-1 text-xs leading-relaxed">Example of how a customer could see a representative’s approval status.</p></div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/20 bg-background p-4"><Users className="h-5 w-5 text-primary" /><p className="mt-3 text-sm font-bold">Team identities</p></div>
                <div className="rounded-xl border border-white/20 bg-background p-4"><ContactRound className="h-5 w-5 text-primary" /><p className="mt-3 text-sm font-bold">Shared workspace leads</p></div>
              </div>
              <figcaption className="mt-3 text-center text-xs text-white/75">Illustrative example only — not a live verification result.</figcaption>
            </figure>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Beyond a digital business card.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">Designed for organisations whose people represent the business every day, whether in the office, in the field or at events.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, copy }) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/15 text-background"><Icon className="h-6 w-6" /></div>
                <h3 className="mt-5 text-xl font-extrabold">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Three questions every organisation should ask.</h2>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {[
                ['How do customers verify our representatives?', 'Give them a clear way to check organisation-approved affiliation, instead of relying on a static card alone.'],
                ['What happens to leads when an employee leaves?', 'Leads captured within Enterprise are intended to remain in the organisation’s workspace, rather than with a departing individual.'],
                ['Who controls our staff’s business identities?', 'Use the organisation workspace to manage linked profiles, roles and verification approvals.'],
              ].map(([question, answer]) => (
                <article key={question} className="border-l-4 border-primary bg-slate-50 p-5">
                  <h3 className="text-lg font-extrabold leading-snug">{question}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{answer}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-sm leading-relaxed text-slate-600">Representative verification concerns an organisation’s approval of its own representatives; it is not government-issued identity verification or a guarantee of an individual’s conduct.</p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How Enterprise is designed to work.</h2>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {[
              { icon: Building2, title: 'Set up your organisation', copy: 'Create an organisation workspace and invite relevant team members.' },
              { icon: UserRoundCheck, title: 'Approve representatives', copy: 'Link their ZebraLink profiles and manage their approval status.' },
              { icon: ContactRound, title: 'Connect and capture', copy: 'Share professional profiles and capture relationships within the organisation’s workspace.' },
            ].map(({ icon: Icon, title, copy }) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <Icon className="h-7 w-7 text-background" />
                <h3 className="mt-4 text-xl font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="request-demo" className="scroll-mt-6 bg-background text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-7 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h2 className="max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl">Let’s talk about your organisation.</h2>
              <p className="mt-4 max-w-lg leading-relaxed text-white/90">Tell us about your team and the relationships you need to protect. We’ll arrange an Enterprise demonstration and discuss availability.</p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"><MessageCircle className="h-5 w-5" /> Request demo via WhatsApp</a>
              <a href={emailUrl} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/50 px-5 py-3 text-sm font-bold hover:bg-white/10"><Mail className="h-5 w-5" /> Email us</a>
              <Link to="/brands" className="inline-flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white/90 hover:bg-white/10">Explore corporate smart cards <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
