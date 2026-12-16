---
name: add-press-item
description: Add or update a press item (content/press/<year>-<outlet>.json), its optional article panel, the outlet's logo in content/organisations, and a redirect from an old address in tools/redirects.json. Use when asked to add press coverage, an article excerpt or summary, a media logo, or an old URL that should lead to the press page.
---

# Add or update a press item

Field reference: README.md, "Other content" → "Press item" and "Press
articles"; the article block is documented in `content/README.md`. Types:
`PressItem` in `src/app/core/content.models.ts`; required fields:
`REQUIRED.press` and `PRESS_LIMITS` in `src/app/core/content-rules.ts`.

## Steps

1. **File.** Create `content/press/<year>-<outlet>.json` (copy
   `content/press/2015-le-monde.json`). The file name is the item's slug and
   its anchor: `/fr/presse/#<year>-<outlet>`.
2. **Required fields:** `publication`, `year`, `country` (`{ fr, en }`),
   `articleLang` (one of `articleLanguages` in `content/site.json`; add the
   code there, and its label under `inLanguages`, for a new language),
   `description` (`{ fr, en }`, film titles between `*asterisks*`).
   Optional: `relatedFilm` (slug of a film in `content/films/`), `url`,
   `order` (same-year order).
3. **Article panel (optional).** Add an `"article"` block only with real
   material: `summary` (own words, FR and EN, ≤ 300 characters), `excerpt`
   (≤ 2 paragraphs, ≤ 450 characters, in the article's language, never
   translated) or `body` **only** with `"reproduction": "authorised"` and a
   `_rights` note. `medium` is required (`print`, `online`, `tv`, `radio`,
   `podcast`). `title` (the article's own title) is required with an
   `excerpt` or a `body`. Never invent article text.
4. **Logo.** The row shows the logo of the organisation whose `name` (or one
   of its `aliases`) matches `publication`. For a new outlet, add
   `content/organisations/<name>.json` with `name`, `kind: "press"`,
   `order`, `home`, and optionally `logo` (file in `content/images/logos/`,
   pixel `size`, alt text). Without a logo the name is set in type.
5. **Old address (optional).** To send a former URL to this item, add to
   `tools/redirects.json`:
   `{ "from": "/<old-path>", "to": "/fr/presse/#<year>-<outlet>", "seen": "where it was found" }`.
   `to` must be a built page (with its language) or a known press slug;
   `from` must not replace a real page. Every entry but the last ends with
   a comma.

## Verify

```bash
npm run content                                # validation errors name the file and field
node --test tools/redirects.test.mjs           # if tools/redirects.json changed
npm start -- --fixtures                        # compare with the test items in tools/fixtures/
SITE_URL=http://localhost:4300 npm run build   # redirects.mjs + check-dist must pass
```

Open `/fr/presse/` and `/en/press/`: the row, the language tag when
`articleLang` differs from the page, the panel (keyboard: Enter on the row button
opens it and focus stays on the button; Escape or the close button closes
it and returns focus to the button), at 360, 768 and 1280 px.
