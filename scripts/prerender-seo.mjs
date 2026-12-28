import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SOURCE_HTML = path.join(DIST, 'index.html');

const SITE = 'https://zebralinkcard.com';

/*
  ZEBRALINK SEO PRERENDER

  This creates route-specific HTML shells AFTER Vite has
  successfully built the normal React application.

  IMPORTANT:
  - Source index.html is never modified.
  - React routing is never modified.
  - Vite configuration is never modified.
  - Each SEO route gets its own canonical, title,
    description and static fallback content.
*/

const pages = [
  {
    path: '/for-enterprise',
    title: 'ZebraLink Enterprise | Representative Verification & Organisation-Owned Leads',
    description: 'Help customers verify who represents your organisation, while ensuring business relationships and captured leads remain with the organisation. Request a ZebraLink Enterprise demonstration.',
    h1: 'ZebraLink Enterprise: Your people. Your reputation. Your business relationships.',
    intro: 'Help customers verify who represents your organisation, while ensuring business relationships and captured leads remain with the organisation.',
    ogType: 'website',
  },
  {
    path: '/digital-business-card-nigeria',

    title:
      'Digital Business Card Nigeria | ZebraLink NFC & QR',

    description:
      'Create a digital business card in Nigeria with QR, NFC, lead capture and WhatsApp follow-up. Start free or order a ZebraLink NFC card.',

    h1:
      'Digital Business Cards in Nigeria',

    intro:
      'Create and share a professional digital business card using QR and NFC, capture leads and continue conversations through WhatsApp.',

    ogType: 'website',
  },

  {
    path: '/nfc-business-card-nigeria',

    title:
      'NFC Business Card Nigeria | ZebraLink',

    description:
      'Get an NFC business card in Nigeria with digital profiles, QR sharing, lead capture and WhatsApp follow-up for professionals, founders and teams.',

    h1:
      'NFC Business Cards in Nigeria',

    intro:
      'Tap, connect and capture leads with a ZebraLink NFC business card built for modern professional networking.',

    ogType: 'website',
  },

  {
    path: '/business-card-lead-capture',

    title:
      'Business Card Lead Capture | ZebraLink',

    description:
      'Turn networking conversations into captured leads with a digital business card built for contact collection and WhatsApp follow-up.',

    h1:
      'Business Cards That Capture Leads',

    intro:
      'ZebraLink helps professionals, founders and sales teams capture contacts during meetings, events and introductions instead of only sharing details.',

    ogType: 'website',
  },

  {
    path: '/paper-business-card-alternative',

    title:
      'Paper Business Card Alternative | ZebraLink',

    description:
      'Explore a modern alternative to paper business cards using digital profiles, QR codes, NFC sharing, lead capture and WhatsApp follow-up.',

    h1:
      'A Modern Alternative to Paper Business Cards',

    intro:
      'Move beyond printed cards with a digital business card that can be shared, updated and used to capture contacts after networking.',

    ogType: 'website',
  },

  {
    path: '/guides/what-is-a-digital-business-card',

    title:
      'What Is a Digital Business Card? | ZebraLink Guide',

    description:
      'Learn what a digital business card is, how QR and NFC sharing work, how digital cards differ from paper cards and how they can support lead capture.',

    h1:
      'What Is a Digital Business Card?',

    intro:
      'A practical guide to digital business cards, QR sharing, NFC, lead capture and how modern networking differs from handing over a traditional paper card.',

    ogType: 'article',
  },

  {
    path: '/guides/nfc-business-card-vs-qr-code',

    title:
      'NFC Business Card vs QR Code | ZebraLink Guide',

    description:
      'Compare NFC business cards and QR code business cards. Learn when tap-to-share works best, when QR is more practical, and why ZebraLink supports both.',

    h1:
      'NFC Business Card vs QR Code',

    intro:
      'A practical comparison of NFC tap-to-share and QR code business cards for networking, meetings, events and professional use.',

    ogType: 'article',
  },
];

function fail(message) {
  console.error(
    `\n❌ SEO PRERENDER FAILED\n\n${message}\n`
  );

  process.exit(1);
}

