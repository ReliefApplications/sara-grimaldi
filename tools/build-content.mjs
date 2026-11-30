// Prepares everything the app loads from /content and writes it to
// .generated/content, the only content folder that is published. Runs before `npm start`, `npm run build` and `npm test`.
//
// - Checks every file: valid JSON, required fields present, French text never
//   empty, images described and present in every exported width.
// - Leaves out what must not be public: films with "published": false, any
//   block or list item with "show": false (e.g. the second contact), list items with
//   "published": false (e.g. a section of a legal page), "_note" keys,
//   and the images that only those refer to.
// - Puts a non-breaking space where French typography wants one (before
//   : ; ! ? % » and after «), so a plain space typed in a French text never
//   leaves a colon alone at the start of a line.
// - Bundles each collection (one file per entry) into one JSON array, because
//   a static site cannot list a folder. The file name becomes the "slug".
// - Writes build.json: public address of the site (SITE_URL) and whether
//   search engines must stay away (SITE_NOINDEX).
// - Checks the articles of press items (design system, 8.17): a full text
//   ("body") without "reproduction": "authorised" stops the build and is
//   never published; images without a full text are left out.
// - `--fixtures` (development only, `npm start -- --fixtures`): adds the test
//   items of tools/fixtures/ to the collections, to see every kind of press
//   article panel. A production build refuses it, and tools/check-dist.mjs
//   stops a build in which any fixture text is found.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';
// The rules are shared with the app: one list, read by both.
import {
  FAMILIES,
  IMAGE_FITS,
  IMAGE_WIDTHS,
  INTRO_LIMITS,
  LEGAL_PAGE_IDS,
  OFFER_TITLE_MAX_LETTERS,
  ORGANISATION_KINDS,
  PLACEHOLDER_PATTERN,
  PRESS_LIMITS,
  PRESS_MEDIA,
  PROSE_FIELDS,
  REQUIRED,
  WATCH_MODES,
} from '../src/app/core/content-rules.ts';

const root = join(import.meta.dirname, '..');
const contentDir = join(root, 'content');
const outDir = join(root, '.generated', 'content');
/** Test entries, never published: tools/fixtures/<collection>/<slug>.json */
export const fixturesDir = join(root, 'tools', 'fixtures');

/**
 * A file named relative to /content, as messages print it: "content/press/x.json",
 * or "tools/fixtures/press/x.json" for a test item (read as "../tools/fixtures/…").
 */
export const shownPath = (file) => relative(root, join(contentDir, file)).split(sep).join('/');

// Most recent year first; within the same year, a lower "order" comes first.
const byYearThenOrder = (a, b) =>
  (b.year ?? 0) - (a.year ?? 0) ||
  (a.order ?? Infinity) - (b.order ?? Infinity) ||
  a.slug.localeCompare(b.slug);

// A lower "order" comes first.
const byOrder = (a, b) =>
  (a.order ?? Infinity) - (b.order ?? Infinity) || a.slug.localeCompare(b.slug);

const COLLECTIONS = [
  { name: 'films', sort: byYearThenOrder, keep: (entry) => entry.published === true },
  { name: 'press', sort: byYearThenOrder },
  { name: 'in-development', sort: byOrder },
  { name: 'organisations', sort: byOrder },
];

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isBlank = (value) => typeof value === 'string' && value.trim() === '';
const isEmpty = (value) =>
  value == null ||
  isBlank(value) ||
  (Array.isArray(value) && (value.length === 0 || value.every(isBlank)));
/** Switched off in content: `"show": false` or, for an item of a list, `"published": false`. */
const isHidden = (value) => isObject(value) && (value.show === false || value.published === false);
/** `{ "fr": ..., "en": ... }` */
const isLocalized = (value) =>
  isObject(value) &&
  Object.keys(value).length > 0 &&
  Object.keys(value).every((key) => key === 'fr' || key === 'en');

/** Values found at a path such as "credits[].items[].name" (undefined where missing). */
function valuesAt(value, path) {
  const [head, ...rest] = path;
  if (head === undefined) return [value];
  const list = head.endsWith('[]');
  const child = isObject(value) ? value[list ? head.slice(0, -2) : head] : undefined;
  if (list) {
    // A missing list is fine here; list "a" itself is required by listing "a".
    return Array.isArray(child) ? child.flatMap((item) => valuesAt(item, rest)) : [];
  }
  return valuesAt(child, rest);
}

