---
name: add-film
description: Add or update a film on the site (content/films/<slug>.json, its WebP image set, bilingual alt texts, published flag, home page selection, old-address redirect). Use when asked to add a film, change a film's texts, images or watch link, or hide/show a film.
---

# Add or update a film

Field reference: README.md, sections "Films (`content/films/`)" and
"Images (`content/images/`)". Types: `Film` in
`src/app/core/content.models.ts`; required fields: `REQUIRED.films` in
`src/app/core/content-rules.ts`.

## Steps

1. **File.** For a new film, copy the closest existing file in
   `content/films/` (e.g. `content/films/immunity.json` for a documentary) to
   `content/films/<slug>.json`. The slug (lowercase, hyphens, no accents)
   becomes the URL `/fr/films/<slug>/` and `/en/films/<slug>/`.
2. **Required fields:** `title`, `titleLang` (language of the title, e.g.
   `"it"`), `family` (`fiction`, `documentaire` or `impact`), `year`,
   `roles`, `logline`, `watch.mode` (`full`, `trailer`, `external`, `none`),
   `published`, each `credits[]` with its `title` and `items[].name`, and
   each `selections[]` with its `festival`.
   Any `watch.mode` other than `none` also needs `watch.externalUrl` and
   `watch.externalLabel` (at least `fr`), or the build stops: the film page
   offers a way to watch only through that link. `watch.provider` (`vimeo`
   or `youtube`) and `watch.id` identify the video.
   Every translatable text is `{ "fr": "…", "en": "…" }`; French is never
   empty. Use typographic characters (`’`, `« »` in French, `“ ”` in
   English). Unknown facts: `[à compléter : …]` / `[to be completed: …]`.
3. **Images.** Export WebP (quality about 78) to `content/images/films/` as
   `<name>-480.webp`, `<name>-768.webp`, `<name>-1152.webp` (plus a larger
   width such as `-1920` for the main image, listed in `"widths"`).
   Reference the set without the width:
   `"still": { "src": "images/films/<name>.webp", "width": …, "height": …, "alt": { "fr": "…", "en": "…" } }`
   with the size of the largest file. Alt text describes what the picture
   shows, in both languages. Add `"fit": "poster"` for posters,
   `"focus": "x% y%"` to control cropping, `"_source"` to note the origin.
4. **Visibility.** `"published": false` keeps the film entirely off the site
   (no page, no list entry, no image). Same-year order: `"order": 1, 2…`.
5. **Home page.** To feature it, add the slug to `featured.films` in
   `content/pages/home.json` (the first three are shown).
6. **Old address** (optional). If the film had a page on the former site,
   add `{ "from": "/<old-path>", "to": "/fr/films/<slug>/", "seen": "…" }`
   to `tools/redirects.json`. Never for an unpublished film: check-dist
   would find its name in the build.

## Verify

```bash
npm run content                                # validates content/, names the file and field on error
npm start                                      # check /fr/films/<slug>/ and /en/films/<slug>/
SITE_URL=http://localhost:4300 npm run build   # prerenders the film page; check-dist must say ok
```

Check the film page and the films list at 360, 768 and 1280 px, in both
languages. No code change is needed; if a new field is required, add it to
`src/app/core/content.models.ts` (and `src/app/core/content-rules.ts`) first.
