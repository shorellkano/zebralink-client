# ZebraLink Production Brain

This document records production lessons, deployment rules, architectural decisions, and permanent safety constraints for ZebraLink.

## Incident 2026-09-23 — Canonical SPA Fix Broke Production

A canonical-tag change involving `index.html` and `src/hooks/use-page-meta.ts` caused live route requests to render raw TypeScript source instead of the ZebraLink React application.

Permanent rules:
- Treat `index.html`, `src/main.tsx`, `vite.config.ts`, Cloudflare routing, and SEO bootstrap behavior as protected infrastructure.
- Never deploy protected-infrastructure changes without `npm run build`, production guard checks, and inspection of `dist/index.html`.
- Do not solve crawler canonical problems only through client-side metadata mutation when crawlers may inspect static HTML first.
- Route-specific canonical metadata should be generated safely at build/server-rendering level.
- Always preserve a known-good rollback path.
- Never use `git add .` while diagnostic/junk files exist.

## Card Capacity Rules
- Free account: up to 3 digital cards.
- NFC Plan account: up to 10 digital cards.
- NFC entitlement is account-level.
- Multiple physical NFC cards do not multiply the digital-card allowance.
- Never advertise unlimited digital cards.

## Security Rules
- Never expose Supabase service-role secrets in browser/public code.
- Never place service-role keys in Vite public environment variables.
- NFC entitlement changes remain admin/server controlled.
- Do not bypass RLS or entitlement triggers from client-side code.

## Public SEO Routes
- `/digital-business-card-nigeria`
- `/nfc-business-card-nigeria`
- `/business-card-lead-capture`
- `/paper-business-card-alternative`
- `/guides/what-is-a-digital-business-card`
- `/guides/nfc-business-card-vs-qr-code`

## Deployment Workflow
1. Make change.
2. Test locally.
3. Run `npm run build`.
4. Run `npm run lint`.
5. Run `git diff --check`.
6. Run `npm run production:guard`.
7. Inspect generated `dist/index.html` for protected-infrastructure changes.
8. Stage only intended files.
9. Review `git diff --cached --stat`.
10. Commit.
11. Push.
12. Verify live site.
13. Only then request indexing or crawler updates.

## Protected Infrastructure
- `index.html`
- `src/main.tsx`
- `src/hooks/use-page-meta.ts`
- `vite.config.ts`
- Cloudflare deployment/routing configuration
- Supabase migrations
- Supabase Edge Functions
- environment variable configuration

## Repository Hygiene
Known diagnostic/junk files should never be staged, including:
- `build-error.txt`
- `dashboard-diff.txt`
- `lint-errors.txt`
- `lint-final.txt`
- `remaining-errors.txt`
- `security-audit.txt`
- `security-deep-dive.txt`
- malformed accidental filenames from PowerShell mistakes

Use targeted `git add <files...>` commands only.
