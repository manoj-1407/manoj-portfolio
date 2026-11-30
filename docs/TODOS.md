# TODOs owed by Manoj

Every `TODO(manoj)` placeholder in the codebase, in one place. The spec allows
these during development but requires zero remaining in **published pages**
before handover — and this list is now empty. Nothing here may be guessed:
fabricating facts, metrics, testimonials or client names is banned.

## Resolved

- **LinkedIn profile URL** and **contact email** — set in
  [`content/site.ts`](../content/site.ts) and used by the footer, the résumé
  page and the icon links.
- **Services prices** — the Services page was removed, so the
  `content/services.ts` placeholders no longer exist.
- **Project repository links** — added to `content/projects/*.mdx` (`atlas`,
  `helios`, `jpm-quoter-service`, `retail-intelligence` and the rest).
- **Kubescape / other PR links** — recorded with numbers and links in
  [`content/open-source.ts`](../content/open-source.ts).
- **Résumé PDF** — the site now serves a real PDF (`public/G_Manoj_resume.pdf`),
  previewed and downloadable from `/resume`.

## Optional inputs not yet in the repo

These have no placeholder because the corresponding feature simply omits them
until they are supplied:

- **Deployed web-app URLs + descriptions** — add new `content/projects/*.mdx`
  case studies with `links.live` for anything already shipped.
- **Real testimonials** — the site shows none. Add a testimonials section only
  when real, attributable quotes exist.
- **Professional photo** — add under `public/` and reference it from
  `content/site.ts` / the About page.
- **Domain name** — the site assumes `manojkumar.dev`
  ([`content/site.ts`](../content/site.ts#L23)). If a different domain is
  chosen, update it and `NEXT_PUBLIC_SITE_URL`.

## Verifying the list is empty

Search the source tree (excluding build output) for the sentinel:

```powershell
Get-ChildItem -Recurse -File -Include *.ts,*.tsx,*.mdx |
  Where-Object { $_.FullName -notmatch '\\(node_modules|\.next)\\' } |
  Select-String -Pattern 'TODO\(manoj\)'
```

Expected: no matches.

Two hits in the tree are **not** outstanding content work — they describe how the
sentinel is handled:

- [`content/site.ts`](../content/site.ts#L81) — the `isPlaceholder()` helper.
- [`components/ui/IconLink.tsx`](../components/ui/IconLink.tsx#L13) — the
  comment explaining the placeholder path.
