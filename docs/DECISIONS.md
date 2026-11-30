# Decisions

Architecture Decision Records for the portfolio site. Spec §0.7 requires every
dependency to be justified here (what, why, alternative rejected), and §9
requires a new ADR for anything that extends beyond §2 of `PORTFOLIO_SPEC.md`.

Status values: **Accepted** (in use), **Deferred** (deliberately not built),
**Superseded** (removed from the build; kept so cross-references stay valid).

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

- **What**: `zod@^4.6.7` in `lib/content/schema.ts`.
- **Why**: Validates the build-time content tree (§8) — a bad file throws with
  its path instead of rendering `undefined`.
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
  linking into posts (§2 `/thoughts/[slug]`).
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

The first build shipped a contact form backed by Postgres, Resend and Upstash
rate limiting. That entire surface was removed when the site became a static,
file-rendered portfolio: there are no runtime APIs, no stored data and no
secrets. The ADRs keep their original numbers so cross-references from the other
docs stay valid, but each is **Superseded**.

- **D-012 — Postgres (Neon) + Drizzle ORM.** Removed: the site stores no data.
  The `lib/db/*` client, `drizzle/` migrations and `drizzle-kit` are gone.
- **D-013 — Resend for transactional email.** Removed: the site is front-end
  only, so there is nothing to notify.
- **D-014 — `@upstash/ratelimit` sliding window.** Removed with the endpoint it
  protected.
- **D-015 — In-memory rate-limit fallback.** Removed with D-014.
- **D-016 — Live GitHub contribution counts.** Removed: the verified counts now
  live in `content/open-source.ts` (`openSourceStats`) and are maintained by
  hand instead of fetched at runtime.
- **D-017 — Hash IPs, never store them raw.** Removed: no request IP is ever
  collected.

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
- **Why**: A consistent, tree-shakeable stroke icon set for arrows, theme and
  nav affordances, matching the thin-line editorial style.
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

- **What**: `next.config.ts` sets `default-src 'self'`, `script-src 'self'
  'unsafe-inline'` (plus `'unsafe-eval'` in development only), `style-src 'self'
  'unsafe-inline'`, `frame-ancestors 'self'`, `object-src 'self'` (so the résumé
  page can embed its own PDF), `base-uri 'self'`, `form-action 'self'`. The
  theme bootstrap lives in `public/theme-init.js` and is loaded with
  `next/script` `strategy="beforeInteractive"` instead of an inline `<script>`.
- **Why**: A per-request nonce forces every page to be dynamically rendered
  (breaking static generation and CDN caching) and needs middleware to thread the
  nonce through Next's inline hydration scripts. Keeping the bootstrap in a
  same-origin file lets the policy stay **origin-locked** with no `unsafe-eval`
  in production and no third-party script origin, which is the real win.
  `'unsafe-inline'` is retained because Next injects its own inline bootstrap for
  hydration. This is the trade-off the spec's §4 explicitly names ("CSP without
  nonce").
- **Alternative rejected**: Nonce-based CSP (dynamic rendering cost for a static
  content site), hash-based CSP (Next's inline scripts change per build),
  skipping CSP (cheap defence-in-depth regardless).

### D-024 — Résumé as a committed PDF, previewed in-page

- **What**: `/resume` embeds `public/G_Manoj_resume.pdf` in an `<object>` and
  offers a real download (`download="G_Manoj_Resume.pdf"`) plus an "Open in new
  tab" link.
- **Why**: The owner supplies a single PDF as the canonical résumé, so the page
  previews and downloads exactly that file — there is one artefact to maintain,
  and the PDF itself carries the selectable text. CSP `object-src 'self'` and
  `X-Frame-Options: SAMEORIGIN` permit the same-origin embed.
- **Alternative rejected**: A hand-built HTML résumé with print-to-PDF (a second
  source of truth that drifts from the PDF), linking the PDF without a preview
  (worse for a visitor who just wants to read it).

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
- **Why**: §5 asks for unit tests of the pure logic (anchor/slug helpers, link
  safety, SEO metadata, formatting). Vitest reuses the Vite/esbuild pipeline
  already present for Tailwind, so there is no second compiler.
- **Alternative rejected**: Jest (a separate transform config and slower cold
  start for the same coverage).

### D-027 — Playwright + axe-core for E2E and accessibility

- **What**: `@playwright/test@^1.65.1`, `@axe-core/playwright@^4.14.1`, five
  projects (`desktop-chromium`, `desktop-firefox`, `desktop-webkit`,
  `mobile-chromium`, `tablet-chromium`).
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

- **Status**: Superseded.
- **What/Why**: Removed with the database (D-012). `drizzle-kit`, the
  `db:generate` / `db:migrate` / `db:push` scripts and the
  `@esbuild-kit/core-utils` esbuild override it required are all gone.

---

## Deferred

### D-031 — Custom cursor is decorative, not a feature

- **What**: `components/cursor/CustomCursor.tsx` renders only for fine pointers
  and is disabled under `prefers-reduced-motion`; it hides the native cursor
  (via `body[data-custom-cursor="true"]`) only while it is active and falls back
  to the native cursor otherwise.
- **Why**: §3 allows restrained craft details; this one is opt-out-safe and adds
  no dependency.
- **Alternative rejected**: A cursor library (unnecessary JS), removing it (it is
  part of the §3 "precise instrument" feel and costs nothing when disabled).

### D-032 — No analytics or third-party scripts

- **Status**: Deferred.
- **Why**: §1.3 keeps the surface minimal and §3.2 bans trend dependencies; a
  privacy-respecting analytics tool can be added later behind a new ADR if it is
  ever needed.
