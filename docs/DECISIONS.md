# Decisions

Architecture Decision Records for the portfolio site. Spec §0.7 requires every
dependency to be justified here (what, why, alternative rejected), and §9
requires a new ADR for anything that extends beyond §2 of `PORTFOLIO_SPEC.md`.

Status values: **Accepted** (in use), **Accepted — fallback** (used only when an
external service is not configured), **Deferred** (deliberately not built).

---

## Platform and language

### D-001 — Next.js 16 App Router with Turbopack

- **What**: `next@16.4.6`, App Router, Turbopack dev/build and the
  `@tailwindcss/turbopack` loader.
- **Why**: Spec §4.1 names Next.js; the App Router gives file-based routing for
  every §2 route, React Server Components so content pages ship almost no
  client JS, and built-in metadata, sitemap, robots, and route-handler support
  without extra packages.
- **Alternative rejected**: Astro (best-in-class for content, but weaker fit for
  the §2 API route handlers and dynamic OG images), SvelteKit (smaller ecosystem
  for the MDX/Shiki tooling the spec assumes), a Vite SPA (no server routes, so
  the §2 contact endpoint and RSS would need a separate service).

### D-002 — TypeScript in strict mode

- **What**: `typescript@^5`, `strict: true`.
- **Why**: The content model is a contract (§8). Strict mode plus Zod means a
  malformed content file fails at build time instead of rendering `undefined`.
- **Alternative rejected**: JavaScript (loses the type-level safety net the spec
  leans on for the content schemas).

### D-003 — React 19

- **What**: `react@19.3.0`, `react-dom@19.3.0`.
- **Why**: Required by Next.js 16; gives `useActionState`-era form APIs and the
  server-component model the layout relies on.
- **Alternative rejected**: Pinning React 18 (unsupported by Next 16).

### D-004 — Tailwind CSS v4 via the Turbopack plugin

- **What**: `tailwindcss@4.3.3`, `@tailwindcss/turbopack@4.3.3`, design tokens in
  `styles/tokens.css`, mapped with `@theme inline` in `app/globals.css`.
- **Why**: Utility classes keep the component surface small, and v4's CSS-first
  config lets the §3.3 colour tokens live in one file consumed by both the
  utilities and raw CSS.
- **Alternative rejected**: CSS Modules (verbose for a token-driven editorial
  layout), Tailwind v3 (needs a JS config file and a PostCSS pipeline the v4
  Turbopack plugin replaces).

---

## Content

### D-005 — File-based MDX content, no CMS

- **What**: `content/**` read at build time by `lib/content/loader.ts`.
- **Why**: §1.3 makes a CMS dashboard a non-goal; §1.1.3 wants content editable
  without touching components. Markdown in git is the smallest thing that
  satisfies both, and it diffs reviewably.
- **Alternative rejected**: A headless CMS (adds a runtime dependency, an auth
  surface and a failure mode for a single-author site), WordPress.

### D-006 — `next-mdx-remote/rsc` for rendering

- **What**: `next-mdx-remote@^6.0.0` rendering MDX from a string inside a server
  component.
- **Why**: Post bodies are read from disk as strings by the loader (D-005), so
  they must be compiled at request/build time rather than imported as modules.
  The `/rsc` entry runs the compile on the server, keeping Shiki and the MDX
  runtime out of the client bundle.
- **Alternative rejected**: `@next/mdx` (imports MDX as modules, which fights
  the string-based loader), a custom remark→React pipeline (reinvents it).

### D-007 — `gray-matter` for frontmatter

- **What**: `gray-matter@^4.0.3`.
- **Why**: Tiny, dependency-light YAML frontmatter splitter; the loader
  normalises its `Date` outputs back to `YYYY-MM-DD` strings so the §8 schemas
  can model dates as strings.
- **Alternative rejected**: `front-matter` (unmaintained), parsing the delimiter
  by hand (edge cases around `---` inside code fences).

### D-008 — Zod v4 schemas as the content contract

- **What**: `zod@^4.6.7` in `lib/content/schema.ts`, `lib/validators/contact.ts`.
- **Why**: One validator validates both the build-time content tree (§8 — a bad
  file throws with its path) and the contact payload at the API boundary.
