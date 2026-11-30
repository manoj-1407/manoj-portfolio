# manoj-portfolio

The personal site of **G. Manoj Kumar** — a student at Geethanjali College of
Engineering and Technology, and a curious builder who loves to explore. It is a
place to showcase and share: the things I've built, the fixes I've sent
upstream, and the ideas I'm playing with.

> "Curious guy. Loves to explore, take things apart, and see how they work."
> 31 merged pull requests across 19 open-source repositories, including
> Kubescape, FluxCD, Meshery, Zulip and nushell.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind
CSS v4 with CSS-variable design tokens · MDX content with Zod validation ·
Playwright + axe-core · Vitest. Every dependency is justified in
[`docs/DECISIONS.md`](docs/DECISIONS.md).

There is no database, email service or API key anywhere in the build: every page
is rendered from files at build time and shipped as static output.

## Quick start

```bash
npm install
npm run dev            # http://localhost:3000
```

Nothing to configure. Content lives in `content/**` and is validated during
`npm run build`.

## Scripts

| Command                           | What it does                                       |
| --------------------------------- | -------------------------------------------------- |
| `npm run dev`                     | Development server                                 |
| `npm run build`                   | Production build (also validates all content)      |
| `npm run start`                   | Serve the production build                         |
| `npm run lint`                    | ESLint                                             |
| `npm run typecheck`               | `tsc --noEmit`                                     |
| `npm run format` / `format:check` | Prettier write / check                             |
| `npm test`                        | Vitest unit tests                                  |
| `npm run test:e2e`                | Playwright E2E + axe accessibility (needs a build) |

## Content

Content lives in `content/**` as MDX and TypeScript, validated with Zod at build
time — a malformed file fails the build with its path. Adding a project, post or
timeline entry is a file change; no component edits. The frontmatter for each
content type is documented in [`docs/RUNBOOK.md`](docs/RUNBOOK.md#1-adding-content).

## Documentation

- [`docs/SPEC.md`](docs/SPEC.md) — what the site is for, routes, acceptance criteria
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — how it is built
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — every dependency and design trade-off
- [`docs/RUNBOOK.md`](docs/RUNBOOK.md) — add content, roll back, troubleshoot
- [`docs/TODOS.md`](docs/TODOS.md) — content still owed before handover

## Testing and CI

`npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` and
`npm run build` run on every push and pull request; `npm run test:e2e` runs the
Playwright suite (Chromium, Firefox and WebKit across desktop, mobile and tablet)
and the axe WCAG 2.0/2.1/2.2 A+AA gate; Lighthouse budgets and a link check run
alongside them. See
[`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Deploy

Deploys to Vercel from `main`. The build is fully static and needs no secrets;
set `NEXT_PUBLIC_SITE_URL` only if the site moves off `https://manojkumar.dev`.

---

Owner: G. Manoj Kumar · GitHub [@manoj-1407](https://github.com/manoj-1407)
