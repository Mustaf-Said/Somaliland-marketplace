# Sahal Marketplace

A full-featured classified ads platform built with Next.js 15. Users can post, browse, and manage listings across four categories — Cars, Houses, Land, and Other. Listings support three types: **Sell**, **Rent**, and **Wanted**. The platform supports both Somali and English, live chat between members, real-time user presence, and a full admin approval workflow.

---

## Features

### Marketplace Listings

- **Four categories**: Cars, Houses, Land, Other
- **Three listing types per category**: Sell, Rent, Wanted
- **Image upload** per listing
- **City-based filtering** and search
- **Favorites** — logged-in users can save listings
- All listings go through an **admin approval workflow** before going public

### User Roles

| Action | Guest | Member | Admin |
|--------|-------|--------|-------|
| Browse listings | ✅ | ✅ | ✅ |
| Post an ad | Limited | ✅ | ✅ |
| Edit / delete own ads | ❌ | ✅ | ✅ |
| Save favorites | ❌ | ✅ | ✅ |
| Live chat | ❌ | ✅ | ✅ |
| Approve / reject listings | ❌ | ❌ | ✅ |

### Live Features

- **Live Chat** — real-time messaging between logged-in users powered by Supabase Realtime
- **Live User Status** — online/offline presence indicator for users

### Multilingual (i18n)

- **English** (`en`) and **Somali** (`so`) — full UI translation via a custom `LanguageContext`
- Language toggle available in the header

### Email Notifications (MailerSend)

- Contact seller — buyer sends inquiry directly to seller
- Contact admin — report or escalate a listing
- Contact candidate / Job application — for the jobs section

### Jobs Section

- **Find a Job** — job seekers can post their profile
- **Find an Employee** — employers can post job openings
- Contact flow between employers and candidates via email

### Admin Panel

- Approve or reject pending listings
- View all submitted ads with status (pending / approved / rejected)
- Send admin emails and manage platform content

### Weather Widget

- Live weather and forecast via `/api/weather` and `/api/weather/forecast`

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui (Radix UI) |
| Backend / DB | Supabase (PostgreSQL + Auth + Realtime) |
| Email | MailerSend |
| State / Data | @tanstack/react-query |
| Forms | React Hook Form + Zod |
| i18n | Custom context — English & Somali |
| Animations | Framer Motion |
| Icons | Lucide React |

---

## Architecture / Workflow

```
User (Browser)
     │
     ▼
Next.js Frontend (App Router, React components)
     │
     ├── Server Actions / API Routes (/app/api/*)
     │        │
     │        ├── MailerSend  (email notifications)
     │        └── Supabase    (data, auth, storage, realtime)
     │
     └── Supabase Client (realtime subscriptions, auth session)
              │
              ▼
         Supabase (PostgreSQL + Auth + Realtime + Storage)
```

**Request path for listings:**
1. User submits ad → stored in Supabase with `status: pending`
2. Admin reviews in Admin Panel → approves or rejects
3. Approved listing becomes publicly visible

---

## Project Structure

```
├── app/
│   ├── (site)/
│   │   ├── home/               # Landing page
│   │   ├── marketplace-cars/   # Cars listings
│   │   ├── marketplace-houses/ # Houses listings
│   │   ├── marketplace-land/   # Land listings
│   │   ├── marketplace-other/  # Other listings
│   │   ├── listing-detail/     # Single listing view
│   │   ├── post-ad/            # Create new listing
│   │   ├── dashboard/          # User dashboard (manage own ads)
│   │   ├── admin-panel/        # Admin approval panel
│   │   ├── jobs/               # Jobs section
│   │   ├── weather/            # Weather page
│   │   └── auth/               # Login / Register
│   └── api/
│       ├── contact-seller/     # Email buyer → seller
│       ├── contact-admin/      # Email user → admin
│       ├── contact-candidate/  # Email employer → candidate
│       ├── job-application/    # Job application email
│       ├── upload-image/       # Image upload to Supabase Storage
│       └── weather/            # Weather API proxy
├── components/
│   ├── marketplace/            # Listing cards, filters
│   ├── dashboard/              # CreateAdForm (create & edit)
│   ├── home/                   # Hero slider, search, weather widget
│   ├── jobs/                   # Job cards, dialogs
│   └── ui/                     # shadcn/ui base components
├── locales/
│   ├── en.ts                   # English translations
│   └── so.ts                   # Somali translations
├── lib/
│   └── LanguageContext.tsx     # i18n provider
└── utils/
    └── supabase/               # Supabase client helpers + middleware
```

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

### Environment Variables

Create a `.env.local` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# MailerSend
MAILERSEND_API_KEY=your_mailersend_api_key
MAILERSEND_FROM_EMAIL=no-reply@yourdomain.com
MAILERSEND_FROM_NAME=Your App Name

# Optional: lock the site during development
SITE_LOCK=false
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Database Setup

Run the SQL migration files in order against your Supabase project:

| File | Purpose |
|------|---------|
| `create_profile_trigger.sql` | Auto-create user profile on signup |
| `create_favorites_table.sql` | Favorites / saved listings |
| `create_jobs_tables.sql` | Jobs section tables |
| `create_contact_seller_messages_table.sql` | Duplicate protection for contact emails |
| `supabase_profiles_rls_policies.sql` | Row-level security for profiles |
| `contact_seller_messages_rls.sql` | RLS for contact messages |
| `fix_announcements_category_check.sql` | Category constraint fix |
| `fix_listing_type_wanted.sql` | Wanted listing type constraint |

---

## Key Flows

### Posting a Listing

1. Logged-in user goes to **Post Ad**
2. Selects category (Car / House / Land / Other) and type (Sell / Rent / Wanted)
3. Fills in title, description, price, city, images, and category-specific details
4. Listing is saved with `status: pending`
5. Admin approves → listing becomes public; or rejects → user is notified

### Live Chat

- Available to logged-in members only
- Real-time messages via Supabase Realtime channels
- User online/offline status visible in chat

### Language Switch

- Toggle between English and Somali from the header
- All UI labels, buttons, and messages are translated

---

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint check
```
