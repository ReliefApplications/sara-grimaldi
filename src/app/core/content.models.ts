/**
 * Types describing the JSON files in /content. Lists of allowed values and of
 * key names come from content-rules.ts, which the content check reads too.
 */
import {
  FAMILIES,
  FILM_DATA_KEYS,
  FILM_LABEL_KEYS,
  IMAGE_FITS,
  LANGS,
  LEGAL_PAGE_IDS,
  ORGANISATION_KINDS,
  NAV_PAGE_IDS,
  PRESS_MEDIA,
  PRESS_PANEL_KEYS,
  UI_KEYS,
  WATCH_MODES,
} from './content-rules';

export { DEFAULT_LANG, FAMILIES, FILM_DATA_KEYS, IMAGE_WIDTHS, LANGS } from './content-rules';

export type Lang = (typeof LANGS)[number];
export type Family = (typeof FAMILIES)[number];

/** A value written once per language: `{ "fr": ..., "en": ... }`. */
export type Localized<T> = Record<Lang, T>;

/** The same content with every `Localized<T>` replaced by the value for one language. */
export type Resolved<T> =
  T extends Localized<infer U>
    ? U
    : T extends readonly (infer I)[]
      ? Resolved<I>[]
      : T extends object
        ? { [K in keyof T]: Resolved<T[K]> }
        : T;

export type Text = Localized<string>;
export type Paragraphs = Localized<string[]>;

export interface Seo {
  title: Text;
  description: Text;
}

/**
 * A still, portrait or poster, exported by hand in several widths.
 * `src` is relative to /content and names the set: "images/immunity.webp"
 * stands for images/immunity-480.webp, images/immunity-768.webp, and so on.
 */
export interface ImageRef {
  src: string;
  /** Pixel size of the largest file; gives the browser the proportions. */
  width: number;
  height: number;
  alt: Text;
  /** Only when the set differs from IMAGE_WIDTHS, e.g. [480, 768, 1280, 1920] for the hero. */
  widths?: number[];
  /**
   * "cover" (default) fills its tile and may be cropped; "poster" is shown
   * whole on a dark field, for artwork with a title printed on it.
   */
  fit?: (typeof IMAGE_FITS)[number];
  /** Point kept in view when cropped, as CSS `object-position`, e.g. "35% 60%". */
  focus?: string;
  /** Credit line shown with the image where the design has one (the home hero). */
  caption?: Text;
  /**
   * The same picture cropped for screens held upright (phones), used instead
   * of the main set there; it shares the description of the main image.
   */
  portrait?: Pick<ImageRef, 'src' | 'width' | 'height' | 'widths' | 'focus'>;
}

/** One file used as is, e.g. the 1200 × 630 sharing image "images/share.jpg". */
export interface ImageFile {
  src: string;
  alt: Text;
  /** Pixel width and height of the file, so the page can reserve its place. */
  size?: [number, number];
}

/** .generated/content/build.json, written by tools/build-content.mjs. */
export interface BuildInfo {
  /** Public address of the site, ending with "/". */
  siteUrl: string;
  /** True until launch: every page asks search engines not to index it. */
  noindex: boolean;
}

/** content/site.json */
export interface SiteContent {
  name: string;
  roles: Localized<string[]>;
  /** `name` is read to screen-reader users after the short label, e.g. "English version". */
  languages: { code: Lang; short: string; name: string }[];
  /** How to say "article in <language>" for each language a press article can be in. */
  articleLanguages: Record<string, Text>;
  /** Label above a text in another language in the press article panel, e.g. "En italien". */
  inLanguages: Record<string, Text>;
  nav: Record<NavPageId, Text>;
  families: Record<Family, Text>;
  ui: Record<(typeof UI_KEYS)[number], Text>;
  contact: { email: string };
  social: { label: string; url: string }[];
  footer: {
    label: Text;
    invitation: Text;
    legalNavLabel: Text;
    legalLinks: Record<LegalPageId, Text>;
  };
  /** The small notice at the bottom of the window (design system, 8.26). */
  privacyNotice: {
    /** The one switch: false removes the notice entirely. */
    enabled: boolean;
    /** Change it when the text changes: everyone then sees the notice again. */
    version: string;
    text: Text;
    linkLabel: Text;
    dismissLabel: Text;
    regionLabel: Text;
  };
  seo: { description: Text; image?: ImageFile };
}

