# Architecture

How the portfolio site is put together. Read this with
[`DECISIONS.md`](./DECISIONS.md) (why each choice was made) and
[`RUNBOOK.md`](./RUNBOOK.md) (how to operate it). The original handover
specification is the product source of truth; its in-repository summary is
[`SPEC.md`](./SPEC.md).

---

## 1. Stack at a glance

| Layer | Choice | ADR |
|---|---|---|
| Framework | Next.js 16 App Router, Turbopack | D-001 |
| Language | TypeScript strict | D-002 |
| UI | React 19, server components by default | D-003 |
| Styling | Tailwind v4 + CSS-variable tokens | D-004 |
| Content | MDX files + Zod, no CMS | D-005, D-006, D-008 |
| Syntax highlighting | Shiki via rehype-pretty-code | D-009 |
| Database | Postgres (Neon) + Drizzle | D-012 |
| Email | Resend | D-013 |
| Rate limiting | Upstash sliding window (+ memory fallback) | D-014, D-015 |
| Motion | Framer Motion + CSS `.reveal` | D-018 |
| Unit tests | Vitest + Testing Library | D-026 |
| E2E + a11y | Playwright + axe-core | D-027 |
| CI | GitHub Actions (+ Lighthouse CI, lychee) | D-028, D-029 |

---

## 2. Directory layout

```
manoj-portfolio/
├── app/                     # App Router: routes, layout, metadata, route handlers
│   ├── layout.tsx           # Root shell: fonts, theme bootstrap, JSON-LD, header/footer
│   ├── template.tsx         # Per-navigation wrapper (reveal animation boundary)
│   ├── page.tsx             # / (Home)
│   ├── globals.css          # Tailwind entry + `@theme inline` token mapping
│   ├── not-found.tsx        # /404
│   ├── work/                # /work and /work/[slug]
│   ├── writing/             # /writing and /writing/[slug]
│   ├── open-source/         # /open-source
│   ├── about/  now/  services/  resume/  contact/
│   ├── sitemap.ts  robots.ts
│   ├── rss.xml/route.ts     # Hand-rolled feed (D-025)
│   └── api/
│       ├── contact/route.ts # POST — validate, limit, store, notify
│       └── health/route.ts  # GET — app + db + rate-limit backend status
├── components/              # Presentational + interactive components
│   ├── layout/              # Header, Footer, nav, theme, command palette, skip link
│   ├── sections/            # Home page sections (Hero, SelectedWork, …)
│   ├── content/Mdx.tsx      # MDXRemote wiring and custom element mapping
│   ├── raft/RaftCluster.tsx # Signature interactive SVG (Raft consensus)
│   ├── writing/Toc.tsx      # Post table of contents
│   ├── resume/PrintButton.tsx
│   └── ui/                  # Small primitives (Button, Badge, Section, …)
├── content/                 # Content source of truth (§8)
│   ├── site.ts              # Identity, nav, links, positioning, proof
│   ├── services.ts  timeline.ts  now.ts  open-source.ts
│   ├── projects/*.mdx       # Case studies
│   └── writing/*.mdx        # Posts
├── lib/
│   ├── content/             # loader.ts (read + validate) and schema.ts (Zod)
│   ├── db/                  # client.ts (lazy pool) and schema.ts (Drizzle tables)
│   ├── email/send.ts        # Resend wrapper with configured/not-configured paths
│   ├── github/stats.ts      # Live-or-static contribution counts
│   ├── hash.ts              # IP hashing for rate-limit keys
│   ├── rate-limit.ts        # Upstash limiter + in-memory fallback
│   ├── seo.ts               # buildMetadata + JSON-LD builders
│   ├── validators/contact.ts
│   └── utils/               # cn.ts, format.ts
├── styles/tokens.css        # Colour / space / motion tokens (§3.3)
├── public/theme-init.js     # Pre-paint theme bootstrap (D-023)
├── drizzle/                 # Generated SQL migrations
├── tests/unit/              # Vitest
├── tests/e2e/               # Playwright + axe
├── docs/                    # This documentation set
├── next.config.ts           # CSP, security headers, redirects, image formats
├── lighthouserc.json        # Performance/a11y budgets
└── playwright.config.ts  vitest.config.mts
```

---

## 3. Rendering strategy

- **Static by default.** Content pages are statically generated at build time.
  `generateStaticParams` in `app/work/[slug]` and `app/writing/[slug]` enumerate
  the MDX files so each case study and post is a prerendered route.
- **Server components by default.** Only the interactive pieces are client
  components: theme provider/toggle, mobile nav, command palette, the Raft SVG,
  the contact form, the print button, and the custom cursor.
- **Route handlers**: `/api/contact` and `/api/health` are dynamic endpoints
  (both pin `runtime = "nodejs"` because they use the Postgres driver and
  `node:crypto`); `/api/github/stats` is a cached 24-hour JSON endpoint
  ([`app/api/github/stats/route.ts`](../app/api/github/stats/route.ts)); `/rss.xml`
  is generated from the post list; `/og/[slug]` renders Open Graph images with
  `next/og` `ImageResponse`.

### Request flow — `POST /api/contact`

```
client form ──▶ route.ts
  1. same-origin check + JSON content type → 403 / 415
  2. bounded body read (16 KiB max)      → 413 / 400
  3. contactSchema.safeParse()          → 400 VALIDATION_ERROR
  4. clientIp(headers) → hashIp()       → rate-limit key (null → "anonymous")
  5. rateLimit(key)                     → 429 / 503
  6. insert(contactMessages)            → 500 / 503 on storage failure
  7. sendContactNotification()          → warning only after durable storage
  8. 201 { message }
```

