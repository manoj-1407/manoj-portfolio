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
| Motion | Framer Motion + CSS `.reveal` | D-018 |
| Unit tests | Vitest + Testing Library | D-026 |
| E2E + a11y | Playwright + axe-core | D-027 |
| CI | GitHub Actions (+ Lighthouse CI, lychee) | D-028, D-029 |

There is no database, email service or rate limiter: the site renders every page
from files at build time and ships as static output.

---

## 2. Directory layout

```
manoj-portfolio/
├── app/                     # App Router: routes, layout, metadata
│   ├── layout.tsx           # Root shell: fonts, theme bootstrap, JSON-LD, header/footer
│   ├── template.tsx         # Per-navigation wrapper (reveal animation boundary)
│   ├── loading.tsx          # Route-level loading UI
│   ├── page.tsx             # / (Home)
│   ├── globals.css          # Tailwind entry + `@theme inline` token mapping
│   ├── not-found.tsx        # /404
│   ├── icon.svg             # Favicon (wax-seal brand mark)
│   ├── favicon.ico  apple-icon.png
│   ├── work/                # /work and /work/[slug]
│   ├── thoughts/            # /thoughts and /thoughts/[slug]
│   ├── open-source/         # /open-source
│   ├── about/  now/  resume/
│   ├── sitemap.ts  robots.ts
│   ├── og/[...slug]/route.tsx  # Dynamic Open Graph images (next/og)
│   └── rss.xml/route.ts     # Hand-rolled feed (D-025)
├── components/              # Presentational + interactive components
│   ├── layout/             # Header, Footer, MobileNav, NavLinks, skip link, theme
│   ├── sections/            # Home page sections (Hero, HeroArt, Playground, …)
│   ├── about/Timeline.tsx   # Education / open-source / life timeline
│   ├── content/Mdx.tsx      # MDXRemote wiring and custom element mapping
│   ├── work/                # WorkIndex, ProjectRow
│   ├── writing/Toc.tsx      # Post table of contents (folder name is historical)
│   ├── cursor/CustomCursor.tsx
│   └── ui/                  # Small primitives (Button, Badge, Section, BrandMark, …)
├── content/                 # Content source of truth
│   ├── site.ts              # Identity, positioning, nav, links, section toggles
│   ├── timeline.ts  now.ts  open-source.ts
│   ├── projects/*.mdx       # Case studies
│   └── writing/*.mdx        # Posts (served at /thoughts/<slug>)
├── lib/
│   ├── content/             # loader.ts (read + validate), schema.ts (Zod), links.ts
│   ├── seo.ts               # buildMetadata + JSON-LD builders
│   └── utils/               # cn.ts, format.ts
├── styles/tokens.css        # Colour / space / motion tokens (§5)
├── public/theme-init.js     # Pre-paint theme bootstrap (D-023)
├── public/G_Manoj_resume.pdf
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
  `generateStaticParams` in `app/work/[slug]` and `app/thoughts/[slug]`
  enumerates the MDX files so each case study and post is a prerendered route.
- **Server components by default.** Only the interactive pieces are client
  components: the theme provider/toggle, the mobile nav, the hero canvas art,
  the playground game and the custom cursor.
- **Route handlers**: `/rss.xml` is generated from the post list and
  `/og/[...slug]` renders Open Graph images with `next/og` `ImageResponse`. There
  are no runtime data APIs.

---

## 4. Content pipeline

1. `lib/content/loader.ts` reads `content/**` at build time with `node:fs`.
2. `gray-matter` splits frontmatter from the MDX body; dates are normalised to
   `YYYY-MM-DD` strings.
3. The frontmatter is validated with the matching Zod schema in
   `lib/content/schema.ts`. **A malformed file throws with its path and fails
   `next build`** — the content contract is enforced, not advisory.
4. Documents are sorted (`order` for projects, date-descending for posts; drafts
   excluded) and returned as `{ slug, frontmatter, body, readingMinutes }`.
5. `components/content/Mdx.tsx` compiles the body at render time with
   `MDXRemote` and the `remark-gfm` + `rehype-slug` + `rehype-pretty-code`
   plugin chain, mapping anchors to `next/link` and forcing `tabIndex={0}` on
   every `<pre>` so scrollable code is keyboard reachable.

Timeline entries and open-source contributions are typed TypeScript modules
(`content/timeline.ts`, `content/open-source.ts`) rather than MDX, and are
validated by the same Zod schemas.

Adding content is a file drop — no component edits (see RUNBOOK §1).

---

## 5. Design system

- **Tokens** live in [`styles/tokens.css`](../styles/tokens.css): paper/ink
  colour pairs, an 8px spacing scale, `--measure: 68ch`, container width,
  gutters and motion durations/easing. `@theme inline` in `app/globals.css`
  exposes them as Tailwind utilities.
- **Palette — "Verdigris & Oxblood".** The light theme is parchment (`--bg
  #f2efe4`, `--ink #17251f`) with oxblood (`#7c2531`) as accent, verdigris
  (`#1d6b5c`) as secondary and a gold (`#94741f`) highlight. The dark theme uses
  a near-black green ground (`#0e1613`) with a rose accent (`#e08a94`), a mint
  secondary (`#56c3ac`) and a warm gold (`#d9b563`).
- **Theming** is a class on `<html>` (`light` / `dark`) plus `data-theme`
  (`light` / `dark` / `system`). `public/theme-init.js` applies the stored
  preference before first paint (D-023); a `@media (prefers-color-scheme: dark)`
  block covers the no-JavaScript case.
- **Reduced motion** is honoured globally: CSS transitions are neutralised and
  the canvas pieces (hero art, playground) render static.

---

## 6. Signature elements

- **Generative hero art** (`components/sections/HeroArt.tsx`): a Canvas 2D piece
  that reads the live `--accent` / `--accent-2` / `--gold` tokens through
  `getComputedStyle`, so it re-themes with the site.
- **Playground** (`components/sections/Playground.tsx`): a small canvas stacking
  game with a `localStorage` best score.

---

## 7. SEO and metadata

- `lib/seo.ts` exposes `buildMetadata()` (canonical URL, Open Graph, Twitter
  card) used by every page, plus `personJsonLd` and `websiteJsonLd` injected in
  `app/layout.tsx`.
- `app/sitemap.ts` and `app/robots.ts` are generated from the content lists.
- `app/rss.xml/route.ts` emits the published-post feed.
- Dynamic OG images are produced per slug with `next/og` `ImageResponse`; the
  favicon and app icons come from `app/icon.svg`, `app/favicon.ico` and
  `app/apple-icon.png` (D-020).

---

## 8. Security

- **CSP** (origin-locked, no nonce — D-023): `default-src 'self'`, `script-src
  'self' 'unsafe-inline'` (`'unsafe-eval'` added only in development),
  `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob:`, `font-src
  'self' data:`, `connect-src 'self'`, `form-action 'self'`, `frame-ancestors
  'self'`, `base-uri 'self'`, `object-src 'self'` (same-origin PDF embedding).
- **Headers**: HSTS, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options:
  nosniff`, a `Referrer-Policy`, and a `Permissions-Policy`.
- **Redirects**: `www.manojkumar.dev` → apex (`https://manojkumar.dev/:path*`).
- **No secrets.** The build reads no environment variables except the optional
  `NEXT_PUBLIC_SITE_URL` for canonical URLs.
- **Content links and structured data**: MDX rejects executable URL protocols
  (`lib/content/links.ts`); JSON-LD escapes script-sensitive characters before
  insertion into HTML.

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
       └──▶ Vercel  ──▶  static output (54 prerendered routes)
```

The build needs no secrets; see [`RUNBOOK.md`](./RUNBOOK.md) §2.
