// Checks of the content build (tools/build-content.mjs) that the app's own
// tests cannot reach. Run by `npm test`, with Node's built-in test runner.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkPressArticle, checkVisualStories, publicCopy, shownPath } from './build-content.mjs';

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

/** Runs the Visual Stories check on a page: the problems and the warnings. */
function checkPage(page) {
  const problems = [];
  const warnings = [];
  checkVisualStories(page, 'pages/visual-stories.json', {
    problem: (m) => problems.push(m),
    warning: (m) => warnings.push(m),
  });
  return { problems, warnings };
}

const line = {
  fr: 'Équipe de tournage 100\u00A0%\u00A0féminine. Basée à Paris, disponible partout.',
  en: 'All-women film crew. Based in Paris, available worldwide.',
};
const intro = {
  question: { fr: 'Un projet ?', en: 'A project?' },
  text: { fr: 'Un paragraphe.', en: 'A paragraph.' },
  closing: { fr: 'Parlez-moi.', en: 'Tell me.' },
};

test('the Visual Stories intro: hidden with "show": false, optional closing line', () => {
  const hidden = { intro: { show: false, question: { fr: 'Q ?', en: 'Q?' } }, contactLine: line };
  assert.equal(publicCopy(hidden).intro, undefined);
  assert.deepEqual(checkPage(hidden), { problems: [], warnings: [] });
  assert.deepEqual(checkPage({ intro, contactLine: line }), { problems: [], warnings: [] });
  const { closing, ...noClosing } = intro;
  assert.ok(closing);
  assert.deepEqual(checkPage({ intro: noClosing, contactLine: line }).problems, []);
  assert.deepEqual(checkPage({ contactLine: line }), { problems: [], warnings: [] });
});

test('the Visual Stories intro needs its question and text in both languages', () => {
  const noEnglish = { ...intro, text: { fr: 'Un paragraphe.' } };
  assert.match(
    checkPage({ intro: noEnglish, contactLine: line }).problems[0],
    /"intro\.text" needs/,
  );
  const noQuestion = { text: intro.text };
  assert.match(
    checkPage({ intro: noQuestion, contactLine: line }).problems[0],
    /"intro\.question"/,
  );
});

test('a long intro makes the build warn', () => {
  const long = {
    ...intro,
    text: { fr: 'a'.repeat(451), en: 'b' },
    question: { fr: 'q', en: 'q'.repeat(81) },
  };
  const { problems, warnings } = checkPage({ intro: long, contactLine: line });
  assert.deepEqual(problems, []);
  assert.equal(warnings.length, 2);
  assert.match(warnings.join(), /"intro\.question\.en" has 81 characters/);
  assert.match(warnings.join(), /"intro\.text\.fr" has 451 characters/);
});

test('the highlighted part of the crew line must be found in the line', () => {
  const exact = { fr: 'Équipe de tournage 100\u00A0%\u00A0féminine.', en: 'All-women film crew.' };
  assert.deepEqual(checkPage({ contactLine: line, contactLineEmphasis: exact }).warnings, []);
  // A plain space where the line has a non-breaking one is not the same text.
  const loose = { fr: 'Équipe de tournage 100\u00A0% féminine.', en: 'All-women crew.' };
  const { warnings } = checkPage({ contactLine: line, contactLineEmphasis: loose });
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /"contactLineEmphasis\.fr" is not in "contactLine\.fr"/);
  assert.deepEqual(
    checkPage({ contactLine: line, contactLineEmphasis: { fr: '', en: '' } }).warnings,
    [],
  );
});

test('a word of more than 12 letters in an offer title makes the build warn', () => {
  const offers = [
    { title: { fr: 'Documentaire', en: 'Documentary' } },
    { title: { fr: 'Marque et récit', en: 'Brand and narrative' } },
  ];
  assert.deepEqual(checkPage({ contactLine: line, offers }).warnings, []);
  const long = [{ title: { fr: 'Cinématographie', en: 'Film' } }];
  const { problems, warnings } = checkPage({ contactLine: line, offers: long });
  assert.deepEqual(problems, []);
  assert.equal(warnings.length, 1);
  assert.match(
    warnings[0],
    /"offers\[0\]\.title\.fr" has the word "Cinématographie" of 15 letters/,
  );
});

test('a project title written once without "titleLang" makes the build warn', () => {
  const work = [
    { title: 'Il bosco incantato', titleLang: 'it' },
    { title: { fr: 'Woodkid pour Adobe MAX', en: 'Woodkid for Adobe MAX' } },
    { title: 'Hidden', published: false },
  ];
  assert.deepEqual(checkPage({ contactLine: line, work }), { problems: [], warnings: [] });
  const { problems, warnings } = checkPage({ contactLine: line, work: [...work, { title: 'X' }] });
  assert.deepEqual(problems, []);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /"work\[3\]\.title" is written once without "titleLang"/);
});
