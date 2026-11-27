# Test items (never published)

Fictional entries used to see and test every kind of press article panel
(design system, 8.17) while none of the real press items has an article
yet. Every text here is invented test copy ("lorem ipsum", "di prova",
"témoin"); none of it describes a real article.

- `press/`: one item per case: a full text with images (`test-full-text`),
  an excerpt (`test-excerpt`), a broadcast summary (`test-broadcast`), a
  podcast in another language (`test-podcast`) and an article with nothing
  to read, which does not open (`test-nothing-to-read`).
- `organisations/`: a fictional publication that borrows an existing logo
  file, only to show an opening row with a logo.

How they are kept off the website:

- They are added to the site only by `npm start -- --fixtures` (development
  server on your computer). `npm start`, `npm test` and `npm run build`
  never read this folder.
- `tools/build-content.mjs --production --fixtures` stops with an error.
- After every production build, `tools/check-dist.mjs` searches the
  published files for every text of this folder and stops the deployment if
  it finds one.
- The unit tests read these files directly (`src/app/app.spec.ts`).
