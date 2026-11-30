# Runbook

Operating manual for `manoj-portfolio`. Covers local development, adding content
and rolling back a deploy. Commands are shown for **PowerShell on Windows**, the
environment the site was built in.

The site is fully static: every page is rendered from files at build time. There
is no database, email service, rate limiter or API key anywhere in the build, so
there are no secrets to rotate and no stored data to back up.

---

## 0. Local development

```powershell
cd D:\manoj-portfolio
npm install
npm run dev            # http://localhost:3000
```

Quality gates (run before every commit; CI runs the same):

```powershell
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run format:check   # Prettier
npm run test           # Vitest unit tests
npm run build          # production build (also validates all content)
npm run test:e2e       # Playwright (needs the build; starts `npm run start`)
```

Nothing to configure — there is no `.env` file to fill in.

---

## 1. Adding content

Content lives in `content/**` and is validated by Zod at build time (D-005,
D-008). A malformed file fails `npm run build` with the file path — fix the
frontmatter until the build passes. No component edits are ever needed.

### 1.1 Add a project (case study)

1. Create `content/projects/<slug>.mdx` (the filename is the URL slug, so
   `/work/<slug>`).
2. Add frontmatter matching `projectFrontmatterSchema` (see
   [`lib/content/schema.ts`](../lib/content/schema.ts)):

   ```yaml
   ---
   title: "Helios"
   summary: "One-line summary shown in the work index."
   abstract: "A longer abstract shown at the top of the case study."
   stack: ["Go", "PostgreSQL", "Kubernetes"]
   role: "Backend engineer"
   year: 2025
   status: "built"          # live | built | in-progress | archived | private
   featured: true           # appears on the home page
   order: 10                # lower sorts first in /work
   links:
     repo: "https://github.com/manoj-1407/..."   # optional
     live: "https://..."                          # optional
   metrics:                 # optional; VERIFIABLE numbers only
     - label: "p99 latency"
       value: "-42%"
   ---
   ```

3. Write the body in MDX (problem → constraints → architecture → decisions →
   results → links). Use fenced code blocks with a language tag; browsers
   without it still render, and every `<pre>` is keyboard focusable.
4. Run `npm run build`. Then `npm run test:e2e` to confirm the new route renders
   and passes axe.

### 1.2 Add a post (thoughts)

1. Create `content/writing/<slug>.mdx` — served at `/thoughts/<slug>` (the
   folder keeps its historical `writing/` name).
2. Frontmatter per `writingFrontmatterSchema`:

   ```yaml
   ---
   title: "How I read unfamiliar code"
   date: 2026-10-26        # YYYY-MM-DD, quoted or unquoted
   type: "post"            # note | post | research | hypothesis
   status: "published"     # draft | published (drafts are hidden from lists)
   tags: ["code-reading", "process"]
   summary: "A short summary for the index and RSS."
   ---
   ```

   Keep `status: draft` while writing; the loader excludes drafts from
   `/thoughts` and `/rss.xml`.

### 1.3 Add a timeline entry

Edit `content/timeline.ts` and append an entry validated by
`timelineEntrySchema`:

```ts
{ year: "2023", month: "Aug", kind: "education", title: "...", description: "..." }
```

`kind` is one of `education | open-source | project | award | moment` (`moment`
covers informal life entries); `href` is optional and links the entry's heading
to a pull request, repository or search. Entries render on `/about`.

### 1.4 Add an open-source contribution

Edit `content/open-source.ts`. Each project has `entries`, validated by
`openSourceProjectSchema` / `openSourceEntrySchema`; `number` and `url` are
optional — an entry recorded without a PR reference renders without a link. The
headline counts (`mergedPrs`, `repositories`, `kubescapePrs`) live in
`openSourceStats` at the top of the same file.

### 1.5 Update `/now` and the site copy

- `/now` copy: `content/now.ts`.
- Identity, positioning, availability, nav and links: `content/site.ts`.

---

## 2. Deploy

The site deploys to Vercel from `main` (D-001). The build is fully static and
needs no secrets.

1. **Import the repository** in Vercel. Next.js is auto-detected; build is
   `npm run build`, output is handled by the platform.
2. **Point the domain** and confirm the `www` → apex redirect from
   `next.config.ts` works.
3. **Verify**: load `/`, `/work`, `/open-source`, `/thoughts`, `/about` and
   `/resume`, and download the résumé PDF from `/resume`.

Set `NEXT_PUBLIC_SITE_URL` (optional) only if the site moves off
`https://manojkumar.dev`; it is read at build time for canonical URLs and the
sitemap.

### Roll back a deploy

- **Vercel**: Project → Deployments → pick the last good deployment →
  **Promote to Production** (instant, no rebuild). Alternatively
  `vercel rollback <deployment-url>`.
- There is nothing stateful to roll back: the build has no database, and every
  page is regenerated from git.
- After rolling back, re-run the verification checks in §2.

---

## 3. Routine maintenance

- **Monthly**: refresh `/now` (`content/now.ts`) and the open-source numbers in
  `content/open-source.ts` if they changed.
- **Quarterly**: `npm outdated` → update dependencies one at a time with the §0
  gates; re-check the Lighthouse budgets.
- **Whenever content changes**: CI's lychee job fails on a broken link, and the
  Playwright axe suite fails on a new accessibility violation — treat both as
  blockers, not warnings.

---

## 4. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Build fails with "Invalid content in …" | Frontmatter does not match the Zod schema | Read the error path and fix the field (§1) |
| Lychee link check fails in CI | A URL in `content/**` or `docs/**` has moved | Update or remove the link, or add it to the ignore list |
| Theme flashes before hydration | `public/theme-init.js` not loaded by `app/layout.tsx` | Confirm the `beforeInteractive` script tag is present (D-023) |
| Résumé PDF won't embed on `/resume` | CSP `object-src` or `X-Frame-Options` changed | Restore `object-src 'self'` / `SAMEORIGIN` in `next.config.ts` |
| E2E "Please run npx playwright install" | Browser binary missing (e.g. WebKit) | `npx playwright install --with-deps` |