/**
 * Removes "_note"-style keys and anything switched off with "show": false,
 * whether it is a block or an item of a list.
 */
export function publicCopy(value) {
  if (Array.isArray(value)) return value.filter((item) => !isHidden(item)).map(publicCopy);
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, child]) => !key.startsWith('_') && !isHidden(child))
      .map(([key, child]) => [key, publicCopy(child)]),
  );
}

/** French text with non-breaking spaces before : ; ! ? % » and after «. */
export function frenchSpacing(text) {
  return text.replace(/ +([:;!?%»])/g, '\u00A0$1').replace(/« +/g, '«\u00A0');
}

/** Applies frenchSpacing to every French text (the "fr" side of a translated value). */
export function typeset(value, french = false) {
  if (typeof value === 'string') return french ? frenchSpacing(value) : value;
  if (Array.isArray(value)) return value.map((item) => typeset(item, french));
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, typeset(child, french || key === 'fr')]),
  );
}

/** Files of an image reference: every exported width of a still, or the one file. */
export function imageFiles(image) {
  return typeof image.width === 'number'
    ? (image.widths ?? IMAGE_WIDTHS).map((width) => image.src.replace(/(\.\w+)$/, `-${width}$1`))
    : [image.src];
}

const DATE = /^(\d{4})-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/;
const DURATION = /^\d{1,3}:[0-5]\d$/;
/** A day that is in the calendar: not "2018-02-30". */
const dateExists = ([, year, month, day]) =>
  day === undefined ||
  new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDate() === Number(day);
const isText = (value) => isLocalized(value) && !isEmpty(value.fr);
const isParagraphs = (value) =>
  Array.isArray(value) && value.length > 0 && value.every((p) => typeof p === 'string');

/**
 * Checks the "article" of a press item (design system, 8.17 and 13) and
 * returns the item as it may be published. `problem` stops the build,
 * `warning` only reports.
 */
