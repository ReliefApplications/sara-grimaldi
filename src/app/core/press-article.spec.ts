import {
  articleKind,
  articleSegments,
  fillIn,
  formatArticleDate,
  quoteParagraphs,
} from './press-article';

describe('articleKind', () => {
  const base = { medium: 'print' as const };

  it('opens nothing without an article or without anything to read (case d)', () => {
    expect(articleKind(undefined)).toBeUndefined();
    expect(articleKind({ ...base, title: 'Titre' })).toBeUndefined();
    expect(articleKind({ ...base, summary: ' ', excerpt: [''] })).toBeUndefined();
  });

  it('shows a full text only with the publisher’s permission', () => {
    expect(articleKind({ ...base, body: ['Texte.'], reproduction: 'authorised' })).toBe('full');
    expect(articleKind({ ...base, body: ['Texte.'] })).toBeUndefined();
    expect(articleKind({ ...base, body: ['Texte.'], excerpt: ['Extrait.'] })).toBe('excerpt');
  });

  it('falls back from excerpt to summary', () => {
    expect(articleKind({ ...base, excerpt: ['Extrait.'], summary: 'Résumé.' })).toBe('excerpt');
    expect(articleKind({ ...base, summary: 'Résumé.' })).toBe('summary');
  });
});

describe('formatArticleDate', () => {
  it('writes the date in the page language', () => {
    expect(formatArticleDate('2015-03-12', 'fr')).toBe('12 mars 2015');
    expect(formatArticleDate('2015-03-12', 'en')).toBe('12 March 2015');
  });

  it('writes the first of the month "1er" in French', () => {
    expect(formatArticleDate('2019-03-01', 'fr')).toBe('1er mars 2019');
    expect(formatArticleDate('2019-03-01', 'en')).toBe('1 March 2019');
  });

  it('writes a month alone', () => {
    expect(formatArticleDate('2015-03', 'fr')).toBe('mars 2015');
    expect(formatArticleDate('2015-12', 'en')).toBe('December 2015');
  });

  it('refuses another format', () => {
    expect(formatArticleDate('12/03/2015', 'fr')).toBeUndefined();
  });
});

describe('quoteParagraphs', () => {
  it('uses the quotation marks of the article’s language', () => {
    expect(quoteParagraphs(['Bonjour'], 'fr')).toEqual(['« Bonjour »']);
    expect(quoteParagraphs(['Ciao'], 'it')).toEqual(['«Ciao»']);
    expect(quoteParagraphs(['Hello'], 'en')).toEqual(['“Hello”']);
  });

  it('opens on the first paragraph and closes on the last', () => {
    expect(quoteParagraphs(['One', 'Two'], 'en')).toEqual(['“One', 'Two”']);
  });
});

describe('fillIn', () => {
  it('replaces the named values and leaves the others', () => {
    expect(fillIn('Par {author}', { author: 'A. B.' })).toBe('Par A. B.');
    expect(fillIn('{publication} {x}', { publication: 'Le Monde' })).toBe('Le Monde {x}');
  });
});

describe('articleSegments', () => {
  const body = ['p1', 'p2', 'p3'];

  it('places each image after its paragraph, in content order', () => {
    const a = { id: 'a', afterParagraph: 1 };
    const b = { id: 'b', afterParagraph: 1 };
    const c: { id: string; afterParagraph?: number } = { id: 'c' };
    expect(articleSegments(body, [a, c, b])).toEqual([
      { kind: 'paragraphs', paragraphs: ['p1'] },
      { kind: 'figure', image: a },
      { kind: 'figure', image: b },
      { kind: 'paragraphs', paragraphs: ['p2', 'p3'] },
      { kind: 'figure', image: c },
    ]);
  });

  it('puts an image with an impossible place after the last paragraph', () => {
    const image = { afterParagraph: 9 };
    expect(articleSegments(body, [image])).toEqual([
      { kind: 'paragraphs', paragraphs: body },
      { kind: 'figure', image },
    ]);
  });

  it('keeps a text without images in one run', () => {
    expect(articleSegments(body, [])).toEqual([{ kind: 'paragraphs', paragraphs: body }]);
  });
});
