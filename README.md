# Sahal Marketplace

**Sahal** (`sahal.one`) is a bilingual (Somali / English) classified-ads platform built for Somaliland. Users can buy, sell, or rent cars, houses, land, and general items, and post or apply for jobs. The platform includes a user dashboard, an admin moderation panel, real-time online-presence indicators, a weather widget, and PWA (installable app) support.

---

## Table of Contents

1. [App Stack](#app-stack)
2. [Environment Variables](#environment-variables)
3. [Commands](#commands)
4. [Project File Structure](#project-file-structure)
5. [Route Structure](#route-structure)
6. [API Routes](#api-routes)
7. [Database Schema](#database-schema)
8. [Core Logic & Features](#core-logic--features)
9. [Global Contexts (lib/)](#global-contexts-lib)
10. [Supabase Client Strategy](#supabase-client-strategy)
11. [Internationalization](#internationalization)
12. [Authentication & User Roles](#authentication--user-roles)
13. [Admin Dashboard](#admin-dashboard)
14. [User Dashboard](#user-dashboard)
15. [Listing Approval Workflow](#listing-approval-workflow)
16. [Messaging System](#messaging-system)
17. [Jobs Module](#jobs-module)
18. [Weather Module](#weather-module)
19. [Favorites System](#favorites-system)
20. [Real-time Presence](#real-time-presence)
21. [Image Upload](#image-upload)
22. [Email Notifications (MailerSend)](#email-notifications-mailersend)
23. [PWA Support](#pwa-support)
24. [Middleware](#middleware)
25. [SEO](#seo)

---

## App Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (`strict: false`) |
| Styling | Tailwind CSS v3 + `tailwindcss-animate` |
| UI Components | shadcn/ui (Radix UI primitives) |
| Icons | Lucide React |
| Animations | Framer Motion |
| Database / Auth / Storage / Realtime | Supabase (PostgreSQL + Supabase Auth + Supabase Storage + Supabase Realtime) |
| Server-state / Caching | TanStack React Query v5 |
| Forms | React Hook Form + Zod |
| Email | MailerSend (transactional email API) |
| Weather API | Open-Meteo (free, no API key required) |
| Charts | Recharts |
| Rich Text | React Quill |
| PDF Generation | jsPDF + html2canvas |
| Drag & Drop | @hello-pangea/dnd |
| Date Utilities | date-fns, moment.js |
| Notifications / Toasts | Sonner, react-hot-toast |
| PWA | next-pwa |
| Maps | React Leaflet |
| 3D | Three.js |
| Payments (wired, not yet active) | Stripe |

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=       # server-side only — NEVER expose to browser
MAILERSEND_API_KEY=
MAILERSEND_FROM_EMAIL=
MAILERSEND_FROM_NAME=
NEXT_PUBLIC_SITE_URL=
SITE_LOCK=false                  # set to "true" to restrict public access (staging/dev)
SUPABASE_STORAGE_BUCKET=         # optional, defaults to "announcements"
```

---

## Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint check
```

No test suite is configured.

---

## Project File Structure

```
newsProjekt/
│
├── app/                                  # Next.js App Router root
│   ├── layout.tsx                        # Root HTML layout, global metadata, SEO, Schema.org JSON-LD
│   ├── globals.css                       # Global CSS (Tailwind directives, CSS variables)
│   ├── providers.tsx                     # Client providers: AuthProvider, QueryClientProvider, Toaster
│   ├── not-found.tsx                     # Custom 404 page
│   ├── robots.ts                         # robots.txt generation
│   ├── sitemap.ts                        # Dynamic XML sitemap
│   │
│   ├── (site)/                           # Route group — all user-facing pages share Navbar + Footer
│   │   ├── layout.tsx                    # Site layout: sticky Navbar, Footer, dark mode, language toggle
│   │   ├── page.tsx                      # Root redirect → /home
│   │   ├── home/page.tsx                 # Home page (server component — SSR listings + weather)
│   │   ├── auth/page.tsx                 # Login / Sign-up page (email + password)
│   │   ├── dashboard/page.tsx            # User dashboard (my ads, inbox, favorites)
│   │   ├── admin-panel/page.tsx          # Admin panel (approve ads, comments, users)
│   │   ├── post-ad/page.tsx              # Post a new ad (redirects to dashboard form)
│   │   ├── post-ad/success/page.tsx      # Success confirmation after submitting ad
│   │   ├── listing-detail/page.tsx       # Single listing view + contact seller dialog
│   │   ├── marketplace-cars/page.tsx     # Cars browse with filters
│   │   ├── marketplace-houses/page.tsx   # Houses browse with filters
│   │   ├── marketplace-land/page.tsx     # Land browse with filters
│   │   ├── marketplace-other/page.tsx    # General items browse with filters
│   │   ├── jobs/
│   │   │   ├── find-job/page.tsx         # Browse employer job ads
│   │   │   ├── find-job/create/page.tsx  # Employer: post a job ad
│   │   │   ├── find-employee/page.tsx    # Browse job-seeker profiles
│   │   │   ├── find-employee/create/page.tsx  # Job seeker: post profile ad
│   │   │   ├── job/[id]/page.tsx         # Single job ad detail + apply
│   │   │   └── job-seeker/[id]/page.tsx  # Single job-seeker profile + contact
│   │   ├── weather/page.tsx              # Full weather forecast page (city search + calendar)
│   │   ├── about/page.tsx                # About Sahal (Framer Motion animated)
│   │   ├── terms/page.tsx                # Terms of service
│   │   └── privacy/page.tsx              # Privacy policy
│   │
│   ├── api/                              # Next.js Route Handlers (server-side)
│   │   ├── upload-image/route.ts         # Image upload → Supabase Storage
│   │   ├── contact-seller/route.ts       # Save buyer message in contact_seller_messages
│   │   ├── contact-admin/route.ts        # Send email to admin via MailerSend
│   │   ├── contact-candidate/route.ts    # Employer emails job seeker via MailerSend
│   │   ├── job-application/route.ts      # Apply for job (email + CV attachment via MailerSend)
│   │   ├── notify-admin-new-ad/route.ts  # Email admin when a new ad is submitted
│   │   ├── auth/create-profile/route.ts  # Create profiles row after sign-up
│   │   └── weather/
│   │       ├── route.ts                  # Current weather (Open-Meteo)
│   │       └── forecast/route.ts         # Multi-day forecast (Open-Meteo)
│   │
│   └── login/page.tsx                    # Standalone login redirect page
│
├── components/
│   ├── home/
│   │   ├── HomeSections.tsx              # Category listing sections on homepage
│   │   ├── HomeSearchSection.tsx         # Hero search bar
│   │   ├── HeroSlider.tsx                # Hero image slider
│   │   └── WeatherWidget.tsx             # Sidebar weather card (Hargeisa default)
│   ├── marketplace/
│   │   ├── ListingCard.tsx               # Individual listing card
│   │   ├── FavoritableListingCard.tsx    # Listing card with heart/favorite toggle
│   │   └── MarketplaceFilters.tsx        # Filter panel (search, type, city, brand, condition)
│   ├── dashboard/
│   │   └── CreateAdForm.tsx              # Multi-field form: create & edit ads for all categories
│   ├── jobs/
│   │   ├── JobCard.tsx                   # Employer job ad card
│   │   ├── JobSeekerCard.tsx             # Job-seeker profile card
│   │   ├── JobApplicationDialog.tsx      # Apply-for-job modal (form + CV upload)
│   │   └── ContactCandidateDialog.tsx    # Employer-contacts-seeker modal
│   ├── ui/                               # shadcn/ui component library (40+ components)
│   ├── AppDownloadBanner.tsx             # PWA install prompt (shown in footer)
│   ├── ContactAdminDialog.tsx            # Modal: contact admin via email
│   └── UserNotRegisteredError.tsx        # Error shown when profile row is missing
│
├── lib/
│   ├── LanguageContext.tsx               # i18n provider — exposes t() and lang/setLang
│   ├── AuthContext.tsx                   # Root auth wrapper (lightweight, used by Providers)
│   ├── PresenceContext.tsx               # Real-time online/offline presence (Supabase Realtime)
│   ├── useFavorites.ts                   # React Query hook: favorites with optimistic updates
│   ├── supabaseServer.ts                 # Supabase service-role client (server only)
│   ├── query-client.ts                   # Shared TanStack Query client instance
│   ├── database.types.ts                 # Auto-generated Supabase TypeScript types
│   ├── NavigationTracker.tsx             # Client component: tracks route changes
│   ├── PageNotFound.tsx                  # Reusable 404 UI
│   ├── translate.ts                      # Translation utility
│   └── utils.tsx                         # Shared helpers: cn(), createPageUrl()
│
├── locales/
│   ├── en.ts                             # English translation strings
│   └── so.ts                             # Somali translation strings (defines Translations type)
│
├── api/
│   └── supabaseClient.ts                 # Browser Supabase client (anon key, singleton)
│
├── utils/
│   └── supabase/
│       ├── client.ts                     # Browser client (@supabase/ssr)
│       ├── server.ts                     # Server component client (cookie-based session)
│       └── middleware.ts                 # Session refresh for middleware
│
├── hooks/
│   └── use-mobile.tsx                    # Hook: detect mobile viewport breakpoint
│
├── entities/                             # Legacy entity definitions (CarListing, Favorite, etc.)
│
├── public/                               # Static assets served at /
│   ├── logo.png                          # App logo (used in Navbar and emails)
│   ├── sahal.png                         # OG/social-share image (1200×630)
│   ├── manifest.json                     # PWA web app manifest
│   └── favicon.ico
│
├── middleware.ts                         # Next.js Edge middleware: site-lock + session refresh
├── tailwind.config.js
├── postcss.config.js
├── components.json                       # shadcn/ui CLI config
├── tsconfig.json                         # TypeScript (strict: false, noImplicitAny: false)
└── package.json
```

---

## Route Structure

All user-facing pages live under `app/(site)/` using a shared layout.

| URL | Page | Auth Required |
|---|---|---|
| `/` | Redirect → `/home` | No |
| `/home` | Homepage — featured listings + weather | No |
| `/auth` | Login / Sign-up | No (redirects away if already logged in) |
| `/dashboard` | User dashboard (my ads, inbox, favorites) | Yes |
| `/admin-panel` | Admin panel | Yes + `role = admin` |
| `/post-ad` | Post a new listing | Yes |
| `/post-ad/success` | Post success confirmation | No |
| `/listing-detail?id=X` | Single listing view | No |
| `/marketplace-cars` | Cars listings with filters | No |
| `/marketplace-houses` | Houses listings with filters | No |
| `/marketplace-land` | Land listings with filters | No |
| `/marketplace-other` | General items with filters | No |
| `/jobs/find-job` | Employer job ads list | No |
| `/jobs/find-employee` | Job seekers list | No |
| `/jobs/find-job/create` | Post a job ad | Yes |
| `/jobs/find-employee/create` | Post job-seeker profile | Yes |
| `/jobs/job/[id]` | Job ad detail + apply | No (apply requires login) |
| `/jobs/job-seeker/[id]` | Job seeker profile + contact | No |
| `/weather` | Full weather forecast + city search | No |
| `/about` | About Sahal | No |
| `/terms` | Terms of service | No |
| `/privacy` | Privacy policy | No |

---

## API Routes

All route handlers live under `app/api/`:

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/upload-image` | POST | Upload listing image to Supabase Storage (requires Bearer token) |
| `/api/contact-seller` | POST | Save buyer-to-seller message in `contact_seller_messages` table |
| `/api/contact-admin` | POST | Send contact email to admin via MailerSend |
| `/api/contact-candidate` | POST | Employer contacts job seeker via MailerSend |
| `/api/job-application` | POST | Submit job application with CV attachment via MailerSend |
| `/api/notify-admin-new-ad` | POST | Email admin when a new listing is submitted for approval |
| `/api/auth/create-profile` | POST | Create a row in `profiles` after Supabase sign-up |
| `/api/weather` | GET | Current weather for coordinates (default: Hargeisa 9.56°N, 44.06°E) |
| `/api/weather/forecast` | GET | Multi-day weather forecast |

---

## Database Schema

The app uses Supabase PostgreSQL. All types are defined in `lib/database.types.ts`.

### `announcements` — Core listing table

| Column | Type | Notes |
|---|---|---|
| `id` | number | Primary key |
| `title` | string | Listing title |
| `category` | string | `car`, `house`, `land`, `other` |
| `listing_type` | string | `sell`, `rent`, `wanted` |
| `status` | string | `pending` → `approved` or `rejected` |
| `details` | JSON | All category-specific data: images array, price, city, specs, contact info |
| `city` | string | Location (also stored inside `details`) |
| `price` | number | Price (also stored inside `details`) |
| `user_id` | string | FK → `profiles.id` |
| `content` | string | Optional description text |
| `created_at` | timestamp | |

### `profiles` — User profiles

| Column | Type | Notes |
|---|---|---|
| `id` | string | Matches Supabase Auth user UUID |
| `full_name` | string | Display name |
| `email` | string | |
| `role` | string | `guest`, `member`, `admin` |
| `city` | string | |
| `created_at` | timestamp | |

### `job_ads` — Employer job postings

| Column | Notes |
|---|---|
| `company_name`, `contact_person`, `email`, `phone` | Employer contact details |
| `job_position`, `required_skills`, `required_experience` | Job requirements |
| `work_location`, `salary`, `job_description` | Job details |
| `logo_url` | Optional company logo |
| `status` | `pending`, `approved` |
| `user_id` | FK → `profiles.id` |

### `job_seeker_ads` — Job seeker profiles

| Column | Notes |
|---|---|
| `full_name`, `email`, `job_title`, `skills` | Seeker information |
| `years_of_experience`, `preferred_location`, `additional_info` | Experience details |
| `photo_url` | Optional profile photo |
| `status` | `pending`, `approved` |
| `user_id` | FK → `profiles.id` |

### `favorites` — User saved listings

Columns: `id`, `user_id`, `listing_id`, `listing_type`, `created_at`

### `contact_seller_messages` — In-app buyer-to-seller messages

Columns: `id`, `listing_id`, `sender_email`, `sender_identity`, `recipient_email`, `message_preview` (max 2000 chars), `created_at`

### `articles` — News/blog articles

Columns: `id`, `title`, `title_so`, `content`, `content_so`, `category`, `author_id`, `image_url`, `video_url`, `source`, `published_at`

### `comments` — Article comments (moderated)

Columns: `id`, `article_id`, `user_id`, `content`, `status` (`pending`/`approved`/`rejected`), `created_at`

### `car_listings` — Supplementary car data

Columns: `id`, `announcement_id` (FK → `announcements`), `car_name`, `city`, `mileage_km`, `model_year`, `power_kw`, `price`

### `business_data` — Currency / financial data widget

Columns: `id`, `name`, `symbol`, `value`, `category`, `updated_at`

### `news_update_logs` — Automated news-fetch job logs

Tracks `job_name`, `status`, `inserted_count`, `world_fetched`, `sport_fetched`, `error_message`, `ran_at`

---

## Core Logic & Features

### Listing Data Model
All listing-specific fields are stored inside a single `details` JSON column on the `announcements` table. This includes the images array (public URLs), price, city, contact name/phone/email, and category-specific specs (brand, year, mileage for cars; rooms, area, floor for houses; land type and area for land). Pages unpack this JSON at read time.

### Homepage (Server Component)
`app/(site)/home/page.tsx` is a Next.js Server Component. It uses the Supabase service-role client to SSR-fetch up to 6 approved listings per category (car, house, land, other) in parallel, then renders them via the `HomeSections` client component. This means the homepage is indexable and fast with zero client-side data fetching.

---

## Global Contexts (lib/)

### `LanguageContext.tsx`
- Provides `lang` (`"so"` | `"en"`), `setLang()`, and `t` (the full translation object)
- Persists chosen language to `localStorage`
- Default language is Somali (`"so"`)
- Accessed via `useLanguage()` hook in any client component

### `AuthContext.tsx`
- Lightweight root wrapper used by `app/providers.tsx`
- The actual per-session auth state (user object + profile) is managed locally inside `app/(site)/layout.tsx` using `supabase.auth.onAuthStateChange`
- If a user is authenticated but has no profile row, they are signed out and shown an error banner

### `PresenceContext.tsx`
- Subscribes to a single Supabase Realtime channel `"online-users"` per browser session
- Tracks which user IDs are currently active
- Exposes `isUserOnline(userId: string)` and `presenceStatus`
- Used on listing detail pages to show a green (online) or grey (offline) dot next to the seller
- On page unload, calls `channel.untrack()` to clean up presence state

### `useFavorites.ts` hook
- Fetches user favorites from the `favorites` Supabase table via React Query
- Exposes `isFavorite(id)`, `toggleFavorite(id, listingType)`, `favoriteIds`, `favoritesCount`
- Uses **optimistic updates**: the UI reflects the toggle instantly; if the server call fails, the previous state is restored and an error toast is shown

---

## Supabase Client Strategy

Three distinct Supabase client setups are used depending on context:

| File | When to use |
|---|---|
| `api/supabaseClient.ts` | Client components (browser, anon key) |
| `utils/supabase/server.ts` | Server components and Route Handlers (cookie-based session) |
| `lib/supabaseServer.ts` | Privileged server-side operations (service role key — never reference in client code) |

---

## Internationalization

- Two locale files: `locales/en.ts` (English) and `locales/so.ts` (Somali)
- `so.ts` defines the `Translations` TypeScript type (the single source of truth for all keys)
- `en.ts` implements the same type in English
- All user-visible strings are accessed via `t.keyName` from `useLanguage()`
- The language toggle is in the Navbar (desktop top-bar) and mobile menu
- Language preference is persisted in `localStorage` across sessions

---

## Authentication & User Roles

- Auth is provided by **Supabase Auth** using email + password
- On successful sign-up, a `profiles` row is created via `app/api/auth/create-profile/route.ts` (or a database trigger `create_profile_trigger.sql`)
- If an authenticated user has no profile row, the site layout automatically signs them out and shows an error banner
- Three roles defined in `profiles.role`:

| Role | Permissions |
|---|---|
| `guest` | Browse all public listings, view weather |
| `member` | Post ads, edit/delete own ads, contact sellers, save favorites, use inbox |
| `admin` | All member permissions + access to `/admin-panel` (approve/reject ads and comments, manage users) |

---

## Admin Dashboard

Route: `/admin-panel`

Access is verified via React Query — if the user is not logged in or their `profiles.role !== "admin"`, an "Access Denied" screen is displayed.

### Stats Cards
- Pending ads count
- Total ads count
- Total registered users count

### Tabs

**Approve Ads**
- Lists all `announcements` with `status = pending`
- Shows listing thumbnail, title, category badge, city, price, and submitter name
- Actions: **Approve** (sets `status = approved`), **Reject** (sets `status = rejected`), **Delete** (hard delete)
- All changes invalidate the React Query cache for instant UI update

**Approve Comments**
- Lists pending `comments` on news articles (category = `local`)
- Shows article title, author name, comment preview, relative time
- Actions: **Approve**, **Reject**, **Delete**

**Users**
- Shows the 20 most recently registered users
- Displays name, role, and join date (relative time)

---

## User Dashboard

Route: `/dashboard`

Requires authentication. Contains three tabs:

| Tab | Description |
|---|---|
| **My Ads** | All listings posted by the logged-in user. Status badge (pending/approved/rejected). Can edit (opens CreateAdForm pre-filled), delete, or view the detail page |
| **Inbox** | Messages received from buyers stored in `contact_seller_messages`. Shows sender email, message preview, listing title, and timestamp |
| **Favorites** | Listings saved with the heart icon, fetched via `useFavoriteListings()` hook |

### CreateAdForm (`components/dashboard/CreateAdForm.tsx`)
A single adaptive form used for both creating and editing listings. Fields change based on the selected category:

- **Car**: brand, model, year, mileage (km), fuel type, transmission, condition, price, currency, city, images (upload), description, contact name/phone/email
- **House**: property type, rooms, bathrooms, area (m²), floor, listing type (sell/rent), price, city, images, description, contact info
- **Land**: land type, area (m²), location details, price, city, images, contact info
- **Other**: item name, condition, price, city, images, description, contact info

On submit:
1. Images are uploaded to Supabase Storage via `/api/upload-image`
2. Listing is saved to `announcements` with `status = pending`
3. Admin is notified via `/api/notify-admin-new-ad`
4. User is redirected to `/post-ad/success`

---

## Listing Approval Workflow

```
User submits ad via CreateAdForm
           |
           v
    status = "pending"
    (not publicly visible)
           |
           v
Admin receives email notification
(notify-admin-new-ad API → MailerSend)
           |
           v
Admin reviews in /admin-panel
           |
     ______|______
    |             |
 Approve       Reject
    |             |
    v             v
status =       status =
"approved"    "rejected"
    |
    v
Listing is publicly visible
in marketplace + homepage
```

---

## Messaging System

Contact flow on the listing detail page (`/listing-detail?id=X`):

1. Both buyer (viewer) and seller must have Supabase accounts (i.e., a `user_id` on the listing)
2. Buyer opens the "Chat with Seller" dialog and writes a message
3. The frontend calls `POST /api/contact-seller` with: `listingId`, `message`, `senderEmail`, `senderUserId`, `recipientEmail`
4. The API validates both parties, checks the listing is approved, prevents self-messaging
5. Message is saved to `contact_seller_messages` (preview truncated to 2000 characters)
6. The seller reads messages in their Dashboard **Inbox** tab

**Fallback logic:**
- If the seller has no account (`user_id` is null), the buyer is shown a `mailto:` link using the listing's `contact_email`
- If the buyer is not logged in, they are prompted to create an account

---

## Jobs Module

### Find a Job (`/jobs/find-job`)
- Displays all `job_ads` with `status = approved`
- Client-side text search across `job_position`, `company_name`, and `work_location`
- Links to the individual job detail page

### Post a Job (`/jobs/find-job/create`)
- Employer fills in: company name, contact person, email, phone, job position, required skills, experience, work location, salary, job description, logo
- Saved to `job_ads` with `status = pending` (requires admin approval)

### Job Application (`/jobs/job/[id]`)
- `JobApplicationDialog` collects: full name, email, phone, cover letter, CV file (PDF/DOC/DOCX, max 5 MB)
- Submitted via `POST /api/job-application`
- Route sends an HTML-formatted email with the CV as a base64-encoded attachment to the employer's email address via MailerSend

### Find an Employee (`/jobs/find-employee`)
- Displays approved `job_seeker_ads`
- Employers can contact a job seeker via `ContactCandidateDialog` which calls `POST /api/contact-candidate`

### Post a Seeker Profile (`/jobs/find-employee/create`)
- Job seeker fills in: full name, email, job title, skills, years of experience, preferred location, additional info, photo
- Saved to `job_seeker_ads` with `status = pending`

---

## Weather Module

### Sidebar Widget (`components/home/WeatherWidget.tsx`)
- Shown in the right sidebar on the homepage
- Calls `/api/weather` on mount with defaults (Hargeisa, lat 9.56°, lon 44.06°)
- Displays: city name, temperature (°C), feels-like, humidity (%), wind speed (km/h), and condition text with a matching icon

### Full Forecast Page (`/weather`)
- City search using the Open-Meteo Geocoding API
- Displays current conditions card + multi-day forecast rendered as a calendar grid
- Supports week-start preference: Sunday or Monday
- Toggle between "forecast only" and "full year" view mode
- Weather conditions mapped from WMO weather codes to human-readable strings

### Weather API (`/api/weather`, `/api/weather/forecast`)
- Calls `api.open-meteo.com` — no API key required
- Current weather is cached for 5 minutes (`next: { revalidate: 300 }`)
- Returns: city, temperature, feelsLike, humidity, wind, condition, updatedAt

---

## Favorites System

- Any logged-in user can favorite a listing with the heart icon on `FavoritableListingCard`
- Favorites are stored in the `favorites` Supabase table (`user_id`, `listing_id`, `listing_type`)
- The `useFavorites()` hook (React Query) manages state globally
- **Optimistic updates**: the heart toggles instantly before the server responds; on error, the previous state is rolled back and an error toast appears
- Favorited listings are displayed in the user's Dashboard **Favorites** tab via `useFavoriteListings()`

---

## Real-time Presence

Powered by Supabase Realtime Presence channels:

- `PresenceProvider` in `app/(site)/layout.tsx` subscribes every page visitor to the `"online-users"` channel
- Authenticated users track their `userId` on the channel; guests track an anonymous random key
- Any component can call `isUserOnline(userId)` from `useOnlinePresence()` to check if a user is currently active
- On the listing detail page, the seller's online/offline status is shown as a green or grey dot above the contact button
- When the browser tab closes (`beforeunload`), `channel.untrack()` is called to immediately remove the user from online presence

---

## Image Upload

Route: `POST /api/upload-image`

- Requires a valid Supabase session Bearer token in the `Authorization` header
- Accepts `multipart/form-data` with a single `file` field
- File name is sanitized (replaces special characters with `-`)
- Generates a collision-resistant path: `announcements/{userId}/{timestamp}-{random}-{filename}`
- Tries storage buckets in order: configured bucket → `announcements` → `images` → `public`
- If the chosen bucket does not exist, it is auto-created as a public bucket with a 10 MB file size limit
- Returns `{ url, bucket }` — the `url` is the public CDN URL stored in `details.images[]`

---

## Email Notifications (MailerSend)

All outbound transactional emails are sent via the MailerSend REST API (`https://api.mailersend.com/v1/email`). All user-supplied values are HTML-escaped before rendering to prevent injection attacks.

| API Route | Trigger | Recipient |
|---|---|---|
| `/api/notify-admin-new-ad` | User submits a new listing | Admin (`raygal99@gmail.com`) |
| `/api/contact-admin` | User clicks "Contact Admin" in the footer | Admin |
| `/api/contact-seller` | Buyer sends message to seller | Saved to DB (no email currently) |
| `/api/job-application` | Job seeker applies to a job | Employer (email from `job_ads.email`) |
| `/api/contact-candidate` | Employer contacts a job seeker | Job seeker |

All HTML emails include:
- Sahal logo and branded gradient header
- Structured content with highlighted info boxes
- Plain-text fallback body
- Reply-to set to the sender's email where applicable

---

## PWA Support

The app is configured as a Progressive Web App using `next-pwa`:

- `public/manifest.json` defines the app name, short name, icons, and `standalone` display mode
- `app/layout.tsx` links the manifest via Next.js metadata (`manifest: "/manifest.json"`)
- `appleWebApp` metadata enables "Add to Home Screen" on iOS Safari
- `AppDownloadBanner.tsx` is rendered in the site footer and shows an install prompt on supported browsers
- Enables mobile users in Somaliland to install the app without an app store

---

## Middleware

`middleware.ts` runs on every non-static request via the Next.js Edge Runtime:

1. **Cron bypass**: Requests to `/api/cron/*` always pass through without any checks
2. **Public routes bypass**: `/_next`, `/favicon.ico`, and `/api` paths always pass through
3. **Site lock**: When `SITE_LOCK=true` in environment variables, all non-bypassed routes are passed through `updateSession()`, which enforces authenticated access. Used to lock the site during staging or development
4. **Session refresh**: `utils/supabase/middleware.ts` keeps Supabase Auth cookies fresh on every page request

Matcher: all routes except `_next/static`, `_next/image`, `favicon.ico`, and common static asset extensions.

---

## SEO

- `app/layout.tsx` sets global `Metadata` with full Open Graph, Twitter Card, canonical URL, and robots directives
- Per-page `metadata` exports override the global defaults on marketplace and home pages
- `app/sitemap.ts` generates a dynamic XML sitemap served at `/sitemap.xml`
- `app/robots.ts` generates `robots.txt` served at `/robots.txt`
- Schema.org `WebSite` JSON-LD is injected in the root `<body>`, including a `SearchAction` pointing to the car marketplace
- Canonical URL: `https://www.sahal.one`
- HTML `lang` attribute is set to `"so"` (Somali)
- Open Graph locale: `so_SO`
- Keywords target Somali-language and English search terms for Somaliland

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- A [MailerSend](https://www.mailersend.com) account

### Installation

```bash
git clone https://github.com/Mustaf-Said/newsProjekt.git
cd newsProjekt
npm install
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Database Setup

Run the SQL migration files in your Supabase project (SQL Editor):

| File | Purpose |
|---|---|
| `create_profile_trigger.sql` | Auto-creates a profile row on user sign-up |
| `supabase_profiles_rls_policies.sql` | Row-level security for the profiles table |
| `fix_announcements_category_check.sql` | Fixes category constraint on announcements |
| `fix_infinite_recursion.sql` | Fixes an RLS policy infinite-recursion issue |
| `verify_announcements_constraints.sql` | Verifies listing constraints are correct |
