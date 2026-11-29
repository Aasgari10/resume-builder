# Resume Builder

Persian (RTL) first resume and website builder, with English support. Users write their details once, then export a printable PDF resume or publish a website: a personal portfolio, or a site for a small business with a shop, online booking and a management panel.

**Stack:** TypeScript · React · Vite · Node.js · Express · Prisma · PostgreSQL · Zod

<p align="center">
  <img src="docs/screenshots/tanin.jpg" width="49%" alt="Music studio template">
  <img src="docs/screenshots/escape.jpg" width="49%" alt="Escape room template">
</p>
<p align="center">
  <img src="docs/screenshots/editor.jpg" width="49%" alt="Editor with the AI appearance assistant">
  <img src="docs/screenshots/panel.jpg" width="49%" alt="Management panel">
</p>

## Features

- **10 printable resume layouts** and **29 website templates**, 18 of them for businesses (shops, cafe, restaurant, salon, clinic, gym, studio, guest house and more), all right-to-left and responsive.
- **Click-to-edit sites:** texts and pictures are edited directly on the page; every page, section and optional field can be switched off.
- **AI appearance assistant (switched off for now):** users restyle their site with a Persian sentence; the model returns a JSON theme patch that is validated with Zod and corrected for WCAG contrast (see [AI appearance assistant](#ai-appearance-assistant)).
- **Business tools:** shop with cart, checkout, coupons and orders; online booking with capacity (per service, room, hour or night); visitor accounts; a management panel with inbox, calendar and reports; a demo mode with reset.
- **Publishing:** server-rendered pages with a strict Content Security Policy, SEO metadata, subdomains, and payments for premium templates.
- **site4site storefront:** a night-time building whose windows are the site's units: a template catalog (pictures, live previews, comments with likes and answers from the team), pricing packages, support tickets, contact, a blog, a customer dashboard (`/account`) and the admin panel (`/admin`).
- **Quality:** shared Zod schemas between API and web, draft and strict validation, unit tests and CI.

<p align="center">
  <img src="docs/screenshots/therapy.jpg" width="66%" alt="Psychologist practice template">
  <img src="docs/screenshots/tanin-phone.jpg" width="24%" alt="Music studio template on a phone">
</p>

## Project structure

npm workspaces monorepo:

```
packages/schema     Shared resume and theme schemas (Zod), used by both API and web
packages/templates  Resume and portfolio templates as pure React components
apps/api            REST API — Express + Prisma (PostgreSQL)
apps/web            Web app — React + Vite (editor with live preview)
```

Printable resumes come in ten layouts (colored or tinted sidebar, banner, card, photo column, timeline, diagonal, night, line, classic) built from a shared kit of sections. Users pick only a **main color**; text on it, light tints and darker shades are derived automatically, so backgrounds stay white and text stays readable.

Templates are pure components driven by a theme (colors, typography, spacing, section order) exposed as CSS variables. Layout adapts to the container width, so the editor preview can emulate mobile, and the same components can later render published sites on the server.

The resume model has two validation levels built from one definition: a lenient **draft** schema accepted on autosave, and a strict schema required for export and publishing.

## Getting started

Requirements: **Node.js 20.12+** and **PostgreSQL** (native install, or Docker via `npm run db:up`).

```bash
npm install

cp apps/api/.env.example apps/api/.env   # Windows: copy apps\api\.env.example apps\api\.env
# Set DATABASE_URL and SESSION_SECRET in apps/api/.env

npm run db:migrate    # create tables
npm run db:seed       # insert initial templates
```

Run the API and the web app in two terminals:

```bash
npm run dev:api       # http://localhost:4000
npm run dev:web       # http://localhost:5173
```

In development, login codes are printed in the API terminal and shown on the login page, so no SMS provider is needed.

## Scripts

| Command | Description |
|---|---|
| `npm run dev:api` / `npm run dev:web` | Start API / web app in watch mode |
| `npm run typecheck` | Type-check all workspaces |
| `npm test` | Run unit tests |
| `npm run build` | Production build of API and web app |
| `npm run db:migrate` | Create and apply migrations |
| `npm run db:seed` | Seed initial templates |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run db:up` | Start PostgreSQL with Docker Compose |
| `npm run admin:grant -w @rb/api -- <phone>` | Give a user the admin role (`--revoke` takes it back) |
| `npm run snap -w @rb/web` | Take the template pictures shown on the templates page (needs both dev servers and Playwright; `-- <id> …` for some) |

## API

All responses are JSON. Errors share one shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [{ "path": "…", "message": "…" }] } }
```

Authentication uses a signed, httpOnly session cookie (`rb_session`, 30 days).

### Auth

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/auth/request-otp` | `{ phone }` | Send a login code. One request per 60 s per phone. |
| POST | `/api/auth/verify-otp` | `{ phone, code }` | Sign in; creates the user on first login. Codes expire after 2 min and lock after 5 wrong attempts. |
| POST | `/api/auth/logout` | — | Sign out |
| GET | `/api/auth/me` | — | Current user, or 401 |
| PATCH | `/api/auth/me` | `{ name?, email? }` (name: first and last) | The user's own details (the phone is the login and does not change) |

### Resumes (authenticated)

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/resumes` | — | List own resumes (without content) |
| POST | `/api/resumes` | `{ title, locale }` | Create a blank resume (max 20 per user) |
| GET | `/api/resumes/:id` | — | Get a resume with content |
| PATCH | `/api/resumes/:id` | `{ title?, data? }` | Save; `data` is validated with the draft schema |
| DELETE | `/api/resumes/:id` | — | Delete (204) |
| GET | `/api/resumes/:id/check` | — | Validate against the strict schema; returns failing field paths |

Resumes owned by other users return 404, so their existence is not revealed.

### Sites (authenticated)

One site per resume. Publishing stores a snapshot of the resume and theme; the public page always renders the last snapshot, so later edits go live only when published again.

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/resumes/:id/site` | — | Site settings and publish state (`hasUnpublishedChanges`), or `null` |
| GET | `/api/resumes/:id/site/availability?subdomain=` | — | Live address check: format, reserved names, taken |
| PUT | `/api/resumes/:id/site` | `{ subdomain, seoTitle?, seoDescription?, noindex? }` | Create or update settings |
| POST | `/api/resumes/:id/site/publish` | — | Validate with the strict schema and publish a snapshot; `NOT_PUBLISHABLE` lists failing fields |
| POST | `/api/resumes/:id/site/unpublish` | — | Take the site offline; settings are kept |

`PATCH /api/resumes/:id` also accepts `portfolioTheme`, so the editor's appearance settings are saved with autosave.

### Public sites

| Path | Description |
|---|---|
| `GET /s/:subdomain` | Published site, server-rendered HTML |
| `GET /` on `<subdomain>.<ROOT_DOMAIN>` | Same page on its own subdomain |

Pages ship no JavaScript except a few small template scripts, which a strict Content Security Policy allows by their hash. Metadata is generated from the resume: title, description, Open Graph tags and schema.org `Person` JSON-LD, with optional user overrides and a `noindex` switch.

In development, set `ROOT_DOMAIN="localhost"` and open `http://<subdomain>.localhost:4000`, or use `http://localhost:5173/s/<subdomain>`.

### Payments

Premium templates are sold through a gateway adapter (`apps/api/src/payments`). Zarinpal is implemented; a local **fake** gateway is used in development so the full flow works without a merchant account.

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/orders` | `{ templateId }` | Create a pending order at the template's current price and return the gateway `paymentUrl` |
| GET | `/api/orders/:id` | — | Order status for the result page (own orders only) |
| GET | `/api/payments/callback` | — | Gateway return URL: verifies server-to-server and redirects to `/payment/result` |

- The amount sent for verification comes from the stored transaction, never from the callback.
- Each gateway reference (`authority`) is unique, and the transition out of `PENDING` is a conditional update, so a repeated or concurrent callback cannot grant a purchase twice.
- Publishing a site with a premium template requires a purchase (`402 TEMPLATE_NOT_PURCHASED`).
- `GET /api/templates` includes `owned` for the signed-in user.

Configuration: `APP_URL`, `PAYMENT_PROVIDER` (`fake` | `zarinpal`), `ZARINPAL_MERCHANT_ID`, `ZARINPAL_SANDBOX`. The fake gateway is refused in production.

### Admin

Available to users with the `ADMIN` role, which is checked against the database on every request. Other users get 404, so the API is not revealed.

| Method | Path | Description |
|---|---|---|
| GET | `/api/admin/stats` | Revenue (total and last 30 days), users, resumes, published sites, pending and failed orders |
| GET | `/api/admin/users?q=&page=` | Users with resume, site and purchase counts; search by phone or name |
| GET | `/api/admin/orders?status=&page=` | Orders with buyer, template, amount and bank reference |
| GET | `/api/admin/templates` | All templates with sales counts |
| PATCH | `/api/admin/templates/:id` | `{ name?, price?, isPremium?, isActive?, sortOrder? }`; pending orders keep their original price |
| GET | `/api/admin/sites?q=&page=` | Sites with owner and publish state; search by address or phone |
| POST | `/api/admin/sites/:id/unpublish` | Take down a site |

Grant or revoke the role from the command line (the user must have logged in once):

```bash
npm run admin:grant -w @rb/api -- 09121234567
npm run admin:grant -w @rb/api -- 09121234567 --revoke
```

### Site orders

In catalog mode customers do not publish themselves: they shape a template in the editor and order it, choosing a package (`tier`: `STAIRS`, `LIFT` or `BELL`, how soon the order is taken up). Each order keeps a copy of the design and a message thread.

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/site-orders` | `{ resumeId, name, phone, business?, note?, tier }` | Order the saved design; returns the tracking code |
| GET | `/api/site-orders` · `/api/site-orders/:id` | — | The customer's orders; opening one marks the news as read |
| POST | `/api/site-orders/:id/messages` | `{ text }` | Write in the order's thread |
| GET | `/api/admin/site-orders?status=&q=&page=` | — | Every order, unread first |
| PATCH | `/api/admin/site-orders/:id` | `{ status }` | Move the order on; the customer gets an SMS |
| POST | `/api/admin/site-orders/:id/messages` | `{ text }` | Answer the customer |

### Support tickets

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/support` | — | Whether new tickets are accepted, and the rules |
| GET | `/api/support/tickets` · `/:id` | — | The customer's tickets; opening one marks the answer as read |
| POST | `/api/support/tickets` | `{ topic, subject, orderCode?, text }` | Open a ticket (at most 3 open; an order code must be the customer's own) |
| POST | `/api/support/tickets/:id/messages` · `/:id/close` | `{ text }` · — | Write (not on a closed ticket) or close |
| GET | `/api/admin/support/tickets?status=&q=&page=` · `/:id` | — | Every ticket, unread first |
| POST | `/api/admin/support/tickets/:id/messages` | `{ text }` | Answer; the ticket becomes answered and the customer gets an SMS |
| PATCH | `/api/admin/support/tickets/:id` | `{ status }` | Close or reopen |

`PATCH /api/admin/settings { ticketsEnabled }` stops or allows new tickets; open tickets carry on.

### Template and blog comments

A comment's subject is a template id, or `blog:<post id>` for a blog post; both use the same routes.

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/template-comments/counts` | — | Number of comments per template |
| GET | `/api/template-comments/:templateId` | — | Comments with the reader's own vote |
| POST | `/api/template-comments/:templateId` | `{ text }` | Write (signed in; 3 a day per subject) |
| POST | `/api/template-comments/c/:id/vote` | `{ value: 1 \| -1 \| 0 }` | Like, dislike, or take the vote back |
| GET | `/api/admin/template-comments?unanswered=&kind=templates\|blog&page=` | — | Every comment, unanswered first |
| PUT | `/api/admin/template-comments/:id/reply` | `{ text }` | Answer (empty text removes the answer); only admins answer |
| DELETE | `/api/admin/template-comments/:id` | — | Remove a comment |

### Blog

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/blog` · `/api/blog/:slug` | — | Published posts; one post with three others |
| GET | `/api/admin/blog` | — | Every post, drafts included |
| POST · PUT | `/api/admin/blog` · `/:id` | `{ title, slug?, summary, body, coverUrl?, published }` | Write or change a post; an empty slug is made from the title |
| DELETE | `/api/admin/blog/:id` | — | Delete a post |

The body is plain text: blank lines split paragraphs, `## ` starts a heading and `- ` a list item.

### AI appearance assistant

> **Switched off for now.** The editor, the admin panel and the pages show nothing about it, and the `/api/assistant` routes answer 404. To turn it back on, set `AI_ENABLED=true` for the API and `AI_ENABLED = true` in `apps/web/src/features.ts`.

Users restyle their site with a Persian sentence ("رسمی‌ترش کن"). The model is not trained; it follows instructions and returns a JSON **theme patch** limited to colors, fonts, text size, spacing, corner radius, section order, visibility and headings. The patch is validated with Zod, cannot change the template or content, and text colors are corrected when contrast is too low (WCAG ratios).

| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/api/assistant/quota` | — | Whether the assistant is enabled and today's remaining budget (percent) |
| POST | `/api/assistant/theme` | `{ message, history, theme, locale }` | Returns `{ reply, theme, remainingPercent }`; the theme is applied by the editor and saved by autosave |
| GET | `/api/admin/ai` | — | Token usage today and over 30 days, top users |
| PATCH | `/api/admin/settings` | `{ aiDailyTokenLimit?, ticketsEnabled? }` | Per-user daily token budget; whether new support tickets are accepted |

- Budgets are counted in real tokens reported by the provider (Tehran day), not in requests.
- Each request is bounded: 300-character message, last 6 turns of history, capped reply length, and a per-minute limit.
- Works with any OpenAI-compatible API (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`). Without a key, development uses a keyword-based fake model.

### Uploads

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/uploads/avatar` | `{ dataUrl }` | Profile photo; returns `{ url }` |
| GET | `/_uploads/<file>` | — | Uploaded files, cached as immutable |

The browser crops the photo to a square, resizes it to 512px and re-encodes it as JPEG (which also strips metadata). The server accepts JPEG, PNG or WebP detected from the file bytes, up to 600 KB and 50 files per user, and stores files in `UPLOAD_DIR`. Without a photo, templates show an initials avatar in the theme color.

### Templates (public)

| Method | Path | Description |
|---|---|---|
| GET | `/api/templates?kind=PDF\|PORTFOLIO` | Active templates |

### Health

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server and database status |

## CI

GitHub Actions runs on every push to `main` and on pull requests: install, Prisma generate, migrations against a throwaway PostgreSQL, typecheck, tests and build.

## Conventions

- Placeholder links (`#`, `example.com`, `example.ir`) always take the visitor to the top of the page:
  in the editor preview (`Preview.tsx`) and on published sites (`renderSitePage`). Templates never invent
  other dummy targets.
- In every website template, clicking a certificate (gallery picture) shows it large over the page.
  Wrap the picture in `ZoomOpen` (`packages/templates/src/web/zoom.tsx`), or use the shared `Certificates`
  gallery (`web/parts.tsx`). `WebPage` adds the large views itself, outside the page box, so animated
  cards cannot trap them. It needs no scripts, so it works on published sites too.
- Every page, section and optional field can be removed by the user: templates list their switchable
  pages (`optionalPages`) and sections (`blocks`), and the editor's "پاک کردن" empties a field for good.
- Shared pieces for website templates live in `web/parts.tsx` (edit markers, icons, social links,
  certificates), so a project-wide rule is written once.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
