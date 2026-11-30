# TODOs owed by Manoj

Every `TODO(manoj)` placeholder in the codebase, in one place. Spec §0.4 allows
these during development but §10 requires zero remaining in **published pages**
before handover — so resolving everything here is the final content task.

Nothing on this list can be guessed: §0.5 forbids inventing facts, metrics,
testimonials or client names.

## How to resolve them

| # | What is needed | Where it goes |
|---|---|---|
| 1 | LinkedIn profile URL | [`content/site.ts`](../content/site.ts#L82-L83) — replace `"TODO(manoj)"` in the LinkedIn entry |
| 2 | Contact email address | [`content/site.ts`](../content/site.ts#L84-L85) — replace with a `mailto:` value in the Email entry |
| 3 | Launch Site price | [`content/services.ts`](../content/services.ts#L32) — set `price` |
| 4 | Bug Hunt price / rate | [`content/services.ts`](../content/services.ts#L46) — set `price` |
| 5 | Backend / API Build price | [`content/services.ts`](../content/services.ts#L61) — set `price` |
| 6 | Automation price | [`content/services.ts`](../content/services.ts#L75) — set `price` |
| 7 | Contract hourly / retainer rate | [`content/services.ts`](../content/services.ts#L89) — set `price` |
| 8 | Atlas repository link | [`content/projects/atlas.mdx`](../content/projects/atlas.mdx#L91) — add `links.repo` in frontmatter, then delete the pending note |
| 9 | Helios repository / live links | [`content/projects/helios.mdx`](../content/projects/helios.mdx#L105) — add `links.repo`/`links.live`, then delete the pending note |
| 10 | JPM Quoter Service repository link | [`content/projects/jpm-quoter-service.mdx`](../content/projects/jpm-quoter-service.mdx#L86) — add `links.repo`, then delete the pending note |
| 11 | Retail Intelligence repository link | [`content/projects/retail-intelligence.mdx`](../content/projects/retail-intelligence.mdx#L85) — add `links.repo`, then delete the pending note |

Once each `price` is set, the Services page stops showing the
"Priced per project — ask for a quote." fallback and renders the real figure.

## Other handover inputs from the spec (§12.4) not yet in the repo

These are inputs the site is ready to accept but that have no placeholder
because the corresponding feature simply omits them until supplied:

- **Deployed web-app URLs + descriptions** (Trajex, Axivo, others) — add as new
  `content/projects/*.mdx` case studies with `links.live`.
- **Résumé PDF decision** — the site ships "résumé as HTML with print-to-PDF"
  (ADR D-024). Confirm this is acceptable; if a fixed PDF is required, export one
  from `/resume` and link it from `content/site.ts`.
- **Real testimonials** — the site shows none (fabricating them is banned). Add
  a testimonials section only when real, attributable quotes exist.
- **Kubescape / other PR links** — add to the matching project's `entries` in
  [`content/open-source.ts`](../content/open-source.ts).
- **Professional photo** — add under `public/` and reference from
  `content/site.ts` / the About page.
- **Domain name** — the site assumes `manojkumar.dev`
  ([`content/site.ts`](../content/site.ts#L25)). If a different domain is chosen,
  update it and `NEXT_PUBLIC_SITE_URL`.

## Verifying the list is empty

Search the source tree (excluding build output) for the sentinel:

```powershell
Get-ChildItem -Recurse -File -Include *.ts,*.tsx,*.mdx |
  Where-Object { $_.FullName -notmatch '\\(node_modules|\.next)\\' } |
  Select-String -Pattern 'TODO\(manoj\)'
```

Expected after handover: no matches.

Two hits in the current tree are **not** outstanding content work:

- [`content/site.ts`](../content/site.ts#L6) and the comment at line 17 — sentinel
  documentation, not a placeholder.
- [`components/ui/IconLink.tsx`](../components/ui/IconLink.tsx#L13) — a code
  comment describing how the sentinel is handled.
