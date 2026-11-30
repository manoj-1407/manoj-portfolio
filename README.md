# manoj-portfolio

The personal site of **G. Manoj Kumar** — backend and distributed systems
engineer. Built to convert visitors into contacts and to prove capability with
verifiable evidence (merged pull requests, repositories, live apps, tests).

> "Backend and distributed systems engineer. I build things that stay up."
> 30 merged pull requests across 19 open-source repositories, including
> Kubescape, FluxCD, Meshery, Zulip and nushell.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind
CSS v4 with CSS-variable design tokens · MDX content with Zod validation ·
PostgreSQL (Neon) + Drizzle · Resend · Upstash rate limiting · Playwright +
axe-core · Vitest. Every dependency is justified in
[`docs/DECISIONS.md`](docs/DECISIONS.md).

## Quick start

```bash
npm install
npm run dev            # http://localhost:3000
```

No secrets are required to run locally: with no email or database configured the
contact form logs the submission and still returns `201`. To exercise the full
path, copy `.env.example` to `.env.local` and fill in the values.

## Scripts

| Command                                          | What it does                                       |
| ------------------------------------------------ | -------------------------------------------------- |
| `npm run dev`                                    | Development server                                 |
| `npm run build`                                  | Production build (also validates all content)      |
| `npm run start`                                  | Serve the production build                         |
| `npm run lint`                                   | ESLint                                             |
| `npm run typecheck`                              | `tsc --noEmit`                                     |
| `npm run format` / `format:check`                | Prettier write / check                             |
| `npm test`                                       | Vitest unit tests                                  |
| `npm run test:e2e`                               | Playwright E2E + axe accessibility (needs a build) |
| `npm run db:generate` / `db:migrate` / `db:push` | Drizzle migrations                                 |

## Content

Content lives in `content/**` as MDX and TypeScript, validated with Zod at build
time — a malformed file fails the build with its path. Adding a project, post or
timeline entry is a file change; no component edits. The frontmatter for each
content type is documented in [`docs/RUNBOOK.md`](docs/RUNBOOK.md#1-adding-content).

## Documentation

- [`docs/SPEC.md`](docs/SPEC.md) — what the site is for, routes, acceptance criteria
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — how it is built
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — every dependency and design trade-off
- [`docs/RUNBOOK.md`](docs/RUNBOOK.md) — add content, rotate secrets, roll back, restore DB
- [`docs/TODOS.md`](docs/TODOS.md) — content still owed before handover

## Environment

See [`.env.example`](.env.example). Secrets belong in `.env.local` (git-ignored).
`GET /api/health` reports application, database and rate-limit status.

## Testing and CI

`npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` and
`npm run build` run on every push and pull request; `npm run test:e2e` runs the
Playwright suite (Chromium, Firefox and WebKit across desktop, mobile and tablet)
and the axe WCAG 2.0/2.1/2.2 A+AA gate; Lighthouse budgets and a link check run
alongside them. See
[`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Deploy

Deploys to Vercel from `main`. Provision Neon, Resend and Upstash, set the
environment variables, and run `npm run db:migrate` once against the production
database. Full steps, including rollback and database restore, are in
[`docs/RUNBOOK.md`](docs/RUNBOOK.md).

---

Owner: G. Manoj Kumar · GitHub [@manoj-1407](https://github.com/manoj-1407)
