import { useNavigate } from 'react-router-dom';
import { Footer } from '@/components/Footer';
import { ArrowLeft } from 'lucide-react';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import { usePageMeta } from '@/hooks/use-page-meta';

const SECTIONS = [
  {
    title: '1. Who we are and how to contact us',
    content: [
      'ZebraLink is operated by Upbeatz Marcom, Lagos, Nigeria ("we", "our", "us"). We can be reached at hello@zebralinkcard.com or via WhatsApp at +234 909 792 7111.',
      'For data protection enquiries, please contact us using the details above. We aim to respond to all privacy requests within 30 days in line with NDPR requirements.',
    ],
  },
  {
    title: '2. Our commitment to your privacy (NDPR)',
    content: [
      'ZebraLink is committed to protecting your personal data in accordance with the Nigeria Data Protection Regulation (NDPR) 2019, as administered by the National Information Technology Development Agency (NITDA).',
      'We collect and process your personal data only where we have a lawful basis to do so: (a) your consent; (b) to perform a contract with you (i.e. to provide the ZebraLink service); (c) to comply with a legal obligation; or (d) for our legitimate business interests, where those interests are not overridden by your rights.',
    ],
  },
  {
    title: '3. What information we collect',
    content: [
      'Account data: when you create an account, we collect your email address and the profile details you choose to add - name, title, company, phone, website, social media handles, and profile photo.',
      'Lead data: when someone visits your public profile and submits their contact details through the "Share My Contact" form, we store their name, email, and phone number linked to your profile.',
      'Usage data: basic information about how the Platform is used (e.g. page views, feature usage) to help us improve the product. We do not sell this data.',
      'NFC/Order data: if you order a physical NFC card, we collect the contact and delivery information required to fulfil your order.',
    ],
  },
  {
    title: '4. How we use your information',
    content: [
      'To create and display your digital business card to the people you share it with.',
      'To store and display leads captured through your profile in your dashboard.',
      'To send you transactional communications such as your welcome email and lead notifications.',
      'To fulfil and deliver physical NFC card orders.',
      'To improve and maintain the Platform based on usage patterns.',
      'We do not sell, rent, or share your personal data with third parties for marketing purposes.',
    ],
  },
  {
    title: '5. Your rights under the NDPR',
    content: [
      'Right of access: you have the right to request a copy of the personal data we hold about you.',
      'Right to rectification: you can update or correct your personal data at any time from your dashboard.',
      'Right to erasure: you have the right to request deletion of your account and all associated personal data. Contact us via WhatsApp or email to request this.',
      'Right to data portability: you may request a copy of your data in a machine-readable format.',
      'Right to object: you may object to certain types of processing, including where we rely on legitimate interests.',
      'Right to withdraw consent: where processing is based on your consent, you may withdraw it at any time without affecting the lawfulness of processing before withdrawal.',
      'To exercise any of these rights, contact us at hello@zebralinkcard.com.',
    ],
  },
  {
    title: '6. What you control',
    content: [
      'You decide which profile fields are visible on your public card. Every field has a visibility toggle - if turned off, it will not appear on your public profile.',
      'You can update or delete your profile information at any time from your dashboard.',
      'You can request full account deletion by contacting us. We will process this within 30 days.',
    ],
  },
  {
    title: '7. Data retention',
    content: [
      'We retain your account and profile data for as long as your account is active, and for up to 12 months after account deletion to comply with legal obligations.',
      'Lead data in your dashboard is retained for as long as you maintain an account, and is deleted when you request account deletion.',
      'You may request earlier deletion at any time by contacting us.',
    ],
  },
  {
    title: '8. Data storage, security, and international transfers',
    content: [
      'Your data is stored using Supabase, a cloud infrastructure provider. Data may be processed and stored outside Nigeria; however, we ensure that appropriate safeguards are in place to protect your data in line with NDPR requirements.',
      'Passwords are never stored in plain text. Authentication is handled via industry-standard secure protocols.',
      'Profile photos are stored in a secure, access-controlled storage bucket.',
      'We take reasonable technical and organisational measures to protect your personal data against unauthorised access, loss, or misuse.',
    ],
  },
  {
    title: '9. Cookies and local storage',
    content: [
      'ZebraLink uses minimal browser storage (localStorage and sessionStorage) only to remember your session and UI preferences such as dismissed banners.',
      'We use a service worker for PWA (progressive web app) functionality, which caches app assets for offline performance. No personal data is cached by the service worker.',
      'We do not use advertising cookies, third-party tracking pixels, or behavioural analytics tools.',
      'Because we do not use non-essential cookies, a cookie consent banner is not required for our current data practices.',
    ],
  },
  {
    title: '10. Third-party services',
    content: [
      'Supabase - our backend and database provider. Data is stored within their secure cloud infrastructure. See supabase.com/privacy.',
      'Resend - used to deliver transactional emails (welcome messages, lead notifications). Your email is shared only as needed to deliver messages.',
      'Tally - used for the Founders\' Card reservation form. Data you submit in that form is also governed by Tally\'s own privacy policy.',
      'These third parties are engaged as data processors acting on our instructions and are not permitted to use your data for their own purposes.',
    ],
  },
  {
    title: '11. Lead data and your responsibilities',
    content: [
      'When visitors submit their contact details through your ZebraLink profile, you become the data controller for those contacts.',
      'You agree to use lead contact data only for legitimate professional networking and follow-up purposes, in compliance with the NDPR and applicable law.',
      'You must not sell, share, or misuse contact data captured through your ZebraLink profile.',
    ],
  },
  {
    title: '12. Children\'s privacy',
    content: [
      'ZebraLink is not intended for use by anyone under the age of 16. We do not knowingly collect personal data from children. If you believe a child has provided us with personal data, please contact us and we will delete it promptly.',
    ],
  },
  {
    title: '13. Changes to this policy',
    content: [
      'We may update this Privacy Policy from time to time. When we do, we will update the effective date at the top of this page and, where changes are material, notify registered users by email.',
      'Continued use of ZebraLink after changes are published constitutes your acceptance of the updated policy.',
    ],
  },
  {
    title: '14. Contact and complaints',
    content: [
      'For any questions about this policy or how your data is handled, contact us at hello@zebralinkcard.com or via WhatsApp at +234 909 792 7111.',
      'If you are not satisfied with how we handle your data, you have the right to lodge a complaint with NITDA (National Information Technology Development Agency) at nitda.gov.ng.',
    ],
  },
];

