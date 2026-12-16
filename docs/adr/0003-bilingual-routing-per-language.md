# 0003. Bilingual routing with one URL tree per language

- Status: Accepted
- Date: 2026-11-14

## Context

The site is in French (main language) and English. Every page must exist in
both, be indexed separately, link to its translation, and keep readable,
translated addresses (`/fr/presse/`, `/en/press/`). Angular's built-in i18n
builds one application per locale, with texts in XLIFF files, which does
not fit content stored as JSON and edited by non-developers.

## Decision

- One application, two route trees: `/fr/…` and `/en/…`, generated from
  `PAGE_PATHS` in `src/app/core/site-routes.ts`, the single place where each
  page's URL segment per language is defined. Each route carries
  `{ lang, page }` as data.
- The current language comes from the URL (`CurrentRouteService`,
  `src/app/core/current-route.ts`); `ContentService` resolves `{ fr, en }`
  fields to it. The language switcher links to the same page in the other
  language.
- The root `/` redirects to `/fr/` (the router's `{ path: '', redirectTo:
DEFAULT_LANG }` in `src/app/core/site-routes.ts`, prerendered;
  `tools/spa-fallback.mjs` adds the trailing slash); old
  addresses redirect to the French pages.
- `SeoService` sets `lang`, canonical, `hreflang` alternates and
  `x-default` (French) on every page.

## Consequences

- Both languages are prerendered as separate HTML pages with correct
  language metadata.
- An English text left empty falls back to French, so a page never shows
  a blank.
- Adding a third language means at least adding it to `LANGS` in
  `src/app/core/content-rules.ts`, a segment per page in `PAGE_PATHS`, and
  the texts in every content file.