- **Alternative rejected**: `valibot`/`arktype` (fine, but Zod is already the
  contract the spec's examples assume), hand-rolled guards (worse error output).

### D-009 — Shiki through `rehype-pretty-code`

- **What**: `rehype-pretty-code@^0.14.6` with `shiki@^4.6.0`, dual theme
  `vitesse-light` / `vitesse-dark`, `keepBackground: false`.
- **Why**: §3 wants real syntax highlighting that inherits the editorial theme
  rather than fighting it; `keepBackground: false` lets the tokens own the block
  background, so light/dark switch without a second visual system.
- **Alternative rejected**: `prism-react-renderer` (client-side highlight, ships
  a parser to the browser), no highlighting.

### D-010 — `rehype-slug` + a hand-rolled table of contents

- **What**: `rehype-slug@^6.0.0` for heading ids, `components/writing/Toc.tsx`
  for the sidebar.
- **Why**: Stable heading anchors are needed for both the ToC links and deep
  linking into posts (§2 `/writing/[slug]`).
- **Alternative rejected**: `rehype-autolink-headings` (adds visible link
  affordances the editorial layout does not want), `@mdx-js/*` plugins.

### D-011 — `remark-gfm`

- **What**: `remark-gfm@^4.0.1`.
- **Why**: Tables, strikethrough and autolinks appear in the case-study MDX; GFM
  is the Markdown flavour a maintainer already expects.
- **Alternative rejected**: CommonMark only (no tables, which the case studies
  and open-source notes use).

---

## Data, email and limits

### D-012 — Postgres (Neon) with Drizzle ORM

- **What**: `drizzle-orm@^0.45.4` + `postgres@^4.1.1`, schema in
  `lib/db/schema.ts`, migrations in `drizzle/`.
- **Why**: Contact submissions should outlive a single deploy and be queryable
  (§2 `/contact`). Drizzle keeps the schema in TypeScript so it is typed next to
  the validator, and `postgres` works over Neon's PgBouncer pooler with
  `prepare: false`.
- **Alternative rejected**: Prisma (heavier engine and a separate schema DSL),
  a serverless KV store (worse for a table with indexes and status columns),
  email-only (loses the record when Resend is down).

### D-013 — Resend for transactional email

- **What**: `resend@^6.41.0` in `lib/email/send.ts`.
- **Why**: One HTTP call, no SMTP credentials, good default deliverability. When
  `RESEND_API_KEY`/`CONTACT_TO_EMAIL` are absent it logs and returns
  `{ delivered: false, reason: "email-not-configured" }` so local dev and CI work
  without inbox access.
- **Alternative rejected**: `nodemailer` over SMTP (more moving parts and
  credentials), a third-party form backend (introduces an external processor for
  data the spec wants stored locally).

### D-014 — `@upstash/ratelimit` with a sliding window

- **What**: `@upstash/ratelimit@^2.2.3` + `@upstash/redis@^1.41.1`,
  `slidingWindow(5, "1 h")`, prefix `manoj-portfolio:contact`.
- **Why**: A public POST endpoint (§2 `/contact`) needs a limit that survives
  serverless cold starts; a sliding window avoids the burst-at-the-boundary
  artefact of a fixed window.
- **Alternative rejected**: A custom Redis script (reimplements the library),
  `express-rate-limit` (needs a long-lived process), no limiting (invites abuse).

### D-015 — In-memory rate-limit fallback

- **Status**: Accepted — fallback.
- **What**: When `UPSTASH_REDIS_REST_URL`/`_TOKEN` are unset, `lib/rate-limit.ts`
  keeps a module-level `Map<string, number[]>` and `rateLimitBackend` reports
  `"memory"`.
- **Why**: Keeps dev, CI and a partially configured deploy working instead of
  failing closed. The limitation is explicit and accepted: the store is
  per-instance and resets on cold start, so it is a coarse guard, not a global
  quota. `/api/health` surfaces which backend is active.
- **Alternative rejected**: Refusing to start without Upstash (a config gap
  should degrade, not break the contact path), silently no-op limiting.

### D-016 — Silent fallback to static GitHub stats

- **Status**: Accepted — fallback.
- **What**: `lib/github/stats.ts` calls the search API when both `GITHUB_TOKEN`
  and `GITHUB_USERNAME` are set, else serves `staticStats()`; a live figure is
  merged with `Math.max(base.mergedPrs, live)` and `source` records which was
  used.
- **Why**: §1.1.2 wants verifiable evidence, and §9 treats an external API as a
  risk. A static, curated number that never regresses keeps the site truthful
  when GitHub is unreachable or the token is missing. A 24-hour revalidate keeps
  the call well inside the unauthenticated rate limit.
- **Alternative rejected**: Live-only (breaks the homepage when the API is down),
  a build-time snapshot committed to the repo (goes stale silently).

### D-017 — Hash IPs, never store them raw

- **What**: `lib/hash.ts` — SHA-256 of `` `${salt}:${ip}` `` with `IP_HASH_SALT`.
- **Why**: Abuse control needs a stable key, not a personal identifier. Hashing
  keeps the rate-limit bucket stable while storing nothing that identifies a
  visitor; with no salt it returns `null` and the limiter falls back to
  `"anonymous"`.
- **Alternative rejected**: Storing raw IPs (unnecessary personal data),
  random per-request keys (defeats the limiter).

---

## Front end

### D-018 — Framer Motion for reveal animation

- **What**: `framer-motion@^14.14.0`, `app/template.tsx`, plus a CSS `.reveal`
  class.
- **Why**: §3 wants restrained motion (no scroll-jacking, no parallax), and
  Framer Motion's `whileInView` plus `useReducedMotion` expresses that in a few
  lines while honouring `prefers-reduced-motion`.
- **Alternative rejected**: GSAP (over-scoped for entrance reveals), CSS-only
  (`IntersectionObserver` wiring by hand), an animation library per component.

### D-019 — `lucide-react` for interface icons

- **What**: `lucide-react@^1.84.0`.
- **Why**: A consistent, tree-shakeable stroke icon set for arrows, search,
  theme and nav affordances, matching the thin-line editorial style.
- **Alternative rejected**: `react-icons` (bundles many families), hand-drawn
  interface icons (inconsistent stroke weights).

### D-020 — Custom inline SVG for brand marks

- **What**: `components/ui/BrandIcons.tsx` (GitHub, LinkedIn) as inline SVG.
- **Why**: `lucide-react` v1 removed brand logos, and §4.2 permits custom SVG.
  Two 24×24 paths cost less than a second icon dependency, inherit
  `currentColor`, and are `aria-hidden` because the surrounding link carries the
  accessible name.
- **Alternative rejected**: Adding `simple-icons` or `react-icons` (a whole
  package for two glyphs), an icon font (fails light/dark and a11y checks).

### D-021 — `clsx` for conditional class names

- **What**: `clsx@^2.1.1`, wrapped by `lib/utils/cn.ts`.
- **Why**: The token-driven components toggle variants and states; `clsx` keeps
  that readable without template-string noise.
- **Alternative rejected**: `classnames` (equivalent, marginally larger),
  `tailwind-merge` (only needed when arbitrary class conflicts must be resolved;
  the components here do not).

### D-022 — `github-slugger` for anchors

- **What**: `github-slugger@^2.0.0` in the resume/timeline anchor helpers.
- **Why**: Produces the same slugs GitHub does, so shared anchors stay stable.
- **Alternative rejected**: `slugify` (different rules for punctuation and
  duplicates).

---

## Security and infrastructure

### D-023 — Content Security Policy without a nonce

- **What**: `next.config.ts` sets `script-src 'self' 'unsafe-inline'`,
  `style-src 'self' 'unsafe-inline'`, `frame-ancestors 'none'`, `object-src
  'none'`, `base-uri 'self'`, `form-action 'self'`. The theme bootstrap lives in
  `public/theme-init.js` and is loaded with `next/script`
  `strategy="beforeInteractive"` instead of an inline `<script>`.
- **Why**: A per-request nonce forces every page to be dynamically rendered
  (breaking static generation and CDN caching) and needs middleware to thread the
  nonce through Next's inline hydration scripts. Keeping the bootstrap in a
  same-origin file lets the policy stay **origin-locked** with no `unsafe-eval`
  and no third-party script origin, which is the real win. `'unsafe-inline'` is
  retained because Next injects its own inline bootstrap for hydration. This is
  the trade-off the spec's §4 explicitly names ("CSP without nonce").
- **Alternative rejected**: Nonce-based CSP (dynamic rendering cost for a static
  content site), hash-based CSP (Next's inline scripts change per build),
  skipping CSP (the site has a form endpoint).

### D-024 — Résumé as HTML with print-to-PDF

- **What**: `/resume` renders the résumé in-page; `components/resume/PrintButton.tsx`
  calls `window.print()` with a print stylesheet.
- **Why**: One source of truth (§1.1.3) — the page and the "PDF" can never drift
  apart, and the HTML version is selectable, searchable and screen-reader
  friendly. The browser's print dialog produces the download on demand.
- **Alternative rejected**: A committed PDF (a second artefact to keep in sync
  and to re-export by hand), a PDF-only résumé (worse for accessibility and SEO).

### D-025 — Hand-rolled RSS route

- **What**: `app/rss.xml/route.ts` builds the feed from `getPosts()`.
- **Why**: §2 lists `/rss.xml`; the feed needs the same post list the renderer
  already has, so ~40 lines of XML is smaller than a feed dependency and needs no
  extra escaping contract.
- **Alternative rejected**: `feed` (fine, but a dependency for one route),
  dropping RSS (it is in the spec).

### D-026 — Vitest + Testing Library for unit tests

- **What**: `vitest@^5.1.2`, `@vitejs/plugin-react`, `jsdom@^31.0.1`,
  `@testing-library/{react,jest-dom,user-event}`.
- **Why**: §5 asks for unit tests of the pure logic (validators, rate-limit
  window, slug/anchor helpers, formatting). Vitest reuses the Vite/esbuild
  pipeline already present for Tailwind, so there is no second compiler.
- **Alternative rejected**: Jest (a separate transform config and slower cold
  start for the same coverage).

### D-027 — Playwright + axe-core for E2E and accessibility

- **What**: `@playwright/test@^1.65.1`, `@axe-core/playwright@^4.14.1`, five
  projects (`desktop-chromium`, `desktop-webkit`, `mobile-chromium`,
  `tablet-chromium`, `mobile-safari`).
- **Why**: §5 requires real-browser E2E and an accessibility gate; §10 sets AA.
  `@axe-core/playwright` runs the WCAG 2.0/2.1/2.2 A+AA rule set against every
  §2 route, which is how the bare scrollable `<pre>` and the 4.31:1 button were
  caught.
- **Alternative rejected**: Cypress (weaker multi-browser story), Vitest browser
  mode (no mature axe integration), manual audits only.

### D-028 — Lighthouse CI budgets

- **What**: `lighthouserc.json` — accessibility asserted at **error ≥ 0.95**,
  performance/best-practices/SEO warned at ≥ 0.9/0.95/0.95, CLS ≤ 0.05.
- **Why**: §1.4 sets the metrics; the CI job (§5) makes accessibility a hard
  gate and the rest advisory so a flaky mobile throttling run does not block a
  deploy.
- **Alternative rejected**: No budget file (metrics drift), asserting everything
  at error level (noisy on shared runners).

### D-029 — GitHub Actions CI with link checking

- **What**: `.github/workflows/ci.yml` — `verify` (lint, typecheck, format,
  unit tests, build), `e2e`, `lighthouse` (push only), `links` (lychee over
  `content/**/*.mdx`, `docs/**/*.md`, `*.md`).
- **Why**: §1.4 requires zero broken links; §5 requires the pipeline. Splitting
  jobs keeps a Playwright or Lighthouse failure from masking a lint failure.
- **Alternative rejected**: A single mega-job (slower feedback, harder triage).

### D-030 — Drizzle Kit for migrations

- **What**: `drizzle-kit@^0.31.11`, `db:generate` / `db:migrate` / `db:push`.
- **Why**: Keeps the DB schema versioned in git alongside the code (D-012);
  `push` is convenient in development, `generate` + `migrate` is the production
  path. A package-manager override raises the deprecated loader's nested
  `esbuild` from the vulnerable 0.18 line to `^0.25.12`; the supported public
  Drizzle Kit release still depends on that loader, and the override retains its
  compatible API while clearing the advisory.
- **Alternative rejected**: Raw SQL files only (no drift detection), runtime
  auto-migration (surprising writes in production).

---

## Deferred

### D-031 — Custom cursor is decorative, not a feature

- **What**: `components/cursor/CustomCursor.tsx` renders only for fine pointers,
  respects `prefers-reduced-motion`, and never replaces the native cursor.
- **Why**: §3 allows restrained craft details; this one is opt-out-safe and adds
  no dependency.
- **Alternative rejected**: A cursor library (unnecessary JS), removing it (it is
  part of the §3 "precise instrument" feel and costs nothing when disabled).

### D-032 — No analytics or third-party scripts

- **Status**: Deferred.
- **Why**: §1.3 keeps the surface minimal and §3.2 bans trend dependencies; a
  privacy-respecting analytics tool can be added later behind a new ADR if it is
  ever needed.
