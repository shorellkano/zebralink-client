import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const cwd = process.cwd();
const configPath = path.join(cwd, 'config', 'production-guardrails.json');

function fail(message) {
  console.error(`\n❌ DEPLOYMENT BLOCKED\n${message}\n`);
  process.exit(1);
}

function pass(message) {
  console.log(`✓ ${message}`);
}

if (!fs.existsSync(configPath)) fail('Missing config/production-guardrails.json');

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const indexPath = path.join(cwd, 'index.html');
if (!fs.existsSync(indexPath)) fail('index.html is missing.');

const indexHtml = fs.readFileSync(indexPath, 'utf8');

for (const marker of config.requiredIndexMarkers) {
  if (!indexHtml.includes(marker)) fail(`index.html is missing required marker: ${marker}`);
}
pass('index.html contains required SPA markers');

for (const marker of config.forbiddenIndexMarkers) {
  if (indexHtml.includes(marker)) {
    fail(`index.html contains forbidden code marker "${marker}". This resembles the 2026-09-23 production incident.`);
  }
}
pass('index.html does not contain TypeScript/React-hook source markers');

const appPath = path.join(cwd, 'src', 'App.tsx');
if (!fs.existsSync(appPath)) fail('src/App.tsx is missing.');

const appSource = fs.readFileSync(appPath, 'utf8');
for (const route of config.publicSeoRoutes) {
  if (!appSource.includes(`path="${route}"`) && !appSource.includes(`path='${route}'`)) {
    fail(`Public SEO route is missing from src/App.tsx: ${route}`);
  }
}
pass('all configured public SEO routes exist in App.tsx');

const sitemapPath = path.join(cwd, 'public', 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) fail('public/sitemap.xml is missing.');

const sitemap = fs.readFileSync(sitemapPath, 'utf8');
for (const route of config.publicSeoRoutes) {
  const url = `https://zebralinkcard.com${route}`;
  if (!sitemap.includes(url)) fail(`Sitemap is missing public SEO URL: ${url}`);
}
pass('sitemap contains all configured public SEO routes');

for (const prefix of config.privateRoutePrefixes) {
  if (sitemap.includes(`https://zebralinkcard.com${prefix}`)) {
    fail(`Private route prefix appears in sitemap: ${prefix}`);
  }
}
pass('private application routes are not present in sitemap');

let stagedFiles = '';
try {
  stagedFiles = execSync('git diff --cached --name-only', {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
} catch {
  stagedFiles = '';
}

for (const pattern of config.forbiddenStagedFilePatterns) {
  if (stagedFiles.split(/\r?\n/).some((file) => file.endsWith(pattern))) {
    fail(`Forbidden diagnostic file is staged: ${pattern}`);
  }
}
pass('known diagnostic/junk files are not staged');

const distIndex = path.join(cwd, 'dist', 'index.html');
if (fs.existsSync(distIndex)) {
  const distHtml = fs.readFileSync(distIndex, 'utf8');
  if (!distHtml.toLowerCase().includes('<!doctype html')) {
    fail('dist/index.html is not valid-looking HTML.');
  }
  for (const marker of config.forbiddenIndexMarkers) {
    if (distHtml.includes(marker)) fail(`dist/index.html contains forbidden source marker: ${marker}`);
  }
  pass('dist/index.html looks like built HTML, not source code');
} else {
  console.log('ℹ dist/index.html not found. Run npm run build before production deployment.');
}

console.log('\n✅ ZebraLink Production Guard passed\n');
