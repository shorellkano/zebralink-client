import { useNavigate } from 'react-router-dom';
import { Footer } from '@/components/Footer';
import { ArrowLeft } from 'lucide-react';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import { usePageMeta } from '@/hooks/use-page-meta';

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    content: [
      'By accessing or using ZebraLink ("the Platform", "we", "our", "us") at zebralinkcard.com, you agree to be bound by these Terms of Service ("Terms"). If you do not agree, you must not use the Platform.',
      'These Terms constitute a legally binding agreement between you and ZebraLink (operated by Upbeatz Marcom, Lagos, Nigeria). Your continued use of the Platform after any changes to these Terms constitutes acceptance of those changes.',
    ],
  },
  {
    title: '2. Eligibility',
    content: [
      'You must be at least 16 years of age to use ZebraLink.',
      'By creating an account, you confirm that all information you provide is accurate, current, and complete.',
      'ZebraLink is intended for professional and business use. You are responsible for ensuring your use complies with all applicable laws in your jurisdiction.',
    ],
  },
  {
    title: '3. Your Account',
    content: [
      'You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account.',
      'You must notify us immediately if you become aware of any unauthorised use of your account.',
      'ZebraLink reserves the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or are otherwise used in a manner that is harmful to other users or to ZebraLink.',
    ],
  },
  {
    title: '4. Use of the Platform',
    content: [
      'ZebraLink grants you a limited, non-exclusive, non-transferable, revocable licence to access and use the Platform for your personal or business professional networking purposes.',
      'You agree not to: (a) use the Platform for any unlawful purpose; (b) upload content that is false, misleading, defamatory, or infringes any third-party rights; (c) attempt to gain unauthorised access to any part of the Platform or its systems; (d) use the Platform to send unsolicited communications (spam); (e) impersonate any person or entity.',
      'You are solely responsible for all content you upload or publish on your ZebraLink profile, including your name, photo, contact details, and social links.',
    ],
  },
  {
    title: '5. Intellectual Property',
    content: [
      'ZebraLink and all associated logos, designs, software, and content created by us are the intellectual property of ZebraLink / Upbeatz Marcom and are protected by applicable intellectual property laws.',
      'You retain ownership of the content you upload to your profile. By uploading content, you grant ZebraLink a non-exclusive, royalty-free, worldwide licence to display that content on the Platform as part of providing the service.',
      'You must not copy, reproduce, distribute, or create derivative works from ZebraLink\'s proprietary materials without our prior written consent.',
    ],
  },
  {
    title: '6. NFC Cards and Physical Products',
    content: [
      'Orders for physical NFC business cards are subject to a separate order confirmation. All sales are final once a card has been produced. Defective or incorrectly produced cards will be replaced at no cost upon verification.',
      'Delivery timelines are estimates and ZebraLink is not liable for delays caused by third-party logistics providers.',
      'All payments for physical products are processed in Nigerian Naira (₦). Payment details will be confirmed via WhatsApp or email following your order submission.',
    ],
  },
  {
    title: '7. Lead Capture and Data Responsibility',
    content: [
      'When a person submits their contact details through your ZebraLink public profile, that data is stored in your leads dashboard and you become the data controller for those contacts.',
      'You agree to use lead data only for legitimate professional follow-up purposes and in compliance with the Nigeria Data Protection Regulation (NDPR) 2019 and any other applicable data protection laws.',
      'ZebraLink is not responsible for how you use contact data captured through your profile. You indemnify ZebraLink against any claims arising from your misuse of lead data.',
    ],
  },
  {
    title: '8. Limitation of Liability',
    content: [
      'ZebraLink provides the Platform on an "as is" and "as available" basis. We do not warrant that the Platform will be uninterrupted, error-free, or free from harmful components.',
      'To the maximum extent permitted by Nigerian law, ZebraLink shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of or inability to use the Platform.',
      'Our total liability to you for any claim arising out of or relating to these Terms or the Platform shall not exceed the amount you paid to ZebraLink in the twelve months preceding the claim.',
    ],
  },
  {
    title: '9. Privacy and Data Protection',
    content: [
      'Your use of ZebraLink is also governed by our Privacy Policy, available at zebralinkcard.com/privacy, which is incorporated into these Terms by reference.',
      'ZebraLink processes personal data in accordance with the Nigeria Data Protection Regulation (NDPR) 2019 as administered by the National Information Technology Development Agency (NITDA).',
    ],
  },
  {
    title: '10. Modifications to the Service',
    content: [
      'ZebraLink reserves the right to modify, suspend, or discontinue any part of the Platform at any time, with or without notice.',
      'We will endeavour to give reasonable notice of any material changes that affect existing users.',
    ],
  },
  {
    title: '11. Governing Law and Dispute Resolution',
    content: [
      'These Terms shall be governed by and construed in accordance with the laws of the Federal Republic of Nigeria.',
      'Any dispute arising from or relating to these Terms or your use of ZebraLink shall first be attempted to be resolved through good-faith negotiation. If not resolved within 30 days, disputes shall be subject to the exclusive jurisdiction of the courts of Lagos State, Nigeria.',
    ],
  },
  {
    title: '12. Contact',
    content: [
      'For any questions regarding these Terms, please contact us at hello@zebralinkcard.com or via WhatsApp at +234 909 792 7111.',
      'ZebraLink is operated by Upbeatz Marcom, Lagos, Nigeria.',
    ],
  },
];

export default function Terms() {
  const navigate = useNavigate();
  usePageMeta({
    title: 'Terms of Service | ZebraLink Digital Business Cards',
    description: 'ZebraLink Terms of Service. Read the terms governing your use of Africa\'s intelligent digital business card platform, governed by Nigerian law.',
    ogUrl: 'https://zebralinkcard.com/terms',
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
            <h1 className="text-3xl font-extrabold text-foreground mb-2">Terms of Service</h1>
            <p className="text-xs text-muted-foreground">Effective date: 3 April 2026 &nbsp;|&nbsp; Governing law: Federal Republic of Nigeria</p>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed mb-8">
            Please read these Terms of Service carefully before using ZebraLink. These Terms govern your access to and use of the ZebraLink platform, including any features, content, and services we offer.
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
