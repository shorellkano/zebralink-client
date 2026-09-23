ZEBRALINK PRODUCTION BRAIN

Copy these files into the ZebraLink repository preserving the folder paths:

docs/PRODUCTION_BRAIN.md
config/production-guardrails.json
scripts/production-guard.mjs

Then add this script inside package.json under "scripts":

"production:guard": "node scripts/production-guard.mjs"

Recommended workflow:

npm run build
npm run lint
git diff --check
npm run production:guard
git diff --cached --stat

If the guard blocks a deployment, investigate the reason instead of bypassing it.