export function checkPressArticle(item, file, { site, problem, warning }) {
  const article = item.article;
  if (article === undefined) return item;
  const where = `${shownPath(file)}: "article`;
  if (!isObject(article)) {
    problem(`${where}" must be an object`);
    return { ...item, article: undefined };
  }
  const published = { ...article };
  if (!PRESS_MEDIA.includes(article.medium)) {
    problem(`${where}.medium" must be one of ${PRESS_MEDIA.join(', ')}`);
  }
  for (const field of ['body', 'excerpt']) {
    if (article[field] !== undefined && !isParagraphs(article[field])) {
      problem(`${where}.${field}" must be a list of paragraphs: ["…", "…"]`);
      delete published[field];
    } else if (article[field] !== undefined && article[field].every(isBlank)) {
      // Empty paragraphs are no text: the app would not show them either.
      warning(`${where}.${field}" has only empty paragraphs; it is left out`);
      delete published[field];
    }
  }
  if (published.body && article.reproduction !== 'authorised') {
    problem(
      `${where}.body" is a full text but "reproduction" is not "authorised". A full text ` +
        'needs the publisher’s written permission: add "reproduction": "authorised" once ' +
        'it is given, or remove "body" (an "excerpt" and a "summary" need no permission)',
    );
    delete published.body;
  }
  const full = !!published.body;
  const excerpt = !!published.excerpt;
  const summary = isText(article.summary);
  if (!full && !excerpt && !summary) {
    warning(
      `${where}" has no "body", "excerpt" or "summary": the row does not open (nothing to read)`,
    );
  }
  if ((full || excerpt) && isEmpty(article.title)) {
    problem(`${where}.title" is missing: a full text or an excerpt needs its title`);
  }
  // Texts written by Sara exist in both languages.
  const texts = [
    ['summary', article.summary],
    ['linkLabel', article.linkLabel],
    ...(article.links ?? []).map((link, index) => [`links[${index}].label`, link?.label]),
  ];
  for (const [path, value] of texts) {
    if (value !== undefined && !(isText(value) && !isEmpty(value.en))) {
      problem(`${where}.${path}" needs a French and an English text: { "fr": "…", "en": "…" }`);
    }
  }
  for (const [index, link] of (article.links ?? []).entries()) {
    if (!/^https?:\/\//.test(link?.url ?? '')) {
      problem(`${where}.links[${index}].url" must be an address starting with https://`);
    }
  }
  for (const lang of ['fr', 'en']) {
    const text = article.summary?.[lang];
    if (typeof text === 'string' && text.length > PRESS_LIMITS.summary) {
      warning(
        `${where}.summary.${lang}" has ${text.length} characters; ` +
          `keep it under ${PRESS_LIMITS.summary} (one to three sentences)`,
      );
    }
  }
  if (excerpt) {
    const length = published.excerpt.join('').length;
    if (length > PRESS_LIMITS.excerpt) {
      warning(`${where}.excerpt" has ${length} characters; keep it under ${PRESS_LIMITS.excerpt}`);
    }
    if (published.excerpt.length > PRESS_LIMITS.excerptParagraphs) {
      warning(`${where}.excerpt" has ${published.excerpt.length} paragraphs; use 1 or 2`);
    }
  }
  if (article.images !== undefined && !full) {
    warning(`${where}.images" are shown only with a full text ("body"); they are left out`);
    delete published.images;
  }
  for (const [index, image] of (full ? (article.images ?? []) : []).entries()) {
    const after = image?.afterParagraph;
    if (
      after !== undefined &&
      !(Number.isInteger(after) && after >= 1 && after <= published.body.length)
    ) {
      warning(
        `${where}.images[${index}].afterParagraph" is ${after}, but the text has ` +
          `${published.body.length} paragraph(s); the image is placed after the last one`,
      );
    }
  }
  const date = article.date === undefined ? undefined : DATE.exec(article.date);
  if (article.date !== undefined && !(date && dateExists(date))) {
    problem(`${where}.date" "${article.date}" must be written "2015-03-12" or "2015-03"`);
  } else if (date && Number(date[1]) !== item.year) {
    warning(`${where}.date" ${article.date} is not in the item's "year" ${item.year}`);
  }
  if (article.duration !== undefined && !DURATION.test(article.duration)) {
    warning(`${where}.duration" "${article.duration}" should be written minutes:seconds, "2:40"`);
  }
  const opens = full || excerpt || summary;
  if (opens && !item.url && !item.scan && !(article.links ?? []).length) {
    warning(
      `${shownPath(file)}: the article opens but there is no "url", "scan" or "links" ` +
        'leading to the original',
    );
  }
  if (opens && !site?.inLanguages?.[item.articleLang]) {
    problem(
      `${shownPath(file)}: "articleLang" "${item.articleLang}" has no entry in "inLanguages" ` +
        'of content/site.json (the label shown above a text in another language)',
    );
  }
  // Original French texts get the same non-breaking spaces as every French text.
  if (item.articleLang === 'fr') {
    for (const field of ['title', 'excerpt', 'body']) {
      if (published[field] !== undefined) published[field] = typeset(published[field], true);
    }
  }
  return { ...item, article: published };
}

/**
 * Checks what the Visual Stories page adds to the required fields (design
 * system 13): the optional intro, and the part of the crew line set with the
 * marker band. `problem` stops the build, `warning` only reports.
 */
