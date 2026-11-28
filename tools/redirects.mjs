// Runs automatically after `npm run build` (after spa-fallback, before
// check-dist).
//
// Old addresses of Sara's previous websites (e.g. /work, /immunity) still
// arrive from search engines, emails and bookmarks. GitHub Pages cannot send
// real redirects, so for each entry of tools/redirects.json this writes a
// small page at the old address (e.g. work/index.html). It loads with status
// 200, sends the visitor on at once to the new page, names that page as the
// canonical address, so search engines move to it. (No "noindex": next to a
// canonical it would be a contradictory signal, which could carry over to the
// new page.)
//
// The build stops if an entry is malformed, points to a page that was not
// built (or to an unknown press item), or would take the place of a file of
// the site: a redirect never overwrites a page.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(import.meta.dirname, '..');
export const redirectsFile = join(root, 'tools', 'redirects.json');

/** An old address: lower-case words separated by "/" (a final "/" is allowed). */
const FROM = /^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*\/?$/;
/** A page of this site: language, page folders, optional "#item". */
const TO = /^\/(fr|en)\/(?:[a-z0-9-]+\/)*(?:#[a-z0-9-]+)?$/;
/** First folders that belong to the site itself. */
const RESERVED = new Set(['fr', 'en', 'content', 'fonts']);

const escape = (text) =>
  String(text).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

/** The entries of the mapping file. */
export function readRedirects(file = redirectsFile) {
  try {
    return JSON.parse(readFileSync(file, 'utf8')).redirects;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new Error(
      `tools/redirects.json is not valid JSON: ${error.message}. ` +
        'Check the line it names: every line of the list ends with a comma except the last.',
    );
  }
}

/** The folder of an old address inside the build: "/galleries/press/" -> "galleries/press". */
export const folderOf = (from) => from.replace(/^\/|\/$/g, '');

/**
 * Checks the entries and works out what to write. `page(path)` returns the
 * HTML of a built page ("en/films") or undefined; `taken(folder)` says whether
 * a file or folder already exists at that place in the build.
 */
export function planRedirects(entries, { page, taken }) {
  const problems = [];
  const plan = [];
  const seen = new Set();
  for (const [index, entry] of entries.entries()) {
    const where = `redirect ${index + 1} (${JSON.stringify(entry?.from)})`;
    const { from, to } = entry ?? {};
    if (typeof from !== 'string' || !FROM.test(from)) {
      problems.push(`${where}: "from" must look like "/old-page" (lower case, no "?" or "#")`);
      continue;
    }
    if (typeof to !== 'string' || !TO.test(to)) {
      problems.push(
        `${where}: "to" must be a page of this site, like "/fr/films/" or "/fr/presse/#2015-le-monde"`,
      );
      continue;
    }
    const folder = folderOf(from);
    if (seen.has(folder)) {
      problems.push(`${where}: this old address is listed twice`);
      continue;
    }
    seen.add(folder);
    if (RESERVED.has(folder.split('/')[0]) || taken(folder)) {
      problems.push(
        `${where}: the site already has a page or file there; a redirect never replaces it`,
      );
      continue;
    }
    const [path, hash] = to.slice(1).split('#');
    const target = page(path.replace(/\/$/, ''));
    if (target === undefined) {
      problems.push(`${where}: "${to}" is not a page of this site`);
      continue;
    }
    if (hash && !target.includes(`id="${hash}"`)) {
      problems.push(`${where}: "${to}": the page has no item "${hash}"`);
      continue;
    }
    const title = target.match(/<title>([^<]*)<\/title>/)?.[1];
    plan.push({ folder, path, hash, lang: to.split('/')[1], title: title || to });
  }
  return { plan, problems };
}

/**
 * The redirect page. `base` is the base href ("/" or "/sara-grimaldi/"),
 * `siteUrl` the public address with its final "/". `title` comes from the
 * built target page and is already HTML.
 */
export function redirectHtml({ path, hash, lang, title }, { base, siteUrl }) {
  const href = escape(`${base}${path}${hash ? `#${hash}` : ''}`);
  const canonical = escape(`${siteUrl}${path}`);
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <link rel="canonical" href="${canonical}">
    <meta http-equiv="refresh" content="0; url=${href}">
  </head>
  <body>
    <p><a href="${href}">${title}</a></p>
  </body>
</html>
`;
}

function main() {
  const browser = join(root, 'dist', 'sara-grimaldi', 'browser');
  const build = JSON.parse(readFileSync(join(root, '.generated', 'content', 'build.json'), 'utf8'));
  const base = readFileSync(join(browser, '404.html'), 'utf8').match(/<base href="([^"]*)"/)?.[1];
  if (!base) throw new Error('redirects: <base href> not found in 404.html');

  const top = new Set(readdirSync(browser));
  const page = (path) => {
    const file = join(browser, path, 'index.html');
    return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
  };
  const taken = (folder) => top.has(folder.split('/')[0]) || existsSync(join(browser, folder));
  let entries;
  try {
    entries = readRedirects();
  } catch (error) {
    console.error(`redirects: ${error.message}`);
    process.exit(1);
  }
  const { plan, problems } = planRedirects(entries, { page, taken });
  if (problems.length) {
    problems.forEach((message) => console.error(`redirects: ${message} (tools/redirects.json)`));
    console.error(`redirects: FAILED with ${problems.length} problem(s)`);
    process.exit(1);
  }
  for (const item of plan) {
    const file = join(browser, item.folder, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, redirectHtml(item, { base, siteUrl: build.siteUrl }));
  }
  console.log(`redirects: ${plan.length} old addresses lead to their new page`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
