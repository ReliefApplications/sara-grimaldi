import { Lang, PressArticle, Resolved } from './content.models';

/**
 * Where a press item stops below the top of the window when the page
 * scrolls to it (design system, 8.17); the same as its `scroll-margin-top`.
 */
export const PRESS_ANCHOR_OFFSET = 24;

/**
 * What a press row opens to (design system, 8.17): a full text (case a), an
 * excerpt (case b) or a summary only (case c). The content decides; there
 * is no field for it.
 */
export type ArticleKind = 'full' | 'excerpt' | 'summary';

const hasParagraphs = (value: string[] | undefined): value is string[] =>
  !!value?.some((paragraph) => paragraph.trim() !== '');

/** The case of an article, or undefined when there is nothing to read (case d: the row does not open). */
export function articleKind(article: Resolved<PressArticle> | undefined): ArticleKind | undefined {
  if (!article) {
    return undefined;
  }
  // A full text is shown only with the publisher's permission (the build also refuses it).
  if (hasParagraphs(article.body) && article.reproduction === 'authorised') {
    return 'full';
  }
  if (hasParagraphs(article.excerpt)) {
    return 'excerpt';
  }
  return article.summary?.trim() ? 'summary' : undefined;
}

/** Locales of the page languages: "12 March 2015", not "March 12, 2015". */
const DATE_LOCALES: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB' };

/**
 * A date of the content ("2015-03-12" or "2015-03") in the page language:
 * "12 mars 2015", "1er mars 2015", "12 March 2015", "mars 2015". Undefined
 * when it is not written that way (the build reports it).
 */
export function formatArticleDate(date: string, lang: Lang): string | undefined {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(date);
  if (!match) {
    return undefined;
  }
  const [, year, month, day] = match;
  const value = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day ?? 1)));
  const format = new Intl.DateTimeFormat(DATE_LOCALES[lang], {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    ...(day ? { day: 'numeric' } : {}),
  });
  return format
    .formatToParts(value)
    .map((part) =>
      // French writes the first day of a month "1er", which Intl does not do.
      part.type === 'day' && lang === 'fr' && part.value === '1' ? '1er' : part.value,
    )
    .join('');
}

/** Quotation marks of each article language; others use the English ones. */
const ENGLISH_QUOTES: [string, string] = ['“', '”'];
const QUOTES: Record<string, [string, string]> = {
  fr: ['« ', ' »'],
  it: ['«', '»'],
  en: ENGLISH_QUOTES,
};

/**
 * An excerpt with the quotation marks of its language (8.17, block 5b): the
 * opening mark on the first paragraph, the closing mark on the last.
 */
export function quoteParagraphs(paragraphs: string[], lang: string): string[] {
  const [open, close] = QUOTES[lang] ?? ENGLISH_QUOTES;
  const last = paragraphs.length - 1;
  return paragraphs.map(
    (text, index) => (index === 0 ? open : '') + text + (index === last ? close : ''),
  );
}

/** Replaces `{name}` in a text of the content, e.g. "Par {author}". */
export function fillIn(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
}

export type ArticleSegment<T> =
  { kind: 'paragraphs'; paragraphs: string[] } | { kind: 'figure'; image: T };

/**
 * A full text in reading order: runs of paragraphs, and each image after the
 * paragraph it names (1 is the first), or after the last paragraph when it
 * names none or one that does not exist; images after the same paragraph
 * keep their content order.
 */
export function articleSegments<T extends { afterParagraph?: number }>(
  body: string[],
  images: T[],
): ArticleSegment<T>[] {
  const segments: ArticleSegment<T>[] = [];
  const placeOf = (image: T) => {
    const after = image.afterParagraph;
    return after !== undefined && Number.isInteger(after) && after >= 1 && after <= body.length
      ? after
      : body.length;
  };
  let start = 0;
  for (let paragraph = 1; paragraph <= body.length; paragraph++) {
    const here = images.filter((image) => placeOf(image) === paragraph);
    if (here.length || paragraph === body.length) {
      segments.push({ kind: 'paragraphs', paragraphs: body.slice(start, paragraph) });
      segments.push(...here.map((image) => ({ kind: 'figure' as const, image })));
      start = paragraph;
    }
  }
  return segments;
}
