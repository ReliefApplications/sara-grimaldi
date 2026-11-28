// Checks of the old-address redirects (tools/redirects.mjs). Run by
// `npm test`, with Node's built-in test runner.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { planRedirects, readRedirects, redirectHtml } from './redirects.mjs';

const built = {
  fr: '<title>Sara Grimaldi</title>',
  'fr/films': '<title>Films – Sara Grimaldi</title>',
  'fr/presse': '<title>Presse – Sara Grimaldi</title><li id="2015-le-monde">',
};
const site = { page: (path) => built[path], taken: (folder) => folder === 'favicon' };
const plan = (...entries) => planRedirects(entries, site);

test('an old address leads to a built page, with its title and language', () => {
  const result = plan(
    { from: '/work', to: '/fr/films/' },
    { from: '/galleries/press/', to: '/fr/presse/#2015-le-monde' },
  );
  assert.deepEqual(result.problems, []);
  assert.deepEqual(result.plan[0], {
    folder: 'work',
    path: 'fr/films/',
    hash: undefined,
    lang: 'fr',
    title: 'Films – Sara Grimaldi',
  });
  assert.equal(result.plan[1].folder, 'galleries/press');
  assert.equal(result.plan[1].hash, '2015-le-monde');
});

test('a redirect never replaces a page or file of the site', () => {
  for (const from of ['/fr', '/en/films', '/content/x', '/fonts', '/favicon']) {
    assert.match(plan({ from, to: '/fr/' }).problems[0], /already has a page or file there/);
  }
});

test('malformed entries, unknown pages and unknown press items stop the build', () => {
  const problems = (entry) => plan(entry).problems[0];
  assert.match(problems({ from: 'work', to: '/fr/' }), /"from" must look like/);
  assert.match(problems({ from: '/Work', to: '/fr/' }), /"from" must look like/);
  assert.match(problems({ from: '/work?x=1', to: '/fr/' }), /"from" must look like/);
  assert.match(problems({ from: '/../x', to: '/fr/' }), /"from" must look like/);
  assert.match(problems({ from: '/work', to: '/fr/films' }), /"to" must be a page/);
  assert.match(problems({ from: '/work', to: 'https://example.org/' }), /"to" must be a page/);
  assert.match(problems({ from: '/work', to: '/fr/nothing/' }), /is not a page of this site/);
  assert.match(problems({ from: '/work', to: '/fr/presse/#2099-x' }), /has no item "2099-x"/);
  assert.match(
    plan({ from: '/work', to: '/fr/' }, { from: '/work/', to: '/fr/' }).problems[0],
    /listed twice/,
  );
});

test('the redirect page sends on at once, and names the new page as canonical, without noindex', () => {
  const html = redirectHtml(
    { path: 'fr/presse/', hash: '2015-le-monde', lang: 'fr', title: 'Presse – Sara Grimaldi' },
    { base: '/sara-grimaldi/', siteUrl: 'https://example.github.io/sara-grimaldi/' },
  );
  assert.match(html, /<html lang="fr">/);
  assert.match(
    html,
    /<meta http-equiv="refresh" content="0; url=\/sara-grimaldi\/fr\/presse\/#2015-le-monde">/,
  );
  assert.match(
    html,
    /<link rel="canonical" href="https:\/\/example\.github\.io\/sara-grimaldi\/fr\/presse\/">/,
  );
  assert.doesNotMatch(html, /<meta name="robots"/);
  assert.match(
    html,
    /<a href="\/sara-grimaldi\/fr\/presse\/#2015-le-monde">Presse – Sara Grimaldi<\/a>/,
  );
});

test('every entry of tools/redirects.json is well formed and listed once', () => {
  const any = { page: () => '<title>t</title> id="', taken: () => false };
  const entries = readRedirects().map((entry) => ({ ...entry, to: entry.to.split('#')[0] }));
  assert.deepEqual(planRedirects(entries, any).problems, []);
});

test('a broken tools/redirects.json gives a clear message', () => {
  const file = join(tmpdir(), `redirects-test-${process.pid}.json`);
  writeFileSync(file, '{ "redirects": [ { "from": "/a", "to": "/fr/" } { "from": "/b" } ] }');
  try {
    assert.throws(() => readRedirects(file), /tools\/redirects\.json is not valid JSON: .*comma/);
  } finally {
    rmSync(file, { force: true });
  }
});
