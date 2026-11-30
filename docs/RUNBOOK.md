# Runbook

Operating manual for `manoj-portfolio`. Spec §7 requires this file to cover
adding content, rotating secrets, rolling back a deploy and restoring the
database. Commands are shown for **PowerShell on Windows**, the environment the
site was built in.

---

## 0. Local development

```powershell
cd D:\manoj-portfolio
npm install
npm run dev            # http://localhost:3000
```

Quality gates (run before every commit; CI runs the same, §5):

```powershell
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run format:check   # Prettier
npm run test           # Vitest unit tests
npm run build          # production build (also validates all content)
npm run test:e2e       # Playwright (needs the build; starts `npm run start`)
```

The contact form works locally without any secrets: with no Resend or database
configured it logs the submission and still returns `201`. To exercise the full
path, copy `.env.example` to `.env.local` and fill in the values (§4).

---

## 1. Adding content

Content lives in `content/**` and is validated by Zod at build time (§8,
D-005/D-008). A malformed file fails `npm run build` with the file path — fix
the frontmatter until the build passes. No component edits are ever needed.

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
   category: ["Backend"]    # Backend | Distributed | Tooling | Full-stack
   featured: true           # appears on the home page
   order: 10                # lower sorts first in /work
   links:
     repo: "https://github.com/manoj-1407/..."   # optional
     live: "https://..."                          # optional
   metrics:                 # optional; VERIFIABLE numbers only (§0.5)
     - label: "p99 latency"
       value: "-42%"
   ---
   ```

3. Write the body in MDX (problem → constraints → architecture → decisions →
   results → links). Use fenced code blocks with a language tag; browsers without
   it still render, and every `<pre>` is keyboard focusable.
4. Run `npm run build`. Then `npm run test:e2e` to confirm the new route renders
   and passes axe.

### 1.2 Add a post (writing)

1. Create `content/writing/<slug>.mdx` — `/writing/<slug>`.
2. Frontmatter per `writingFrontmatterSchema`:

   ```yaml
   ---
   title: "How I read unfamiliar code"
   date: 2026-02-14        # YYYY-MM-DD, quoted or unquoted
   type: "post"            # note | post | research | hypothesis
   status: "published"     # draft | published (drafts are hidden from lists)
   tags: ["code-reading", "process"]
   summary: "A short summary for the index and RSS."
   ---
   ```

   Keep `status: draft` while writing; the loader excludes drafts from
   `/writing` and `/rss.xml`.

### 1.3 Add a timeline entry

Edit `content/timeline.ts` and append an entry validated by
`timelineEntrySchema`:

```ts
{ year: "2023", month: "Aug", kind: "education", title: "...", description: "..." }
```

`kind` is one of `education | open-source | project | award`; `href` is optional.
Entries render on `/about` and feed the résumé.

### 1.4 Add an open-source contribution

Edit `content/open-source.ts`. Each project has `entries`, validated by
`openSourceProjectSchema` / `openSourceEntrySchema`; `number` and `url` are
optional (a contribution recorded without a PR link renders without a link).

### 1.5 Update `/now` and the open-source headline numbers

- `/now` copy: `content/now.ts`.
- Identity, nav, links and the proof line: `content/site.ts`.
- Services and packages: `content/services.ts`.

---

## 2. Health and diagnostics

`GET /api/health` returns:

```json
{ "status": "ok", "checks": { "app": "ok", "database": "ok", "email": "configured", "rateLimit": "upstash" } }
```

- `database`: `ok` | `error` | `not-configured` (`DATABASE_URL` unset).
- `email`: `configured` | `not-configured`.
- `rateLimit`: `upstash` | `memory` (see D-015).

In production, missing Postgres, Resend or Upstash configuration is degraded;
the endpoint returns `503`. In local development and CI, unset optional
services do not make health checks fail.

---

## 3. Deploy

The site deploys to Vercel from `main` (D-001).

1. **Import the repository** in Vercel. Next.js is auto-detected; build is
   `npm run build`, output is handled by the platform.
2. **Provision dependencies**:
   - Postgres: create a Neon project, copy the pooled connection string.
   - Resend: create an API key and verify the sending domain.
   - Upstash: create a Redis database, copy the REST URL and token.
3. **Set environment variables** (Production, Preview, Development) — see §4.
4. **Run the database migration once** against the production database:

   ```powershell
   $env:DATABASE_URL = "<neon-pooled-url>"
   npm run db:migrate
   ```

   (`db:generate` writes new SQL if the schema changed; `db:push` is for
   development only.)
5. **Point the domain** and confirm the `www` → apex redirect from
   `next.config.ts` works.
6. **Verify**: load `/`, `/contact`, `/api/health` (expect `ok`/`upstash`), send a
   test message and confirm it lands in the inbox and the `contact_messages`
   table, and download the résumé PDF from `/resume`.

### Roll back a deploy

- **Vercel**: Project → Deployments → pick the last good deployment →
  **Promote to Production** (instant, no rebuild). Alternatively
  `vercel rollback <deployment-url>`.
- **Roll back the database** only if the promotion alone is not enough: restore
  from a Neon branch/PITR (§5) — but note **migrations are forward-only**; if an
  older build needs an older schema, restore the database to a point before the
  migration.
- After rolling back, re-run the smoke checks in §3.6 and check `/api/health`.

---

## 4. Secrets

All secrets live in `.env.local` (git-ignored; `.env.example` is committed as the
template). Deploy values are set in the Vercel dashboard.

| Variable | Purpose | Required |
|---|---|---|
| `DATABASE_URL` | Postgres (Neon) connection string | For storing messages |
| `RESEND_API_KEY` | Resend API key | For email delivery |
| `CONTACT_TO_EMAIL` | Where notifications are sent | For email delivery |
| `CONTACT_FROM_EMAIL` | Verified sender (defaults to `portfolio@resend.dev`) | Optional |
| `UPSTASH_REDIS_REST_URL` | Upstash REST URL | For durable rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash REST token | For durable rate limiting |
| `IP_HASH_SALT` | Salt for hashing visitor IPs | Recommended in production |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL | Recommended in production |
| `GITHUB_TOKEN` | GitHub PAT for live contribution counts | Optional |
| `GITHUB_USERNAME` | GitHub username (`manoj-1407`) for the live lookup | Optional |

Every optional dependency degrades gracefully: unset email → logged only, unset
Upstash → in-memory limiter, unset GitHub → static counts, unset salt → limiter
keys on `"anonymous"`.

### Rotate a secret

1. **Email (Resend)**: create a new key in Resend → set `RESEND_API_KEY` in
   Vercel → redeploy → send a test message → revoke the old key.
2. **Database**: in Neon, rotate the role password (or create a new role) → update
   `DATABASE_URL` in Vercel → redeploy → check `/api/health` shows
   `database: "ok"`.
3. **Upstash**: create a new token in the Upstash console → update
   `UPSTASH_REDIS_REST_TOKEN` → redeploy → confirm `/api/health` reports
   `rateLimit: "upstash"` → revoke the old token.
4. **IP salt**: generate a new value (`openssl rand -hex 32`), update
   `IP_HASH_SALT`, redeploy. Existing buckets are abandoned — acceptable, since
   the limiter is a coarse guard.
5. **GitHub token**: create a replacement PAT → update `GITHUB_TOKEN` →
   redeploy → confirm the homepage shows `source: "github"` figures → revoke the
   old PAT.

After any rotation: check `/api/health`, send one contact message end to end, and
look for errors in the Vercel function logs.

---

## 5. Database backup and restore

Neon keeps continuous backups; use **point-in-time restore** (PITR) for recovery.

### Routine backup before a risky change

```powershell
pg_dump "$env:DATABASE_URL" --format=plain --no-owner --file=backup-contact-messages.sql
```

### Restore

1. **Preferred — Neon PITR**: in the Neon console choose the branch → **Restore**
   → pick a timestamp before the incident. This creates a new branch/endpoint;
   point `DATABASE_URL` at it if you are not restoring in place.
2. **From a dump**:

   ```powershell
   psql "$env:DATABASE_URL" --file=backup-contact-messages.sql
   ```

3. **Re-apply schema if needed** (fresh database):

   ```powershell
   npm run db:migrate
   ```

After restoring: check `/api/health` (`database: "ok"`) and spot-check
`contact_messages` for recent rows.

The `contact_messages` table is the only durable app data; everything else is
regenerated from git.

---

## 6. Routine maintenance

- **Monthly**: refresh `/now` (`content/now.ts`) and the open-source numbers in
  `content/site.ts` / `content/open-source.ts` if they changed.
- **Quarterly**: `npm outdated` → update dependencies one at a time with the
  §0.3 gates; re-check the Lighthouse budgets.
- **Yearly**: review `lib/github/stats.ts` `staticStats()` so the fallback number
  never regresses below reality.
- **Whenever content changes**: CI's lychee job fails on a broken link, and the
  Playwright axe suite fails on a new accessibility violation — treat both as
  blockers, not warnings.

---

## 7. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Build fails with "Invalid content in …" | Frontmatter does not match the Zod schema | Read the error path and fix the field (§1) |
| `/api/health` → `database: "not-configured"` | `DATABASE_URL` unset | Set it, redeploy |
| `/api/health` → `status: "degraded"` in production | A required database, email or rate-limit setting is missing | Set the missing variables from §4 and redeploy |
| Contact message stored but no email | Resend key/recipient unset | Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` |
| Contact returns `429` immediately | Rate-limit bucket exhausted for that key | Wait for the window, or rotate `IP_HASH_SALT` |
| `/api/health` → `rateLimit: "memory"` | Upstash env vars unset | Set them; the memory limiter is per-instance only |
| Homepage contribution count looks stale | GitHub API unreachable → static fallback | Check `GITHUB_TOKEN`/`GITHUB_USERNAME`; the static number is intentional |
| E2E "Please run npx playwright install" | Browser binary missing (e.g. WebKit) | `npx playwright install --with-deps` |
