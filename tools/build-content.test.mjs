// Checks of the content build (tools/build-content.mjs) that the app's own
// tests cannot reach. Run by `npm test`, with Node's built-in test runner.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkPressArticle, shownPath } from './build-content.mjs';

const site = { inLanguages: { fr: 'En français', it: 'En italien' } };

/** Runs the check on one item: what is published, the problems and the warnings. */
function check(article, item = {}) {
  const problems = [];
  const warnings = [];
  const published = checkPressArticle(
    { slug: 'x', year: 2018, articleLang: 'fr', url: 'https://example.org/', ...item, article },
    'press/x.json',
    { site, problem: (m) => problems.push(m), warning: (m) => warnings.push(m) },
  );
  return { article: published.article, problems, warnings };
}

test('a body of empty paragraphs is no body: left out, and the row does not open', () => {
  const result = check({ medium: 'print', title: 'Titre', body: ['', '  '] });
  assert.equal(result.article.body, undefined);
  assert.deepEqual(result.problems, []);
  assert.match(result.warnings[0], /"article\.body" has only empty paragraphs; it is left out/);
  assert.match(result.warnings[1], /the row does not open/);
});

test('an excerpt of empty paragraphs is left out too', () => {
  const result = check({ medium: 'print', title: 'Titre', excerpt: [' '] });
  assert.equal(result.article.excerpt, undefined);
  assert.equal(result.warnings.length, 2);
});

test('a date that is not in the calendar stops the build', () => {
  assert.match(check({ medium: 'print', date: '2018-02-30' }).problems[0], /"2018-02-30"/);
  assert.match(check({ medium: 'print', date: '2018-13' }).problems[0], /"2018-13"/);
  for (const date of ['2018-02-28', '2016-02-29', '2018-02', '2018-12-31']) {
    assert.deepEqual(check({ medium: 'print', date, summary: { fr: 'a', en: 'b' } }).problems, []);
  }
  assert.equal(check({ medium: 'print', date: '2018-02-29' }).problems.length, 1);
});

test('messages name a test item by its own folder', () => {
  assert.equal(shownPath('press/x.json'), 'content/press/x.json');
  assert.equal(shownPath('../tools/fixtures/press/x.json'), 'tools/fixtures/press/x.json');
});
