import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const cwd = process.cwd();

const configPath = path.join(
  cwd,
  'config',
  'production-guardrails.json'
);

const allowProtectedChanges =
  process.argv.includes('--allow-protected');

function fail(message) {
  console.error(
    `\n❌ DEPLOYMENT BLOCKED\n\n${message}\n`
  );
  process.exit(1);
}

function pass(message) {
  console.log(`✓ ${message}`);
}

function info(message) {
  console.log(`ℹ ${message}`);
}

function runGit(command) {
  try {
    return execSync(command, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

if (!fs.existsSync(configPath)) {
  fail(
    'Missing config/production-guardrails.json'
  );
}

let config;

try {
  config = JSON.parse(
    fs.readFileSync(configPath, 'utf8')
  );
} catch (error) {
  fail(
    `production-guardrails.json is not valid JSON.\n\n${error.message}`
  );
}

/* --------------------------------------------------
   1. PROTECTED INFRASTRUCTURE CHANGE DETECTOR
-------------------------------------------------- */

const protectedFiles =
  config.protectedFiles || [];

const changedProtectedFiles = [];

for (const file of protectedFiles) {
  const status = runGit(
    `git status --porcelain -- "${file}"`
  );

  if (status) {
    changedProtectedFiles.push(file);
  }
}

if (changedProtectedFiles.length > 0) {
  if (!allowProtectedChanges) {
    fail(
      [
        'Protected ZebraLink infrastructure has changed:',
        '',
        ...changedProtectedFiles.map(
          (file) => `- ${file}`
        ),
        '',
        'These files can affect the entire production application.',
        '',
        'This protection exists because a production incident on 2026-09-23',
        'caused ZebraLink routes to serve raw TypeScript instead of the app.',
        '',
        'Before approving these changes you MUST:',
        '',
        '1. Run npm run build',
        '2. Confirm the build succeeds',
        '3. Inspect dist/index.html',
        '4. Confirm dist/index.html contains real HTML',
        '5. Confirm it does NOT contain React/TypeScript source code',
        '6. Test the affected route locally',
        '7. Confirm a rollback path exists',
        '',
        'Only after completing those checks may you run:',
        '',
        'node scripts/production-guard.mjs --allow-protected',
        '',
        'Do not bypass this warning casually.',
      ].join('\n')
    );
  }

  console.log(
    '\n⚠ PROTECTED INFRASTRUCTURE OVERRIDE ACTIVE'
  );

  changedProtectedFiles.forEach((file) => {
    console.log(`  - ${file}`);
  });

  console.log(
    '\nContinuing with enhanced validation...\n'
  );
} else {
  pass(
    'no protected infrastructure files have changed'
  );
}

/* --------------------------------------------------
   2. ROOT INDEX.HTML SAFETY
-------------------------------------------------- */

const indexPath = path.join(cwd, 'index.html');

if (!fs.existsSync(indexPath)) {
  fail('index.html is missing.');
}

const indexHtml =
  fs.readFileSync(indexPath, 'utf8');

for (
  const marker of
  config.requiredIndexMarkers || []
) {
  if (!indexHtml.includes(marker)) {
    fail(
      `index.html is missing required marker:\n${marker}`
    );
  }
}

pass(
  'index.html contains required SPA markers'
);

for (
  const marker of
  config.forbiddenIndexMarkers || []
) {
  if (indexHtml.includes(marker)) {
    fail(
      [
        `index.html contains forbidden source marker:`,
        `"${marker}"`,
        '',
        'This resembles the 2026-09-23 production incident.',
        '',
        'Do not deploy.',
      ].join('\n')
    );
  }
}

pass(
  'index.html does not contain TypeScript/React-hook source markers'
);

/* --------------------------------------------------
   3. APP ROUTE VALIDATION
-------------------------------------------------- */

const appPath = path.join(
  cwd,
  'src',
  'App.tsx'
);

if (!fs.existsSync(appPath)) {
  fail('src/App.tsx is missing.');
}

const appSource =
  fs.readFileSync(appPath, 'utf8');

for (
  const route of
  config.publicSeoRoutes || []
) {
  const doubleQuoteRoute =
    `path="${route}"`;

  const singleQuoteRoute =
    `path='${route}'`;

  if (
    !appSource.includes(doubleQuoteRoute) &&
    !appSource.includes(singleQuoteRoute)
  ) {
    fail(
      `Public SEO route is missing from src/App.tsx:\n${route}`
    );
  }
}

pass(
  'all configured public SEO routes exist in App.tsx'
);

/* --------------------------------------------------
   4. SITEMAP VALIDATION
-------------------------------------------------- */

const sitemapPath = path.join(
  cwd,
  'public',
  'sitemap.xml'
);

if (!fs.existsSync(sitemapPath)) {
  fail('public/sitemap.xml is missing.');
}

const sitemap =
  fs.readFileSync(sitemapPath, 'utf8');

for (
  const route of
  config.publicSeoRoutes || []
) {
  const url =
    `https://zebralinkcard.com${route}`;

  if (!sitemap.includes(url)) {
    fail(
      `Sitemap is missing public SEO URL:\n${url}`
    );
  }
}

pass(
  'sitemap contains all configured public SEO routes'
);

for (
  const prefix of
  config.privateRoutePrefixes || []
) {
  const privateUrl =
    `https://zebralinkcard.com${prefix}`;

  if (sitemap.includes(privateUrl)) {
    fail(
      `Private application route appears in sitemap:\n${prefix}`
    );
  }
}

pass(
  'private application routes are not present in sitemap'
);

/* --------------------------------------------------
   5. STAGED JUNK / DIAGNOSTIC FILE CHECK
-------------------------------------------------- */

const stagedFilesRaw =
  runGit(
    'git diff --cached --name-only'
  );

const stagedFiles =
  stagedFilesRaw
    .split(/\r?\n/)
    .filter(Boolean);

for (
  const pattern of
  config.forbiddenStagedFilePatterns || []
) {
  const match =
    stagedFiles.find(
      (file) =>
        file === pattern ||
        file.endsWith(`/${pattern}`) ||
        file.endsWith(`\\${pattern}`)
    );

  if (match) {
    fail(
      [
        `Forbidden diagnostic/junk file is staged:`,
        match,
        '',
        'Unstage it before deployment.',
      ].join('\n')
    );
  }
}

pass(
  'known diagnostic/junk files are not staged'
);

/* --------------------------------------------------
   6. DIST BUILD VALIDATION
-------------------------------------------------- */

const distIndexPath = path.join(
  cwd,
  'dist',
  'index.html'
);

if (!fs.existsSync(distIndexPath)) {
  fail(
    [
      'dist/index.html does not exist.',
      '',
      'Run:',
      '',
      'npm run build',
      '',
      'before production deployment.',
    ].join('\n')
  );
}

const distHtml =
  fs.readFileSync(
    distIndexPath,
    'utf8'
  );

const normalizedDist =
  distHtml.toLowerCase();

if (
  !normalizedDist.includes(
    '<!doctype html'
  )
) {
  fail(
    'dist/index.html is not valid-looking HTML.'
  );
}

if (
  !normalizedDist.includes('<html')
) {
  fail(
    'dist/index.html is missing an <html> element.'
  );
}

if (
  !normalizedDist.includes('<head')
) {
  fail(
    'dist/index.html is missing a <head> element.'
  );
}

if (
  !normalizedDist.includes('<body')
) {
  fail(
    'dist/index.html is missing a <body> element.'
  );
}

if (
  !distHtml.includes('id="root"')
) {
  fail(
    'dist/index.html is missing the React root element.'
  );
}

for (
  const marker of
  config.forbiddenIndexMarkers || []
) {
  if (distHtml.includes(marker)) {
    fail(
      [
        'dist/index.html contains forbidden application source code:',
        `"${marker}"`,
        '',
        'This could cause production to serve source code instead of the application.',
      ].join('\n')
    );
  }
}

pass(
  'dist/index.html looks like built HTML, not source code'
);

/* --------------------------------------------------
   7. BASIC BUILD-ASSET CHECK
-------------------------------------------------- */

const assetReferencePattern =
  /\/assets\/[^"' ]+\.(js|css)/i;

if (
  !assetReferencePattern.test(distHtml)
) {
  fail(
    [
      'dist/index.html does not appear to reference built JS/CSS assets.',
      '',
      'The production bundle may be incomplete.',
    ].join('\n')
  );
}

pass(
  'dist/index.html references built application assets'
);

/* --------------------------------------------------
   8. SENSITIVE FILE SAFETY
-------------------------------------------------- */

const sensitivePublicPatterns = [
  'SUPABASE_SERVICE_ROLE',
  'service_role',
];

const filesToInspect = [
  indexPath,
  appPath,
];

for (const file of filesToInspect) {
  const content =
    fs.readFileSync(file, 'utf8');

  for (
    const pattern of
    sensitivePublicPatterns
  ) {
    if (content.includes(pattern)) {
      fail(
        [
          `Possible sensitive server credential reference detected in:`,
          path.relative(cwd, file),
          '',
          `Pattern: ${pattern}`,
          '',
          'Service-role credentials must never be exposed in browser code.',
        ].join('\n')
      );
    }
  }
}

pass(
  'no obvious service-role credential markers detected in public entry files'
);

/* --------------------------------------------------
   9. FINAL REPORT
-------------------------------------------------- */

const modifiedFiles = unique([
  ...runGit(
    'git diff --name-only'
  ).split(/\r?\n/),

  ...runGit(
    'git diff --cached --name-only'
  ).split(/\r?\n/),
]);

if (modifiedFiles.length > 0) {
  info(
    `${modifiedFiles.length} tracked file(s) currently changed/staged`
  );
}

if (
  changedProtectedFiles.length > 0
) {
  console.log(
    '\n⚠ Protected infrastructure changes were explicitly acknowledged.'
  );
}

console.log(
  '\n✅ ZebraLink Production Guard passed\n'
);