function pass(message) {
  console.log(`✓ ${message}`);
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function removeTag(html, pattern) {
  return html.replace(pattern, '');
}

function replaceRootFallback(
  html,
  h1,
  intro
) {
  const rootPattern =
    /<div\s+id=["']root["'][^>]*>[\s\S]*?<\/div>/i;

  const replacement = `
<div id="root">
  <main>
    <h1>${escapeHtml(h1)}</h1>
    <p>${escapeHtml(intro)}</p>
  </main>
</div>`;

  if (!rootPattern.test(html)) {
    fail(
      'Could not locate the #root fallback in dist/index.html. No prerender files were written.'
    );
  }

  return html.replace(
    rootPattern,
    replacement
  );
}

function createRouteHtml(
  sourceHtml,
  page
) {
  const canonical =
    `${SITE}${page.path}`;

  let html = sourceHtml;

  /*
    REMOVE HOMEPAGE-SPECIFIC METADATA

    This happens only inside each generated route file.
    The original dist/index.html remains untouched.
  */

  html = removeTag(
    html,
    /<title>[\s\S]*?<\/title>/gi
  );

  html = removeTag(
    html,
    /<meta[^>]+name=["']description["'][^>]*>/gi
  );

  html = removeTag(
    html,
    /<link[^>]+rel=["']canonical["'][^>]*>/gi
  );

  html = removeTag(
    html,
    /<meta[^>]+property=["']og:title["'][^>]*>/gi
  );

  html = removeTag(
    html,
    /<meta[^>]+property=["']og:description["'][^>]*>/gi
  );

  html = removeTag(
    html,
    /<meta[^>]+property=["']og:url["'][^>]*>/gi
  );

  html = removeTag(
    html,
    /<meta[^>]+property=["']og:type["'][^>]*>/gi
  );

  html = removeTag(
    html,
    /<meta[^>]+name=["']twitter:title["'][^>]*>/gi
  );

  html = removeTag(
    html,
    /<meta[^>]+name=["']twitter:description["'][^>]*>/gi
  );

  /*
    ROUTE-SPECIFIC METADATA
  */

  const metadata = `
    <title>${escapeHtml(
      page.title
    )}</title>

    <meta
      name="description"
      content="${escapeHtml(
        page.description
      )}"
    />

    <link
      rel="canonical"
      href="${canonical}"
    />

    <meta
      property="og:title"
      content="${escapeHtml(
        page.title
      )}"
    />

    <meta
      property="og:description"
      content="${escapeHtml(
        page.description
      )}"
    />

    <meta
      property="og:url"
      content="${canonical}"
    />

    <meta
      property="og:type"
      content="${page.ogType}"
    />

    <meta
      name="twitter:title"
      content="${escapeHtml(
        page.title
      )}"
    />

    <meta
      name="twitter:description"
      content="${escapeHtml(
        page.description
      )}"
    />

    <script type="application/ld+json">
      ${JSON.stringify(
        {
          '@context':
            'https://schema.org',

          '@type':
            page.ogType === 'article'
              ? 'Article'
              : 'WebPage',

          name: page.title,

          headline:
            page.ogType === 'article'
              ? page.h1
              : undefined,

          description:
            page.description,

          url:
            canonical,

          mainEntityOfPage:
            canonical,

          isPartOf: {
            '@type': 'WebSite',
            '@id':
              'https://zebralinkcard.com/#website',
            name: 'ZebraLink',
            url: SITE,
          },

          publisher: {
            '@type':
              'Organization',
            '@id':
              'https://zebralinkcard.com/#organization',
            name: 'ZebraLink',
            url: SITE,
          },
        },
        null,
        2
      )}
    </script>
`;

  if (!html.includes('</head>')) {
    fail(
      'dist/index.html does not contain </head>.'
    );
  }

  html = html.replace(
    '</head>',
    `${metadata}\n  </head>`
  );

  /*
    STATIC CRAWLER FALLBACK

    React still loads normally afterwards.
  */

  html = replaceRootFallback(
    html,
    page.h1,
    page.intro
  );

  return html;
}

function validateGeneratedHtml(
  html,
  page
) {
  const canonical =
    `${SITE}${page.path}`;

 const required = [
  '<!doctype html',
  'id="root"',
  canonical,
  `<title>${escapeHtml(page.title)}</title>`,
  escapeHtml(page.h1),
];

  for (const marker of required) {
    if (
      !html
        .toLowerCase()
        .includes(
          marker.toLowerCase()
        )
    ) {
      fail(
        `Generated page is missing required marker:\n${marker}`
      );
    }
  }

  /*
    Detect source-code contamination.
  */

  const dangerousMarkers = [
    "import { useEffect } from 'react'",
    "import { useLayoutEffect } from 'react'",
    'export function usePageMeta',
    'type PageMetaOptions',
  ];

  for (
    const marker of
    dangerousMarkers
  ) {
    if (html.includes(marker)) {
      fail(
        `Generated HTML contains source-code marker:\n${marker}`
      );
    }
  }

  /*
    Prevent the exact Bing problem
    we previously experienced.
  */

  const homepageCanonical =
    /<link[^>]+rel=["']canonical["'][^>]+href=["']https:\/\/zebralinkcard\.com\/["'][^>]*>/i;

  if (
    page.path !== '/' &&
    homepageCanonical.test(html)
  ) {
    fail(
      `Generated route still contains the homepage canonical:\n${page.path}`
    );
  }

  /*
    Exactly one canonical must exist.
  */

  const canonicalCount =
    (
      html.match(
        /rel=["']canonical["']/gi
      ) || []
    ).length;

  if (canonicalCount !== 1) {
    fail(
      `Expected exactly 1 canonical tag but found ${canonicalCount} for ${page.path}`
    );
  }

  /*
    Make sure the canonical is the
    current route, not another route.
  */

  const canonicalPattern =
    new RegExp(
      `<link[^>]+rel=["']canonical["'][^>]+href=["']${canonical.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      )}["'][^>]*>`,
      'i'
    );

  if (
    !canonicalPattern.test(html)
  ) {
    fail(
      `Correct canonical was not found for:\n${page.path}`
    );
  }

  /*
    Must retain Vite application assets.
  */

  const assetPattern =
    /\/assets\/[^"' ]+\.(js|css)/i;

  if (!assetPattern.test(html)) {
    fail(
      `Generated HTML has lost its Vite application assets:\n${page.path}`
    );
  }
}

/* --------------------------------------------------
   START
-------------------------------------------------- */

if (!fs.existsSync(SOURCE_HTML)) {
  fail(
    [
      'dist/index.html was not found.',
      '',
      'Run:',
      '',
      'npm run build',
      '',
      'before running the prerender script.',
    ].join('\n')
  );
}

const sourceHtml =
  fs.readFileSync(
    SOURCE_HTML,
    'utf8'
  );

if (
  !sourceHtml
    .toLowerCase()
    .includes('<!doctype html')
) {
  fail(
    'dist/index.html is not valid-looking HTML.'
  );
}

pass(
  'source dist/index.html looks valid'
);

console.log(
  `\nGenerating ${pages.length} ZebraLink SEO pages...\n`
);

for (const page of pages) {
  const routeHtml =
    createRouteHtml(
      sourceHtml,
      page
    );

  validateGeneratedHtml(
    routeHtml,
    page
  );

  const relativePath =
    page.path.replace(
      /^\/+/,
      ''
    );

  const outputDirectory =
    path.join(
      DIST,
      relativePath
    );

  const outputFile =
    path.join(
      outputDirectory,
      'index.html'
    );

  fs.mkdirSync(
    outputDirectory,
    {
      recursive: true,
    }
  );

  fs.writeFileSync(
    outputFile,
    routeHtml,
    'utf8'
  );

  pass(
    `generated ${page.path}/index.html`
  );

  pass(
    `canonical: ${SITE}${page.path}`
  );
}

/* --------------------------------------------------
   FINAL VALIDATION
-------------------------------------------------- */

for (const page of pages) {
  const relativePath =
    page.path.replace(
      /^\/+/,
      ''
    );

  const outputFile =
    path.join(
      DIST,
      relativePath,
      'index.html'
    );

  if (!fs.existsSync(outputFile)) {
    fail(
      `Expected generated file is missing:\n${outputFile}`
    );
  }
}

console.log(
  `\n✅ ZebraLink SEO prerender completed successfully`
);

console.log(
  `✅ ${pages.length} SEO routes generated`
);

console.log(
  '✅ No source application files were modified'
);

console.log(
  '✅ Route-specific canonical URLs validated'
);

console.log(
  '✅ Built application assets preserved\n'
);
