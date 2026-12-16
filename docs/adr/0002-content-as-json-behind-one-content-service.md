# 0002. Content as JSON files behind one ContentService

- Status: Accepted
- Date: 2026-11-14

## Context

Sara and non-developers must be able to change texts and images without
touching code, every text exists in French and English, and some content
(unpublished films, a hidden second contact, team notes) must stay in the
repository without ever reaching the public site. A Git-based CMS may be
added later.

## Decision

- All wording and image references live in `content/` as JSON files: one
  file per page (`content/pages/`), one file per entry in each collection
  (`content/films/`, `content/press/`, `content/in-development/`,
  `content/organisations/`), plus `content/site.json`. Translatable fields
  are `{ "fr": …, "en": … }`.
- `tools/build-content.mjs` validates the files against
  `src/app/core/content-rules.ts`, strips everything private
  (`"published": false`, `"show": false`, every key starting with `_`), bundles collections and
  writes the public copy to `.generated/content/`, the only content that is
  published.
- The app reads content only through `ContentService`
  (`src/app/core/content.service.ts`), which returns signals already
  resolved to the current language. Components contain no copy.
- `tools/check-dist.mjs` fails the build if anything private is found in the
  output.

## Consequences

- Editing content is editing JSON in Git; a broken file stops the build with
  a message naming the file and field.
- The layout (one plain file per entry, file name as slug, images in
  `content/images/`) is what Git-based CMSs such as Decap or TinaCMS expect,
  so one can be added later without changing the app.
- Every new field needs three changes: the content file, its type in
  `src/app/core/content.models.ts`, and its rule in `src/app/core/content-rules.ts` if
  required.
- The app fetches the JSON both while prerendering and in the browser, so
  the published HTML and `content/` folder always come from the same build.
