# LIVE PHARMA — Website + Admin Console (CMS)

Marketing website **and** a full self-hosted admin console for **LIVE PHARMA** (pharmaceutical trading & distribution), built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3, GSAP + ScrollTrigger, Framer Motion, Lenis and better-sqlite3.

> Developed by SSS GROW TECH.

---

## Commands

```bash
npm install
npm run dev        # http://localhost:3000  (site + /admin)
npm run build      # production build
npm run start      # serve production build
npm run typecheck  # tsc --noEmit
```

**Production note:** `better-sqlite3` is declared in `serverExternalPackages` in `next.config.ts` so the native module is not bundled.

---

## Admin console — `/admin`

Everything on the public site (products, homepage/inner-page copy, articles, navigation, SEO, contact details) is editable from the console. First visit to **`/admin`** → `/admin/login` → if no account exists, `/admin/setup` creates the single **Super Admin** and signs in.

### Roles

| Role | Capability |
| --- | --- |
| `super_admin` | Everything, incl. Admin Users + Activity Logs |
| `admin` | Everything except Admin Users |
| `sales_manager` | Enquiries, quotes, messages (view + manage), dashboard |
| `content_manager` | Website Content, Pages & Navigation, Blog, Media, SEO |

Permission checks live in `src/lib/cms/auth.ts` (`PERMISSIONS`) and every API route calls `guard("<permission>")`.

### Console modules (`src/app/admin/(console)/`)

| Module | What it does |
| --- | --- |
| **Dashboard** | Counters, enquiry/quote trends, status donuts, category split, latest enquiries, upcoming follow-ups, recent activity |
| **Products** | Search / filter / status tabs, bulk publish-unpublish-archive, CSV export, full editor (gallery, documents, SEO, featured) |
| **Categories** | The 4 catalogue categories with counts |
| **Product Enquiries** | Pipeline inbox → per-record workspace (status, assignment, notes, follow-ups, attachments, history, conversion) |
| **Quote Requests** | Same workspace, plus quote ref/amount/currency/date fields |
| **Contact Messages** | Inbox with unread/replied/archived states, notes, mailto reply |
| **Website Content** | Visual editor for every homepage section + all inner-page copy |
| **Pages & Navigation** | Custom pages with a block builder (9 block types, draft → preview → publish → revert/unpublish) + header/mega/footer/legal nav editor |
| **Blog / News** | Articles with sections builder, cover image, tags, SEO, draft/published/scheduled |
| **Media Library** | Drag-drop upload (images + PDFs), metadata (alt/title), dependency-aware delete |
| **SEO Management** | Site defaults, per-route overrides (14 static routes + products/articles/custom pages), sitemap & robots |
| **Global Settings** | Company, contact, social, default SEO, header, footer, maintenance mode |
| **Admin Users** | Create / edit / role change / reset password / deactivate / delete, with self-lockout and last-super-admin rails |
| **Activity Logs** | Filterable audit trail (who, what, when, IP) |
| **My profile** | Name change, password change |

### Public site routes

`/` · `/about` · `/products` · `/products/apis|intermediates|excipients|finished-formulations` · `/industries` · `/services` · `/quality-compliance` · `/global-presence` · `/resources` · `/resources/[slug]` · `/contact` · `/request-a-quote` · `/privacy-policy` · `/terms-of-use` · `/p/[slug]` (custom pages) · `/sitemap.xml` · `/robots.txt`

All public pages read from the database (`src/lib/cms/public.ts`) with seeded defaults fallback; content is editable live from the console.

### Public intake endpoints

All three forms POST JSON to **`/api/enquiry`** with a `kind` discriminator and a honeypot `website` field:

| `kind` | Lands in | Required fields |
| --- | --- | --- |
| `quote` | Quote Requests (`QT-YYYY-0000N`) | name, email, company, category, product, quantity, destination |
| `enquiry` | Product Enquiries (`ENQ-YYYY-0000N`) | name, email, productName, message ≥10 chars |
| `contact` | Contact Messages (`MSG-YYYY-0000N`) | name, email, subject, message ≥10 chars |

