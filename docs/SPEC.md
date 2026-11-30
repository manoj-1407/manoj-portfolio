# Specification (distilled)

The authoritative source is [`../PORTFOLIO_SPEC.md`](../PORTFOLIO_SPEC.md)
("Portfolio Website: SDLC Specification"). This file is the in-repo summary so
the product intent travels with the code. Where the two disagree, the original
wins; this page just records what was built and the acceptance criteria used to
judge it.

Owner: **G. Manoj Kumar** (GitHub [`manoj-1407`](https://github.com/manoj-1407)).
Repository root: `manoj-portfolio`.

---

## 1. Purpose

Convert visitors (clients, recruiters, open-source maintainers) into contacts.
Secondary: a long-lived home for projects, writing, research and the résumé.

### Goals (ranked)

1. Convert a visitor into a contact within 60 seconds.
2. Prove capability with verifiable evidence (merged PRs, repos, live apps,
   tests).
3. Be maintainable by one person; content editable without touching components.
4. Stay valid for 5+ years — no trend-dependent design, minimal dependencies.

### Non-goals (v1)

User accounts, comments, payments, a CMS dashboard, multi-language.

---

## 2. Routes

| Route | Purpose |
|---|---|
| `/` | Home — positioning, proof, selected work, latest writing |
| `/work` | Project index |
| `/work/[slug]` | Case study (problem, constraints, architecture, decisions, results, links) |
| `/open-source` | Contribution ledger by project, with PR links |
| `/writing` | Notes, posts, research, hypotheses |
| `/writing/[slug]` | Post (MDX) |
| `/about` | Story + education/career timeline |
| `/services` | What I do, packages, process, rates policy |
| `/resume` | In-page résumé + print-to-PDF download |
| `/contact` | Form + direct links |
| `/now` | Current focus (updated monthly) |
| `/404`, `/sitemap.xml`, `/robots.txt`, `/rss.xml` | Standard site files |
| `/api/contact`, `/api/health`, `/api/github/stats` | Contact submission, health probe, contribution counts |

Global affordances: sticky minimal header, footer, light/dark/system theme
toggle, and a `Ctrl+K` command palette for navigation.

---

## 3. Design intent

"Engineering notebook meets editorial magazine." Calm, typographic and
evidence-led — a precise instrument, matching the backend and distributed-systems
positioning.

**Banned** (the "AI slop" list): purple/blue gradient heroes, glassmorphism, neon
glows, "passionate developer" hero copy, emoji bullets, stock illustrations,
floating 3D blobs, identical rounded-card grids, skill bars, tag clouds, parallax
overuse, scroll-jacking, autoplaying sound.

Colour tokens and typography are defined in
[`styles/tokens.css`](../styles/tokens.css) and described in
[`ARCHITECTURE.md`](./ARCHITECTURE.md) §5.

---

## 4. Content model

All content is file-based MDX/TypeScript under `content/`, validated at build
time with Zod (§8 of the original spec, ADR D-005/D-008). Adding content is a
file change — no component edits. See
[`RUNBOOK.md`](./RUNBOOK.md) §1 for the frontmatter of each content type.

---

## 5. Acceptance criteria

- Every §2 route is live.
- Responsive and correct at **375 / 768 / 1280 / 1920** px.
- Light **and** dark themes pass **WCAG 2.1 AA** (axe: WCAG 2.0/2.1/2.2 A + AA).
- The contact form works end to end, including email delivery.
- The résumé is downloadable.
- Lighthouse (mobile): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95,
  SEO ≥ 95; LCP < 2.0s, CLS < 0.05, INP < 200ms.
- Zero console errors; zero broken links (CI link check).
- `README`, `ARCHITECTURE` and `RUNBOOK` written.
- Zero `TODO(manoj)` placeholders left in published pages.

---

## 6. Phases

| Phase | Contents | Exit |
|---|---|---|
| **0 — Setup** | Repo, toolchain, tokens, CI skeleton | Lint/type/test/build green |
| **1 — Core** | All §2 routes, content model, contact API, deploy | Acceptance criteria met on the live URL |
| **2 — Distinction** | Signature elements (Raft SVG), editorial polish, motion | Behaviour verified in E2E |
| **3 — Extensions** | Only via a new ADR (D-032 lists deliberate omissions) | — |

Work proceeds in phase order; a phase is not started before the previous phase's
exit criteria pass (original §0.2).

---

## 7. Content still owed by Manoj

The remaining inputs are tracked in [`TODOS.md`](./TODOS.md). Nothing outside
the spec or the résumé may be invented (§0.5): no fabricated metrics,
testimonials or client names.

---

## 8. Handover items

- **Deploy**: the production deploy, domain purchase and DNS are the owner's
  actions — see [`RUNBOOK.md`](./RUNBOOK.md) §3.
- **Secrets**: set the §4 variables in Vercel.
- **Placeholders**: resolve every `TODO(manoj)` in [`TODOS.md`](./TODOS.md).
