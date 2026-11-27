# Content

All editable text and image references for the site live here as JSON or
Markdown files. Change the site's wording here, never in the code. The full
guide is in the README at the root of the project; this page covers the
press articles.

## Press articles: let visitors read an article on the site

On the Press page, a press item can open under its row, like a curtain, to
show something to read. Nothing opens until you add an `"article"` block to
the item's file in `content/press/`. Without it, the row stays as it is.

What the block contains decides what visitors see:

| You add                                         | Visitors see                                                                 |
| ----------------------------------------------- | ---------------------------------------------------------------------------- |
| `"summary"` only                                | Your short text (for a TV report, a radio show, a podcast) and the links     |
| `"excerpt"`                                     | A short quotation from the article, between quotation marks, and the links   |
| `"body"` **and** `"reproduction": "authorised"` | The whole article, with its images, a line thanking the publisher, the links |

Never type a text you do not have. If an item has nothing real to show, do
not add the block.

### Example: a summary (TV, radio, podcast)

```json
"article": {
  "medium": "tv",
  "date": "2025-06-12",
  "duration": "2:40",
  "summary": {
    "fr": "One to three sentences, in your own words, in French.",
    "en": "The same in English."
  }
}
```

### Example: an excerpt

```json
"article": {
  "medium": "print",
  "title": "The article's own title, as published",
  "date": "2015-03-12",
  "author": "Name of the journalist",
  "summary": { "fr": "…", "en": "…" },
  "excerpt": ["A short quotation, without the outer quotation marks."]
}
```

### Example: a full text (only with the publisher's written permission)

```json
"article": {
  "medium": "print",
  "title": "…",
  "date": "2019-03-01",
  "author": "…",
  "summary": { "fr": "…", "en": "…" },
  "body": ["First paragraph.", "Second paragraph."],
  "reproduction": "authorised",
  "_rights": "Who gave permission, and when (never shown on the site)",
  "images": [
    {
      "src": "images/press/my-photo.webp",
      "width": 1152,
      "height": 768,
      "alt": { "fr": "What the photo shows.", "en": "What the photo shows." },
      "caption": { "fr": "Optional caption", "en": "Optional caption" },
      "credit": "Photographer's name",
      "afterParagraph": 1
    }
  ]
}
```

### The fields

- `"medium"` (required): `print`, `online`, `tv`, `radio` or `podcast`. It
  chooses the wording of the link to the original ("Lire l’article dans …",
  "Voir le reportage sur …", "Écouter l’émission sur …", "Écouter le podcast
  sur …").
- `"title"`, `"excerpt"`, `"body"`: written in the article's own language
  (`"articleLang"` of the item), exactly as published, never translated.
  `"title"` is required with an excerpt or a full text. In `"body"` (and in
  `"summary"`), a film title can be put between asterisks: `*Immunity*`.
- `"summary"`: your own words, in French **and** English, 1 to 3 sentences,
  300 characters at most. When the article is in the page's language, a
  summary is only shown for a TV report, radio show or podcast (otherwise it
  would repeat the text).
- `"excerpt"`: 1 or 2 paragraphs, 450 characters at most in total.
- `"date"`: `"2015-03-12"`, or `"2015-03"` for a month. Shown as "12 mars
  2015" / "12 March 2015".
- `"author"`: the name only, without "Par".
- `"duration"`: for a report or a podcast, minutes and seconds, `"2:40"`.
- `"linkLabel"`: `{ "fr": "…", "en": "…" }` to replace the wording of the
  link to the original.
- `"links"`: more links, e.g. the programme's page:
  `[{ "label": { "fr": "…", "en": "…" }, "url": "https://…" }]`.
- The link to the original is the item's `"url"` (or its `"scan"` when there
  is no `"url"`); a link to the film page is added when `"relatedFilm"` names
  a published film.
- `"images"`: only with a full text. Exported like the film images (WebP,
  widths 480, 768 and 1152, see the README); never cropped. `"afterParagraph"`
  places the image after that paragraph (1 = the first); without it, the image
  goes after the last paragraph.

### What the build checks

- A `"body"` without `"reproduction": "authorised"` **stops the build**, and
  the text is never published.
- A missing `"medium"`, a missing title with an excerpt or a full text, a
  summary or link label without both languages, or a date written another
  way or that does not exist (`"2018-02-30"`) also stop the build, with a
  message naming the file.
- Warnings (the site is still built): a summary over 300 characters, an
  excerpt over 450 characters or with more than 2 paragraphs, images without
  a full text (left out), a `"body"` or `"excerpt"` whose paragraphs are all
  empty (left out), an article with nothing to read, an article that
  opens but has no `"url"`, `"scan"` or `"links"`, a date whose year is not
  the item's `"year"`.

### Wording of the panel

The words around the article ("En bref", "Par …", "Fermer l’article", …)
are under `"panel"` in `content/pages/press.json`. The label above a text in
another language ("En italien") is under `"inLanguages"` in
`content/site.json`; add a line there when an article is in a new language.

### Sharing one article

Each item has its own address: `https://saragrimaldi.com/fr/presse#2015-le-monde`
(the file name without `.json`). Opening that address opens the article.
