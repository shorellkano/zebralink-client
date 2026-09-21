const schemaGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id':
        'https://zebralinkcard.com/#organization',
      name: 'ZebraLink',
      url: 'https://zebralinkcard.com/',
      logo: {
        '@type': 'ImageObject',
        url:
          'https://zebralinkcard.com/zebralink-icon-512.png',
      },
      description:
        'ZebraLink is a digital and NFC business card platform built for African professionals, entrepreneurs, teams and companies.',
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+2348027244825',
        contactType: 'customer support',
        availableLanguage: ['English'],
      },
    },
    {
      '@type': 'WebSite',
      '@id':
        'https://zebralinkcard.com/#website',
      url: 'https://zebralinkcard.com/',
      name: 'ZebraLink',
      publisher: {
        '@id':
          'https://zebralinkcard.com/#organization',
      },
      inLanguage: 'en',
    },
    {
      '@type': 'SoftwareApplication',
      '@id':
        'https://zebralinkcard.com/#software',
      name: 'ZebraLink',
      url: 'https://zebralinkcard.com/',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description:
        'Create and manage digital business cards, share them by QR code or NFC tap, capture leads and follow up through WhatsApp.',
      publisher: {
        '@id':
          'https://zebralinkcard.com/#organization',
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'NGN',
        description:
          'Free account with up to 3 digital cards.',
      },
      featureList: [
        'Digital business cards',
        'QR code sharing',
        'NFC business card support',
        'Lead capture',
        'WhatsApp follow-up',
        'Multiple digital cards per account',
        'Corporate business card ordering',
      ],
    },
    {
      '@type': 'Product',
      '@id':
        'https://zebralinkcard.com/#founders-nfc-card',
      name: "ZebraLink Founders' NFC Card",
      url: 'https://zebralinkcard.com/',
      image:
        'https://zebralinkcard.com/og-image.png',
      description:
        'A physical ZebraLink NFC business card that unlocks NFC access and up to 10 digital cards on the account.',
      category: 'NFC business card',
      brand: {
        '@type': 'Brand',
        name: 'ZebraLink',
      },
      offers: {
        '@type': 'Offer',
        url: 'https://zebralinkcard.com/',
        priceCurrency: 'NGN',
        price: '40000',
      },
    },
  ],
};

export function SeoSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schemaGraph),
      }}
    />
  );
}