/** content/pages/*.json */
export interface HomePage {
  seo: Seo;
  statement: Text;
  /** Part of the statement to set in italic; leave empty for none. */
  statementEmphasis: Text;
  intro: Text;
  /** Image of the first screen; without it the hero is a plain dark field. */
  hero?: ImageRef;
  /**
   * Sara's showreel (design system 7.5): the photo first, then, if the
   * visitor stays, the showreel muted behind the name; the button plays it
   * with sound.
   */
  reel?: {
    provider: 'vimeo' | 'youtube';
    id: string;
    /** Button text, e.g. "Voir la bande démo". */
    label: Text;
    /** Button text while the muted showreel plays behind the name, e.g. "Voir avec le son". */
    soundLabel: Text;
    /** Stops the muted showreel and brings the photo back. */
    stopLabel: Text;
    /** Seconds on the first screen before the muted showreel starts (default 4). */
    ambientDelay?: number;
    /** Names the player for screen readers, e.g. "Bande démo 2026". */
    title: Text;
    /** Shown after the label, e.g. "1:50". */
    duration?: string;
    closeLabel: Text;
  };
  aboutLink: Text;
  /** `films`: file names of the featured films, in display order (the first three are shown). */
  featured: { label: Text; films: string[]; allLink: Text };
  collaborations: { label: Text; context: Text };
  press: { allLink: Text };
}

export interface FilmsPage {
  seo: Seo;
  heading: Text;
  intro: Text;
  familyNavLabel: Text;
  labels: Record<(typeof FILM_LABEL_KEYS)[number], Text>;
}

export interface PressPage {
  seo: Seo;
  heading: Text;
  intro: Text;
  /**
   * Wording of the article panel (design system, 8.17). `{publication}`,
   * `{author}` and `{credit}` are replaced by the item's values.
   */
  panel: Record<(typeof PRESS_PANEL_KEYS)[number], Text>;
}

export interface AboutPage {
  seo: Seo;
  heading: Text;
  opening: Text;
  biography: Paragraphs;
  portrait?: ImageRef;
  /** Optional credential badge shown under the career list. */
  badge?: LogoImage;
  careerHeading: Text;
  /** Newest first. `logo`: the organisation's mark, shown beside the line as on LinkedIn. */
  career: { period: Text; text: Text; detail?: Paragraphs; logo?: LogoImage }[];
  collaborationsHeading: Text;
  inDevelopmentHeading: Text;
  filmsLink: Text;
  contactLink: Text;
}

/**
 * content/pages/visual-stories.json: Sara's collective of women directors and
 * photographers. Order and copy from Sara (2026-11-14): hero, offers, selected
 * work, trusted by, team, contact. Very little text, one repeated button.
 */
export interface VisualStoriesPage {
  seo: Seo;
  heading: Text;
  positioning: Text;
  /** Full-width image of the first screen (a reel can replace it later). */
  hero: ImageRef;
  /** The one button, repeated; it leads to the contact block. */
  workWithUs: Text;
  /** Sara's words under the hero (design system 10.8 item 1b); absent while `"show"` is false. */
  intro?: VisualStoriesIntro;
  offersHeading: Text;
  /** Three offers: one line and one image each. */
  offers: { title: Text; text: Text; image: ImageRef }[];
  workHeading: Text;
  workLabels: Record<'challenge' | 'done' | 'result' | 'film', Text>;
  /** Strongest first; `"published": false` keeps a project off the site. */
  work: VisualStoriesProject[];
  trustedHeading: Text;
  /** Organisation names, as in content/organisations, shown as a logo row. */
  trusted: string[];
  teamHeading: Text;
  team?: Text;
  contactHeading: Text;
  contactName: string;
  contactButton: Text;
  contactLine: Text;
  /**
   * The part of `contactLine` set with the marker band, copied exactly from
   * it (6.4); its first occurrence is highlighted. Empty: no highlight.
   */
  contactLineEmphasis?: Text;
}

