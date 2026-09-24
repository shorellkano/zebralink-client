import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SOURCE_HTML = path.join(DIST, 'index.html');

const SITE = 'https://zebralinkcard.com';

/*
  PHASE 1 TEST

  We are deliberately prerendering only ONE route first.

  Bing specifically flagged this page as using the homepage canonical.
  Once this works safely in production, we will expand the same system
  to the other ZebraLink SEO pages.
*/

const pages = [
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
  console.error(`\n❌ SEO PRERENDER FAILED\n\n${message}\n`);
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

function replaceRootFallback(html, h1, intro) {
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

  return html.replace(rootPattern, replacement);
}

function createRouteHtml(sourceHtml, page) {
  const canonical =
    `${SITE}${page.path}`;

  let html = sourceHtml;

  /*
    Remove metadata inherited from the homepage.

    This is done only in the generated route HTML.
    The real root index.html is NOT modified.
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
    Route-specific metadata injected before </head>.
  */

  const metadata = `
    <title>${escapeHtml(page.title)}</title>

    <meta
      name="description"
      content="${escapeHtml(page.description)}"
    />

    <link
      rel="canonical"
      href="${canonical}"
    />

    <meta
      property="og:title"
      content="${escapeHtml(page.title)}"
    />

    <meta
      property="og:description"
      content="${escapeHtml(page.description)}"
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
      content="${escapeHtml(page.title)}"
    />

    <meta
      name="twitter:description"
      content="${escapeHtml(page.description)}"
    />

    <script type="application/ld+json">
      ${JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: page.title,
          description: page.description,
          url: canonical,
          isPartOf: {
            '@type': 'WebSite',
            name: 'ZebraLink',
            url: SITE,
          },
          publisher: {
            '@type': 'Organization',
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
    Replace only the static fallback inside #root.

    React will still load from the normal Vite bundle.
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
    `<title>${page.title}</title>`,
    page.h1,
  ];

  for (const marker of required) {
    if (
      !html
        .toLowerCase()
        .includes(marker.toLowerCase())
    ) {
      fail(
        `Generated page is missing required marker:\n${marker}`
      );
    }
  }

  const dangerousMarkers = [
    "import { useEffect } from 'react'",
    "import { useLayoutEffect } from 'react'",
    'export function usePageMeta',
    'type PageMetaOptions',
  ];

  for (
    const marker of dangerousMarkers
  ) {
    if (html.includes(marker)) {
      fail(
        `Generated HTML contains source-code marker:\n${marker}`
      );
    }
  }

  /*
    Make sure this route does NOT still advertise
    the homepage as canonical.
  */

  const homepageCanonical =
    /<link[^>]+rel=["']canonical["'][^>]+href=["']https:\/\/zebralinkcard\.com\/["'][^>]*>/i;

  if (homepageCanonical.test(html)) {
    fail(
      `Generated route still contains the homepage canonical:\n${page.path}`
    );
  }

  /*
    Exactly one canonical should remain.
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
    page.path.replace(/^\/+/, '');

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

console.log(
  '\n✅ ZebraLink SEO prerender test completed successfully\n'
);

console.log(
  'No source application files were modified.'
);

console.log(
  'Test route:'
);

console.log(
  `${SITE}/guides/nfc-business-card-vs-qr-code`
);