# ZebraLink — Digital Business Card Platform

A digital business card app built for Africa. Users create a profile, share via QR code or NFC, and capture leads from people who scan their card.

## Architecture

**Pure frontend app** — Vite + React + TypeScript. No custom backend server. All backend services are handled by Supabase.

- **Frontend**: Vite 5, React 18, TypeScript, Tailwind CSS, shadcn/ui
- **Backend/Auth**: Supabase (auth, PostgreSQL database with RLS, storage for photos, edge functions)
- **Routing**: React Router v6
- **State**: TanStack Query + React Context (AuthContext)

## Key Features

- User signup/login (Supabase Auth)
- Profile editor with privacy toggles per field (Dashboard)
- QR code card view with share/copy (MyCard)
- Public profile page with lead capture form (PublicProfile)
- NFC card reservation form (ReserveCardForm)
- Profile photo upload to Supabase Storage

## Running the App

```bash
npm run dev   # starts Vite dev server on port 5000
npm run build # builds to dist/
```

## Environment Variables

Stored in `.env`:
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase anon key
- `VITE_SUPABASE_PROJECT_ID` — Supabase project ID

## Supabase Setup

- Database migrations in `supabase/migrations/`
- Edge function for lead submission in `supabase/functions/submit-lead/`
- Tables: `profiles`, `phone_numbers`, `leads`, `nfc_reservations`
- Storage bucket: `profile-photos` (public)

## Replit Notes

- Vite is configured with `host: "0.0.0.0"`, `port: 5000`, `allowedHosts: true` for Replit proxy compatibility
- Profile share URLs use `window.location.origin` dynamically (not hardcoded)
- Deployment: static site (`dist/` output from `npm run build`)