/** Visual Stories intro (design system 13): a question, a paragraph, a closing line. */
export interface VisualStoriesIntro {
  show?: boolean;
  question: Text;
  text: Text;
  closing?: Text;
}

export interface VisualStoriesProject {
  category: Text;
  /** One title for both languages, or `{ "fr": …, "en": … }` when it is translated. */
  title: string | Text;
  /**
   * Language of a title written once, for screen readers, e.g. "it". Leave it
   * out for a translated title: each side is in the page's language.
   */
  titleLang?: string;
  meta: Localized<string[]>;
  credits: Text;
  /** Hidden with `"show": false` until Sara supplies it. */
  challenge?: Text;
  done: Text;
  result: Text;
  image?: ImageRef;
  /** File name of a published film, linked from the project. */
  film?: string;
  /** A link to another site, e.g. the report on Vimeo; opens in a new window. */
  link?: { label: Text; url: string };
  published?: boolean;
}

export interface ContactPage {
  seo: Seo;
  heading: Text;
  intro: Text;
  /**
   * Shown here only, and kept in this file so that it is in no other page's
   * data. `number` is the dialable form ("+33…"), `display` how it reads;
   * leave both empty to show no phone.
   */
  phone?: { number: string; display: string };
  location: Text;
  /** Optional second contact; absent while `"show"` is false. */
  secondaryContact?: { show: boolean; heading: Text; name: string; email: string };
  labels: Record<'phone' | 'location' | 'social', Text>;
}

export interface NotFoundPage {
  seo: Seo;
  code: string;
  heading: Text;
  homeLink: Text;
}

/** content/pages/legal.json and content/pages/privacy.json */
export interface LegalPage {
  seo: Seo;
  heading: Text;
  /** Date of the last update, "YYYY-MM-DD"; empty shows a "to be completed" marker. */
  updated: string;
  intro?: Text;
  sections: LegalSection[];
  /** Label of the link to the other legal page. */
  crossLink: Text;
}

export interface LegalSection {
  /** Anchor of the section, the same in both languages. */
  id: string;
  heading: Text;
  paragraphs?: Paragraphs;
  list?: Paragraphs;
  /** Paragraphs that follow the list. */
  after?: Paragraphs;
  /** A link without `url` is shown as plain text (e.g. a placeholder). */
  links?: { label: Text; url?: string }[];
  /** `false` keeps the section in content but off the site. */
  published?: boolean;
}

export interface Pages {
  home: HomePage;
  films: FilmsPage;
  press: PressPage;
  about: AboutPage;
  'visual-stories': VisualStoriesPage;
  contact: ContactPage;
  'not-found': NotFoundPage;
  legal: LegalPage;
  privacy: LegalPage;
}
export type PageId = keyof Pages;
/** Pages that have their own address. */
export type RoutedPageId = Exclude<PageId, 'not-found'>;
/** Pages listed in the navigation. */
export type NavPageId = (typeof NAV_PAGE_IDS)[number];
export type LegalPageId = (typeof LEGAL_PAGE_IDS)[number];

export type FilmDataKey = (typeof FILM_DATA_KEYS)[number];
export type WatchMode = (typeof WATCH_MODES)[number];

/** content/films/<slug>.json — `slug` is the file name, added at build time. */
export interface Film {
  slug: string;
  title: string;
  /** Language of the title, e.g. "it", so screen readers pronounce it right. */
  titleLang: string;
  family: Family;
  year: number;
  duration?: string;
  roles: Localized<string[]>;
  logline: Text;
  synopsis?: Paragraphs;
  statement?: Paragraphs;
  /** At most 180 characters, with the quotation marks of each language. */
  statementQuote?: Text;
  proof?: Text;
  data?: Partial<Record<FilmDataKey, Text>>;
  credits?: { title: Text; items: { role?: Text; name: string }[] }[];
  selections?: { festival: string; place?: Text; award?: Text }[];
  selectionsSummary?: Text;
  watch: {
    mode: WatchMode;
    provider?: 'vimeo' | 'youtube';
    id?: string;
    externalLabel?: Text;
    externalUrl?: string;
  };
  still?: ImageRef;
  stills?: ImageRef[];
  poster?: ImageRef;
  /** The lead still cropped to 1200 × 630 for sharing; the site default is used without it. */
  shareImage?: ImageFile;
  /** Unpublished films stay in /content but are left out of the site. */
  published: boolean;
  /** Position among films of the same year (lower first). */
  order?: number;
}