export default function Privacy() {
  const navigate = useNavigate();
  usePageMeta({
    title: 'Privacy Policy | ZebraLink - NDPR Compliant Data Protection',
    description: 'ZebraLink Privacy Policy. How we collect, use, and protect your data in compliance with the Nigeria Data Protection Regulation (NDPR) 2019.',
    ogUrl: 'https://zebralinkcard.com/privacy',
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

          <div className="mb-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Legal</p>
            <h1 className="text-3xl font-extrabold text-foreground mb-2">Privacy Policy</h1>
            <p className="text-xs text-muted-foreground">
              Effective date: 3 April 2026 &nbsp;|&nbsp; Compliant with the Nigeria Data Protection Regulation (NDPR) 2019
            </p>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed mb-8">
            ZebraLink ("we", "our", "us") is committed to protecting your privacy and your personal data. This policy explains what information we collect, the lawful basis on which we process it, your rights, and how to contact us with any concerns.
          </p>

          <div className="space-y-8">
            {SECTIONS.map((section) => (
              <div key={section.title}>
                <h2 className="text-base font-bold text-foreground mb-3">{section.title}</h2>
                <ul className="space-y-2">
                  {section.content.map((item, i) => (
                    <li key={i} className="text-sm text-muted-foreground leading-relaxed pl-3 border-l-2 border-border">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
