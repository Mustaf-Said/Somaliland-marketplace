# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint check
```

No test suite is configured.

## Architecture

**Sahal Marketplace** — a Next.js 15 (App Router) bilingual (English/Somali) classified ads platform for buying/selling/renting cars, houses, land, jobs, and general listings.

### Stack

- **Next.js 15** App Router with TypeScript (strict mode off — `tsconfig.json` has `strict: false, noImplicitAny: false`)
- **Supabase** for PostgreSQL, Auth, Storage, and Realtime
- **shadcn/ui** (Radix UI) + Tailwind CSS with dark mode via `class` strategy
- **TanStack React Query 5** for server state, **React Hook Form + Zod** for forms
- **MailerSend** for transactional emails (contact seller, job applications)
- **Framer Motion** for animations

### Route Structure

All user-facing pages live under `app/(site)/` using a shared layout (`app/(site)/layout.tsx`). Key routes:

- `/` — home (redirected from `/home`)
- `/marketplace-{cars,houses,land,other}` — listing browsing pages
- `/listing-detail` — single listing view
- `/post-ad` — create/edit listing (`components/dashboard/CreateAdForm.tsx`)
- `/dashboard` — user's own listings management
- `/admin-panel` — admin listing approval workflow
- `/jobs/find-job`, `/jobs/find-employee` — jobs section
- `/auth` — login/register

API routes live at `app/api/`: `contact-seller`, `contact-admin`, `contact-candidate`, `job-application`, `upload-image`, `weather`.

### Supabase Clients

There are **three distinct Supabase client setups** — use the right one per context:

| File | When to use |
|------|-------------|
| `api/supabaseClient.ts` | Client components (browser) |
| `utils/supabase/server.ts` | Server components / Route Handlers (cookie-based session) |
| `lib/supabaseServer.ts` | Server-side privileged ops (service role key — never expose to client) |

### Global Contexts (`lib/`)

- **`LanguageContext.tsx`** — i18n provider, persists lang to `localStorage`. All UI strings come from `locales/en.ts` and `locales/so.ts`. Use `useLanguage()` to access `t()` (translate) and current language.
- **`AuthContext.tsx`** — wraps Supabase auth, exposes current user and profile.
- **`PresenceContext.tsx`** — tracks real-time online/offline status via a single Supabase Realtime channel.

### Data Flow

- **Listings** go through an approval workflow: `status: pending` → admin approves/rejects in `/admin-panel` → `status: approved` makes them publicly visible.
- **User roles** (`guest`, `member`, `admin`) are stored in the `profiles` table and control access to admin features.
- **Favorites** use a dedicated `favorites` table; the `lib/useFavorites.ts` hook manages client state.

### Middleware (`middleware.ts`)

Handles two concerns:
1. **`SITE_LOCK`** env var — when `true`, blocks all requests except those in the public allowlist (used for dev/staging lockdown).
2. **Session refresh** — calls `utils/supabase/middleware.ts` to keep Supabase auth cookies current.

### Image Upload

`app/api/upload-image/route.ts` uploads to Supabase Storage with a bucket fallback strategy (creates the bucket if it doesn't exist). Returns the public URL and bucket name.

### Adding Translations

When adding any user-visible string, add entries to **both** `locales/en.ts` and `locales/so.ts`, then reference via `t('key')` from `useLanguage()`.

## Environment Variables

Required in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
MAILERSEND_API_KEY=
MAILERSEND_FROM_EMAIL=
MAILERSEND_FROM_NAME=
NEXT_PUBLIC_SITE_URL=
SITE_LOCK=false
```

`SUPABASE_SERVICE_ROLE_KEY` must stay server-side only — never reference it in client components.