The product-category pages embed a **Product Enquiry** form (`src/components/forms/ProductEnquiryForm.tsx`, section `#enquire`) alongside the quote desk. Rate limit: 30 submissions / 10 min / IP. Set `ENQUIRY_WEBHOOK_URL` to forward to an email bridge; without it submissions are stored and returned `{ ok: true, delivered: false }`.

---

## Architecture

```
src/
  app/
    (site)/…                 public marketing pages (+ layout: header/footer, maintenance gate)
    admin/                   login, setup, reset, (console)/ all modules, admin.css
    api/admin/…              48 REST route handlers (auth, products, enquiries, quotes, messages,
                             media, content, settings, nav, seo, users, logs, notifications,
                             search, dashboard, blog, pages, attachments, follow-ups)
    api/enquiry/             public intake endpoint
    media/[name]/            local media file serving
    sitemap.ts, robots.ts    generated from DB content
  components/
    admin/                   AdminUI (primitives), AdminShell, ProductForm, CaseWorkspace,
                             BlogForm, PageBuilder, PageEditorClient, AutoForm
    forms/                   QuoteForm, ContactForm, ProductEnquiryForm
    shared/…                 site chrome (Header, Footer, PageHero, PrimaryCTA, MaintenanceScreen, …)
  lib/
    cms/                     schema, db, auth, api helpers, public data access, storage,
                             content registry, defaults, seed
    data/                    static seed data (site, products, content)
data/
  live-pharma.db             SQLite database (WAL) — created & seeded on first start
  media/                     legacy local files only — new uploads always go to ImageKit
```

### Database

SQLite via `better-sqlite3` (`data/live-pharma.db`), created and seeded automatically on first start (`src/lib/cms/schema.ts`, `seed.ts`). Tables cover: users, sessions, login_attempts, products, categories, enquiries, quotes, messages, events, notes, follow-ups, attachments, media, site_content, settings, pages, nav, blog_posts, notifications, notification_reads, activity_logs.

**Defensive reads:** `getContent()` / `getSettings()` deep-merge stored JSON over factory defaults, so a partial write can never 500 a public page.

### First run / environment

| Variable | Purpose |
| --- | --- |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Optional — auto-create the Super Admin on first start (skips `/admin/setup`) |
| `ENQUIRY_WEBHOOK_URL` | Optional POST target for every public submission |
| `RESET_WEBHOOK_URL` | Optional POST target for password-reset links |
| `ADMIN_RESET_SHOW_LINK=1` | Show the reset link in the UI when no mail service is configured (dev only) |
| `COOKIE_INSECURE=1` | Allow the session cookie over plain HTTP (local preview on non-localhost) |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (default `https://www.livepharma.in`) |
| `IMAGEKIT_PUBLIC_KEY` / `IMAGEKIT_PRIVATE_KEY` / `IMAGEKIT_URL_ENDPOINT` | **Required** — every upload (images + PDFs) is stored on ImageKit and recorded in the DB (URL + fileId); without these keys uploads fail with a clear 503 and nothing is written to local disk |

### Maintenance mode

Global Settings → Maintenance sets `enabled`, `title`, `body`. While enabled, every public route renders `MaintenanceScreen`. Staff can bypass by setting the cookie `lp_staff=1` in the browser.

---

## Before going live

- Replace placeholder contact data in **Global Settings** (email, phones, address, hours) and confirm `NEXT_PUBLIC_SITE_URL`.
- Global-presence and quality copy intentionally makes **no claims** beyond "India home base; international buyers confirmed per enquiry".
- Imagery in `public/images/` is licensed stock used as temporary art direction.
- Products in the catalogue are an indicative trading list.
- Set `ENQUIRY_WEBHOOK_URL` for email delivery, and rotate the Super Admin password after handover.

## Design system (public site)

- **Type**: Manrope (variable) + Instrument Serif, self-hosted in `src/app/fonts/`. `*asterisk*` renders serif-italic accents.
- **Palette**: ink/navy, teal, ivory, silver, ice — tokens in `tailwind.config.ts` / `globals.css`.
- **Motion**: GSAP + ScrollTrigger gated on preloader completion; `prefers-reduced-motion` respected; Lenis smooth scroll on desktop.
- **Admin UI**: plain CSS (`src/app/admin/admin.css`, `a-*` classes under `.admin-root`) — no Tailwind dependency in the console, light theme.