export function checkVisualStories(page, file, { problem, warning }) {
  const where = (path) => `${shownPath(file)}: "${path}"`;
  const intro = page.intro;
  if (intro !== undefined && !isHidden(intro)) {
    if (!isObject(intro)) {
      problem(`${where('intro')} must be an object with "question", "text" and "closing"`);
    } else {
      for (const [part, limit] of Object.entries(INTRO_LIMITS)) {
        const value = intro[part];
        if (value === undefined && part === 'closing') continue;
        if (!(isText(value) && !isEmpty(value.en))) {
          problem(
            `${where(`intro.${part}`)} needs a French and an English text: { "fr": "…", "en": "…" }`,
          );
          continue;
        }
        for (const lang of ['fr', 'en']) {
          if (value[lang].length > limit) {
            warning(
              `${where(`intro.${part}.${lang}`)} has ${value[lang].length} characters; keep it under ${limit}`,
            );
          }
        }
      }
    }
  }
  // An offer title is capped by its column, which holds about 12 wide capitals.
  for (const [index, offer] of (Array.isArray(page.offers) ? page.offers : []).entries()) {
    for (const lang of ['fr', 'en']) {
      for (const word of offer?.title?.[lang]?.match(/\p{L}+/gu) ?? []) {
        if (word.length > OFFER_TITLE_MAX_LETTERS) {
          warning(
            `${where(`offers[${index}].title.${lang}`)} has the word "${word}" of ${word.length} ` +
              `letters; over ${OFFER_TITLE_MAX_LETTERS} it may break inside the word on the page`,
          );
        }
      }
    }
  }
  // A title written once is read aloud in the page's language unless it names its own.
  for (const [index, project] of (Array.isArray(page.work) ? page.work : []).entries()) {
    if (project?.published === false) continue;
    if (typeof project?.title === 'string' && !project.titleLang) {
      warning(
        `${where(`work[${index}].title`)} is written once without "titleLang"; add its language ` +
          '(e.g. "titleLang": "en"), or translate it as { "fr": "…", "en": "…" }',
      );
    }
  }
  // The highlighted part must be found in the line, or the line is shown plain.
  for (const lang of ['fr', 'en']) {
    const emphasis = page.contactLineEmphasis?.[lang];
    const line = page.contactLine?.[lang] ?? '';
    const french = lang === 'fr';
    if (emphasis && !typeset(line, french).includes(typeset(emphasis, french))) {
      warning(
        `${where(`contactLineEmphasis.${lang}`)} is not in "contactLine.${lang}" (copy it exactly, ` +
          'with the same spaces); the line is shown without highlight',
      );
    }
  }
}

/** Every image reference (an object with a "src") inside a value. */
export function imagesIn(value) {
  if (Array.isArray(value)) return value.flatMap(imagesIn);
  if (!isObject(value)) return [];
  return [
    ...(typeof value.src === 'string' ? [value] : []),
    ...Object.values(value).flatMap(imagesIn),
  ];
}

/**
 * Checks the content and writes .generated/content.
 * Returns the list of problems found (empty when everything is fine).
 */