Failure of email or the database never turns a valid submission into an error
for the visitor after it has been stored; the order is chosen so the cheapest
checks reject first. Production rejects submissions when Postgres, Upstash or
Resend is not configured. The health endpoint also reports degraded status when
required production services are missing. Request bodies and contact details
are never written to application logs.

---

## 4. Content pipeline

1. `lib/content/loader.ts` reads `content/**` at build time with `node:fs`.
2. `gray-matter` splits frontmatter from the MDX body; dates are normalised to
   `YYYY-MM-DD` strings.
3. The frontmatter is validated with the matching Zod schema in
   `lib/content/schema.ts`. **A malformed file throws with its path and fails
   `next build`** — the content contract is enforced, not advisory.
4. Documents are sorted (`order` for projects, date-descending for posts) and
   returned as `{ slug, frontmatter, body, readingMinutes }`.
5. `components/content/Mdx.tsx` compiles the body at render time with
   `MDXRemote` and the `remark-gfm` + `rehype-slug` + `rehype-pretty-code`
   plugin chain, mapping anchors to `next/link` and forcing `tabIndex={0}` on
   every `<pre>` so scrollable code is keyboard reachable.

Adding content is a file drop — no component edits (see RUNBOOK §1).

---

## 5. Design system

- **Tokens** live in [`styles/tokens.css`](../styles/tokens.css): paper/ink
  colour pairs, an 8px spacing scale, `--measure: 68ch`, container width,
  gutters and motion durations/easing.
- **Light theme is "paper"** (`--bg #F3EFE6`, `--ink #15140F`); **dark is "ink"**
  (`--bg #0E0D0A`, `--ink #ECE7DA`). Accent is burnt vermilion, secondary is
  deep teal (§3.3).
- **Theming** is a class on `<html>` (`light` / `dark`) plus `data-theme`
  (`light` / `dark` / `system`). `public/theme-init.js` applies the stored
  preference before first paint (D-023); a `@media (prefers-color-scheme: dark)`
  block covers the no-JavaScript case.
- **Reduced motion** is honoured globally: CSS transitions are neutralised and
  the Raft SVG renders a static figure.

---

## 6. Signature element — Raft cluster

`components/raft/RaftCluster.tsx` is a five-node Raft consensus visualisation
built as pure SVG animated with `requestAnimationFrame`. It has no chart
dependency. It pauses when off-screen (`IntersectionObserver`) and renders a
static cluster when `prefers-reduced-motion` is set. Its status line is an
`aria-live="polite"` region (`Term N / Leader is node Nx / 5 of 5 nodes online`)
so the state is available to assistive technology.

---

## 7. SEO and metadata

- `lib/seo.ts` exposes `buildMetadata()` (canonical URL, Open Graph, Twitter
  card) used by every page, plus `personJsonLd` and `websiteJsonLd` injected in
  `app/layout.tsx`.
- `app/sitemap.ts` and `app/robots.ts` are generated from the content lists.
- `app/rss.xml/route.ts` emits the published-post feed.
- Dynamic OG images are produced per slug with `next/og` `ImageResponse`.

---

## 8. Security

- **CSP** (origin-locked, no nonce — D-023): `script-src 'self'
  'unsafe-inline'`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' data:
  blob:`, `font-src 'self' data:`, `connect-src 'self'`, `form-action 'self'`,
  `frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'none'`.
- **Headers**: HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options:
  nosniff`, a `Referrer-Policy`, and a `Permissions-Policy`.
- **Redirects**: `www.manojkumar.dev` → apex (`https://manojkumar.dev/:path*`).
- **Secrets**: only in `.env.local` (git-ignored); `.env.example` documents the
  keys. See RUNBOOK §4.
- **PII**: IPs are hashed, never stored raw (D-017).
- **Contact endpoint**: same-origin browser requests, JSON-only input and a
  16 KiB streaming body limit; production requires durable storage and the
  distributed limiter. Contact values are validated before storage and are not
  copied into application logs.
- **Content links and structured data**: MDX rejects executable URL protocols;
  JSON-LD escapes script-sensitive characters before insertion into HTML.

---

## 9. Testing

| Layer | Tool | Location |
|---|---|---|
| Unit / logic | Vitest + Testing Library (jsdom) | `tests/unit` |
| E2E | Playwright (5 projects) | `tests/e2e` |
| Accessibility | `@axe-core/playwright` (WCAG 2.0/2.1/2.2 A+AA) | `tests/e2e/accessibility.spec.ts` |
| Performance budgets | Lighthouse CI | `lighthouserc.json` |
| Links | lychee | CI `links` job |

Playwright projects: `desktop-chromium`, `desktop-firefox`, `desktop-webkit`,
`mobile-chromium`, and `tablet-chromium` (768px, pinned to Chromium — the iPad
descriptor inherits WebKit). The E2E suite runs against `npm run start`.

---

## 10. Deploy topology

```
GitHub (main) ──▶ GitHub Actions (verify → e2e → lighthouse, links)
       │
       └──▶ Vercel  ──▶  Postgres (Neon)      contact_messages
                   ├─▶  Resend              notification email
                   ├─▶  Upstash Redis       rate-limit buckets
                   └─▶  GitHub REST API     contribution counts (optional)
```

Environment variables and the deploy runbook are in
[`RUNBOOK.md`](./RUNBOOK.md) §3–§4 and [`.env.example`](../.env.example).