/** content/press/<slug>.json */
export interface PressItem {
  slug: string;
  publication: string;
  /** Film titles are written `*Title*`. */
  description: Text;
  year: number;
  /** Position among items of the same year (lower first). */
  order?: number;
  country: Text;
  /** Language code of the article ("fr", "it"…), a key of `articleLanguages` in site.json. */
  articleLang: string;
  url?: string;
  /** Scan of the article, one file, linked from the row when there is no `url`. */
  scan?: ImageFile;
  /** Slug of an entry in content/films. */
  relatedFilm?: string;
  /** Something to read on the site; without it the row does not open (design system, 8.17). */
  article?: PressArticle;
}

export type PressMedium = (typeof PRESS_MEDIA)[number];

/**
 * What a press row shows when it opens (design system, 8.17 and 13). The
 * content decides what is shown: a full text (`body`), an excerpt, or only
 * a summary. "Original" texts are written in the article's language
 * (`articleLang`) and never translated.
 */
export interface PressArticle {
  medium: PressMedium;
  /** Original: the article's or programme's own title. */
  title?: string;
  /** "YYYY-MM-DD" or "YYYY-MM". */
  date?: string;
  /** Name only, without "Par". */
  author?: string;
  /** Sara's own words, 1 to 3 sentences. */
  summary?: Text;
  /** Original: a short quotation, 1 or 2 paragraphs, without outer quotation marks. */
  excerpt?: string[];
  /** Original: the full text, shown only with the publisher's permission. */
  body?: string[];
  /** Sara confirms the publisher's written permission to reproduce `body`. */
  reproduction?: 'authorised';
  /** With `body` only. */
  images?: PressArticleImage[];
  /** Broadcasts and podcasts, "m:ss"; added to the link to the original. */
  duration?: string;
  /** Replaces the default wording of the link to the original. */
  linkLabel?: Text;
  links?: { label: Text; url: string }[];
}

/** An image of a full text: never cropped, so no `fit` or `focus`. */
export interface PressArticleImage extends Pick<
  ImageRef,
  'src' | 'width' | 'height' | 'alt' | 'widths'
> {
  caption?: Text;
  /** The photographer or agency, not translated. */
  credit?: string;
  /** Placed after this paragraph (1 is the first); after the last one without it. */
  afterParagraph?: number;
}

/**
 * content/organisations/<slug>.json — a client or a medium Sara has worked
 * with or been covered by. It is shown as its logo when Sara's own material
 * provides one, and as its name in type otherwise. Press items are matched
 * to it by publication name (or one of `aliases`).
 */
export interface Organisation {
  slug: string;
  name: string;
  /** Other names used for it in press items. */
  aliases?: string[];
  kind: (typeof ORGANISATION_KINDS)[number];
  order: number;
  /** Shown in the grid of the home page. */
  home: boolean;
  /** What Sara did for or with it; listed on the About page. `*Title*` allowed. */
  role?: Text;
  logo?: LogoImage;
}

/** A logo: one file, with its pixel size and an optional optical correction. */
export interface LogoImage extends ImageFile {
  size: [number, number];
  /** 0.7 to 1.3: evens out marks that look too heavy or too light beside the others. */
  scale?: number;
}

/** content/in-development/<slug>.json */
export interface InDevelopmentItem {
  slug: string;
  title: string;
  titleLang: string;
  /** Format and status, e.g. ["Long métrage", "scénario"]. */
  format: Localized<string[]>;
  description?: Text;
  order: number;
  home: boolean;
}