export function buildContent({ production = false, fixtures = false } = {}) {
  const problems = [];
  const problem = (message) => problems.push(message);
  const warning = (message) => console.warn(`content: WARNING, ${message}`);

  if (production && fixtures) {
    problem('test items (--fixtures) are for development only, never for a production build');
  }

  // `file` is relative to /content; fixtures are read as "../tools/fixtures/…".
  const read = (file) => {
    try {
      return JSON.parse(readFileSync(join(contentDir, file), 'utf8'));
    } catch (error) {
      problem(`${shownPath(file)} cannot be read as JSON: ${error.message}`);
      return undefined;
    }
  };

  const check = (value, file, required, prose = []) => {
    for (const path of required) {
      for (const found of valuesAt(value, path.split('.'))) {
        if (isEmpty(found) || (isLocalized(found) && isEmpty(found.fr))) {
          problem(`${shownPath(file)}: "${path}" is missing or empty`);
        }
      }
    }
    checkTexts(value, file, '', prose);
  };

  // `*Title*` is only understood in running text, and only in pairs.
  const checkAsterisks = (text, file, path, prose) => {
    if (typeof text !== 'string' || !text.includes('*')) return;
    if (!prose.includes(path.replace(/\[\d+\]/g, '[]'))) {
      problem(`${shownPath(file)}: "${path}" contains an asterisk, which would be shown as is`);
    } else if (text.replace(/\*[^*]+\*/g, '').includes('*')) {
      problem(
        `${shownPath(file)}: "${path}" has an asterisk without its pair: "${text.slice(0, 50)}"`,
      );
    }
  };

  // Wherever a text exists it needs its French version; images need more.
  const checkTexts = (value, file, path, prose) => {
    if (Array.isArray(value)) {
      value.forEach((item, index) => checkTexts(item, file, `${path}[${index}]`, prose));
    } else if (isLocalized(value)) {
      if (isEmpty(value.fr)) problem(`${shownPath(file)}: "${path}" has no French text`);
      for (const text of Object.values(value).flat()) checkAsterisks(text, file, path, prose);
    } else if (isObject(value)) {
      if (typeof value.src === 'string') checkImage(value, file, path);
      for (const [key, child] of Object.entries(value)) {
        if (key.startsWith('_')) continue;
        checkTexts(child, file, path ? `${path}.${key}` : key, prose);
      }
    } else {
      checkAsterisks(value, file, path, prose);
    }
  };

  const checkImage = (image, file, path) => {
    // A "portrait" crop shares the description of the image it belongs to.
    const isCrop = path.endsWith('.portrait');
    if (!isCrop && !(image.alt?.fr && image.alt?.en)) {
      problem(`${shownPath(file)}: image "${path}" needs an "alt" text in French and English`);
    }
    // A still (it has a width) is exported in several widths; see README.
    const files = imageFiles(image);
    if (image.fit !== undefined && !IMAGE_FITS.includes(image.fit)) {
      problem(
        `${shownPath(file)}: image "${path}" has "fit" "${image.fit}"; use ${IMAGE_FITS.join(' or ')}`,
      );
    }
    if (typeof image.width === 'number' && typeof image.height !== 'number') {
      problem(`${shownPath(file)}: image "${path}" needs "width" and "height"`);
    }
    for (const name of files) {
      if (!existsSync(join(contentDir, name))) {
        problem(`${shownPath(file)}: image file content/${name} does not exist`);
      }
    }
  };

  const write = (file, value) => {
    mkdirSync(join(outDir, file, '..'), { recursive: true });
    writeFileSync(join(outDir, file), JSON.stringify(typeset(publicCopy(value))));
  };

  // Start clean so nothing from an earlier build is published by accident.
  rmSync(outDir, { recursive: true, force: true });

  const site = read('site.json');
  if (site) {
    check(site, 'site.json', REQUIRED.site);
    write('site.json', site);
  }

  const pages = {};
  for (const [id, required] of Object.entries(REQUIRED.pages)) {
    const page = read(`pages/${id}.json`);
    if (page) {
      check(page, `pages/${id}.json`, required, PROSE_FIELDS[`pages/${id}`]);
      if (id === 'visual-stories') {
        checkVisualStories(page, `pages/${id}.json`, { problem, warning });
      }
      write(`pages/${id}.json`, page);
      pages[id] = page;
    }
  }

  const collections = {};
  /** "press/<slug>" → the file it was read from, under /content or tools/fixtures. */
  const sources = new Map();
  const jsonFiles = (dir) =>
    existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
  for (const { name, sort, keep = () => true } of COLLECTIONS) {
    const entries = [];
    const files = [
      ...jsonFiles(join(contentDir, name)).map((file) => `${name}/${file}`),
      ...(fixtures
        ? jsonFiles(join(fixturesDir, name)).map((file) => `../tools/fixtures/${name}/${file}`)
        : []),
    ];
    for (const file of files) {
      const entry = read(file);
      if (entry) {
        check(entry, file, REQUIRED[name], PROSE_FIELDS[name]);
        const slugged = { slug: basename(file, '.json'), ...entry };
        sources.set(`${name}/${slugged.slug}`, file);
        entries.push(
          name === 'press' ? checkPressArticle(slugged, file, { site, problem, warning }) : slugged,
        );
      }
    }
    collections[name] = entries.filter(keep).sort(sort);
    write(`collections/${name}.json`, collections[name]);
    console.log(`content: ${name} (${collections[name].length} of ${entries.length} entries)`);
  }

  // Rules that span several files.
  const published = new Set(collections.films.map((film) => film.slug));
  for (const film of collections.films) {
    const file = `films/${film.slug}.json`;
    if (!FAMILIES.includes(film.family)) {
      problem(`${shownPath(file)}: "family" must be one of ${FAMILIES.join(', ')}`);
    }
    if (!WATCH_MODES.includes(film.watch?.mode)) {
      problem(`${shownPath(file)}: "watch.mode" must be one of ${WATCH_MODES.join(', ')}`);
    }
    // The film page shows a way to watch only through "externalUrl"; any mode
    // but "none" without it would promise a film the visitor cannot reach.
    const { mode, externalUrl, externalLabel } = film.watch ?? {};
    if (mode && mode !== 'none' && !(externalUrl && externalLabel?.fr)) {
      problem(
        `${shownPath(file)}: "watch.mode" is "${mode}" but there is no "externalUrl" and ` +
          '"externalLabel" to watch it; add them, or set "mode" to "none" (available on request)',
      );
    }
  }
  for (const organisation of collections.organisations) {
    if (!ORGANISATION_KINDS.includes(organisation.kind)) {
      problem(
        `content/organisations/${organisation.slug}.json: "kind" must be one of ` +
          ORGANISATION_KINDS.join(', '),
      );
    }
  }
  for (const slug of pages.home?.featured?.films ?? []) {
    if (!published.has(slug)) {
      problem(`content/pages/home.json: featured film "${slug}" is not a published film`);
    }
  }
  for (const item of collections.press) {
    const file = sources.get(`press/${item.slug}`);
    if (!site?.articleLanguages?.[item.articleLang]) {
      problem(
        `${shownPath(file)}: "articleLang" "${item.articleLang}" has no entry in ` +
          '"articleLanguages" of content/site.json',
      );
    }
    if (item.relatedFilm && !existsSync(join(contentDir, 'films', `${item.relatedFilm}.json`))) {
      problem(`${shownPath(file)}: "relatedFilm" "${item.relatedFilm}" does not exist`);
    }
  }

  // Facts still to be supplied: shown highlighted on the site, and listed here
  // with the files they are in. "ui.dateMissing" of site.json is the marker a
  // legal page shows while its "updated" date is empty: counted for that page.
  const shownFiles = [
    ['site.json', { ...site, ui: { ...site?.ui, dateMissing: undefined } }],
    ...Object.entries(pages).map(([id, page]) => [
      `pages/${id}.json`,
      LEGAL_PAGE_IDS.includes(id) && !page.updated ? [page, site?.ui?.dateMissing] : page,
    ]),
    ...Object.entries(collections).flatMap(([name, entries]) =>
      entries.map((entry) => [sources.get(`${name}/${entry.slug}`), entry]),
    ),
  ];
  const pendingByFile = shownFiles
    .map(([file, value]) => [
      file,
      JSON.stringify(publicCopy(value)).match(new RegExp(PLACEHOLDER_PATTERN.source, 'g'))
        ?.length ?? 0,
    ])
    .filter(([, count]) => count > 0);
  const pending = pendingByFile.reduce((total, [, count]) => total + count, 0);
  if (pending) {
    console.warn(
      `content: WARNING, ${pending} placeholder(s) "[à compléter …]" / "[to be completed …]" ` +
        `are still shown on the site, in ${pendingByFile
          .map(([file, count]) => `${shownPath(file)} (${count})`)
          .join(', ')}. Complete them before launch.`,
    );
  }

  // Only the images that published content refers to are copied; an image
  // of an unpublished film or of a hidden block stays out of the site.
  for (const image of imagesIn(publicCopy([site, pages, collections]))) {
    for (const name of imageFiles(image)) {
      if (existsSync(join(contentDir, name))) {
        mkdirSync(dirname(join(outDir, name)), { recursive: true });
        copyFileSync(join(contentDir, name), join(outDir, name));
      }
    }
  }

  // Public address of the site, always ending with "/". The deployment
  // workflow sets SITE_URL from the GitHub Pages settings.
  const siteUrl = process.env.SITE_URL;
  if (production && !siteUrl) {
    problem(
      'SITE_URL is not set. A production build needs the public address of the site for ' +
        'canonical and sharing links, e.g. SITE_URL=http://localhost:4300 npm run build',
    );
  }
  const build = {
    siteUrl: (siteUrl || 'http://localhost:4200').replace(/\/*$/, '/'),
    noindex: process.env.SITE_NOINDEX === 'true',
  };
  writeFileSync(join(outDir, 'build.json'), JSON.stringify(build));
  console.log(`content: site URL ${build.siteUrl}${build.noindex ? ' (noindex)' : ''}`);

  return problems;
}

// Run directly: `node tools/build-content.mjs [--production] [--fixtures]`.
if (process.argv[1] === import.meta.filename) {
  const problems = buildContent({
    production: process.argv.includes('--production'),
    fixtures: process.argv.includes('--fixtures'),
  });
  problems.forEach((message) => console.error(`content problem: ${message}`));
  if (problems.length) process.exit(1);
}
