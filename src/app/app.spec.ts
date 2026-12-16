import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import films from '../../.generated/content/collections/films.json';
import inDevelopment from '../../.generated/content/collections/in-development.json';
import organisations from '../../.generated/content/collections/organisations.json';
import press from '../../.generated/content/collections/press.json';
import about from '../../.generated/content/pages/about.json';
import filmsPage from '../../.generated/content/pages/films.json';
import contact from '../../.generated/content/pages/contact.json';
import home from '../../.generated/content/pages/home.json';
import legal from '../../.generated/content/pages/legal.json';
import notFound from '../../.generated/content/pages/not-found.json';
import pressPage from '../../.generated/content/pages/press.json';
import privacy from '../../.generated/content/pages/privacy.json';
import site from '../../.generated/content/site.json';
import visualStories from '../../.generated/content/pages/visual-stories.json';
// Test items, never published (tools/fixtures/README.md).
import fixtureBroadcast from '../../tools/fixtures/press/test-broadcast.json';
import fixtureExcerpt from '../../tools/fixtures/press/test-excerpt.json';
import fixtureFullText from '../../tools/fixtures/press/test-full-text.json';
import fixtureNothing from '../../tools/fixtures/press/test-nothing-to-read.json';
import fixturePodcast from '../../tools/fixtures/press/test-podcast.json';
import { App } from './app';
import { routes } from './core/site-routes';
import { posterRatio, projectImageSizes } from './pages/visual-stories-page';
import { IMAGE_SIZES } from './shared/content-image';

/** The real files of /content, so the tests also check their shape. */
const CONTENT: Record<string, object> = {
  'content/site.json': site,
  'content/build.json': { siteUrl: 'https://example.org/site/', noindex: false },
  'content/pages/home.json': home,
  'content/pages/films.json': filmsPage,
  'content/pages/about.json': about,
  'content/pages/not-found.json': notFound,
  'content/pages/press.json': pressPage,
  'content/pages/contact.json': contact,
  'content/pages/legal.json': legal,
  'content/pages/privacy.json': privacy,
  'content/pages/visual-stories.json': visualStories,
  'content/collections/films.json': films,
  'content/collections/press.json': press,
  'content/collections/in-development.json': inDevelopment,
  'content/collections/organisations.json': organisations,
};

/** The real press items and the test items, newest first, as the build sorts them. */
const PRESS_WITH_FIXTURES = [
  ...press,
  ...Object.entries({
    'test-full-text': fixtureFullText,
    'test-excerpt': fixtureExcerpt,
    'test-broadcast': fixtureBroadcast,
    'test-podcast': fixturePodcast,
    'test-nothing-to-read': fixtureNothing,
  }).map(([slug, entry]) => ({ slug, ...entry })),
].sort((a, b) => b.year - a.year || orderOf(a) - orderOf(b));

function orderOf(item: object): number {
  return (item as { order?: number }).order ?? Infinity;
}

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let http: HttpTestingController;
  let page: HTMLElement;

  const text = (selector: string) => page.querySelector(selector)?.textContent?.trim();
  const head = (selector: string, attribute: string) =>
    document.head.querySelector(selector)?.getAttribute(attribute);

  async function open(url: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(url);
    // Answer content requests until none are pending.
    for (let round = 0; round < 5; round++) {
      await fixture.whenStable();
      const pending = http.match(() => true);
      if (pending.length === 0) break;
      pending.forEach((request) => request.flush(CONTENT[request.request.url] ?? null));
    }
    await fixture.whenStable();
  }

  beforeEach(() => {
    localStorage.clear();
    // jsdom does not scroll.
    vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
    history.replaceState(null, '', '/');
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(App);
    http = TestBed.inject(HttpTestingController);
    page = fixture.nativeElement as HTMLElement;
  });

  it('redirects the root URL to the French home page', async () => {
    await open('/');
    expect(TestBed.inject(Router).url).toBe('/fr');
    expect(document.documentElement.lang).toBe('fr');
    expect(text('h1')).toBe('Sara Grimaldi');
    expect(text('.statement')).toBe('Je travaille l’émotion, quel que soit le format.');
    expect(text('.statement em')).toBe('l’émotion');
    expect(document.title).toBe('Sara Grimaldi – Réalisatrice et scénariste');
  });

  it('shows the hero, bands, collaborators and featured films on the home page', async () => {
    await open('/en');
    expect(page.querySelector('.hero img')?.getAttribute('src')).toBe(
      'content/images/hero-1920.webp',
    );
    expect(page.querySelector('.hero img')?.getAttribute('alt')).toContain('dancer');
    expect(
      [...page.querySelectorAll('.roles [role="listitem"]')].map((li) => li.textContent),
    ).toEqual(['Director\u2060', 'Screenwriter\u2060', 'Producer']);

    // Roles band: families (links to the films index) and roles, interleaved.
    const band = page.querySelector('nav app-band .items:not(.copy)');
    expect([...band!.querySelectorAll('.item')].map((item) => item.textContent?.trim())).toEqual([
      'Fiction',
      'Director',
      'Documentary',
      'Screenwriter',
      'Impact campaigns',
      'Producer',
    ]);
    expect(band?.querySelector('a')?.getAttribute('href')).toBe('/en/films#fiction');
    // The second copy is for the loop only.
    const copy = page.querySelector('nav app-band .items.copy');
    expect(copy?.getAttribute('aria-hidden')).toBe('true');
    expect(copy?.querySelector('a')?.getAttribute('tabindex')).toBe('-1');

    // Collaborators: a grid of logos, or names where there is no logo.
    const cells = [...page.querySelectorAll('app-logo-grid li')];
    // Exactly fifteen on the home page: logos first, then the names without one.
    expect(cells.length).toBe(15);
    expect(cells[0]?.querySelector('img')?.getAttribute('alt')).toBe('Vogue');
    expect(cells.slice(0, 12).every((cell) => cell.querySelector('img'))).toBe(true);
    expect(cells.slice(12).map((cell) => cell.textContent?.trim())).toEqual([
      'Barilla',
      'Volkswagen',
      'Sky',
    ]);
    const tiles = [...page.querySelectorAll('app-film-tile')];
    expect(tiles.map((tile) => tile.querySelector('.title')?.textContent?.trim())).toEqual([
      'La Dolce Attesa',
      'Immunity',
      'Le Retour du Train',
    ]);
    expect(tiles[0]?.querySelector('.number')?.textContent).toBe('01');
    expect(tiles[1]?.querySelector('a')?.getAttribute('href')).toBe('/en/films/immunity');

    // Press band: each publication once.
    const outlets = [
      ...page.querySelectorAll('.surface-accent app-band .items:not(.copy) app-logo'),
    ].map((logo) => logo.querySelector('img')?.getAttribute('alt') ?? logo.textContent?.trim());
    expect(outlets.length).toBe(new Set(outlets).size);
    expect(outlets).toContain('Le Monde');
    expect(outlets).toContain('france.tv');
    // The repeated copy is silent.
    expect(
      page.querySelector('.surface-accent app-band .items.copy img')?.getAttribute('alt'),
    ).toBe('');
  });

  it('pauses both bands with one button', async () => {
    await open('/fr');
    const buttons = [...page.querySelectorAll<HTMLButtonElement>('app-band .pause')];
    expect(buttons.length).toBe(2);
    expect(buttons[0]?.getAttribute('aria-label')).toBe('Mettre le défilement en pause');
    buttons[0]?.click();
    await fixture.whenStable();
    expect(buttons.map((button) => button.getAttribute('aria-pressed'))).toEqual(['true', 'true']);
    expect(buttons[1]?.getAttribute('aria-label')).toBe('Reprendre le défilement');
    expect(page.querySelectorAll('app-band.paused').length).toBe(2);
  });

  it('adds the article language to a press row only when it differs from the page', async () => {
    // Each meta line as its items, without the invisible joiner before the dots.
    const metas = () =>
      [...page.querySelectorAll('app-press-row .meta')].map((meta) =>
        [...meta.querySelectorAll('[role="listitem"]')].map((item) =>
          item.textContent?.replace('\u2060', ''),
        ),
      );
    await open('/fr/presse');
    expect(metas().slice(0, 4)).toEqual([
      ['2025', 'France'],
      ['2025', 'France'],
      ['2024', 'France'],
      ['2019', 'Italie', 'it'],
    ]);
    expect(page.querySelectorAll('app-press-row .meta')[3]?.textContent).toContain(
      ' – article en italien',
    );
    // Grouped by year: h1, then a heading per year, then the publications.
    expect(
      [...page.querySelectorAll('main h2')].map((h) => h.textContent?.trim()).slice(0, 2),
    ).toEqual(['2025', '2024']);

    await open('/en/press');
    expect(metas()[2]).toEqual(['2024', 'France', 'fr']);
    const row = page.querySelectorAll('app-press-row')[2];
    expect(row?.querySelector('.meta')?.textContent).toContain(' – article in French');
    expect(row?.querySelector('cite')?.textContent).toBe('Immunity');
    expect(row?.querySelector('.description')?.textContent?.trim()).toBe(
      'Article about the documentary Immunity',
    );
  });

  it('renders a page in English with its title, description and canonical links', async () => {
    await open('/en/about');
    expect(document.documentElement.lang).toBe('en');
    expect(text('h1')).toBe('About');
    expect(document.title).toBe('About – Sara Grimaldi');
    expect(head('meta[name="description"]', 'content')).toContain('director and screenwriter');
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    expect(head('link[rel="canonical"]', 'href')).toBe('https://example.org/site/en/about/');
    expect(head('link[hreflang="fr"]', 'href')).toBe('https://example.org/site/fr/a-propos/');
    expect(head('link[hreflang="x-default"]', 'href')).toBe(
      'https://example.org/site/fr/a-propos/',
    );
  });

  it('gives a film page its own title and links the switcher to the same film', async () => {
    await open('/fr/films/immunity');
    expect(text('h1')).toBe('Immunity');
    expect(document.title).toBe('Immunity (2020) – Sara Grimaldi');
    expect(head('meta[property="og:type"]', 'content')).toBe('video.movie');
    const switcher = page.querySelector('header app-language-switcher');
    expect(switcher?.querySelector('a[hreflang="en"]')?.getAttribute('href')).toBe(
      '/en/films/immunity',
    );
    expect(switcher?.querySelector('[aria-current="true"]')?.textContent).toBe(
      'FR – langue actuelle',
    );
    expect(switcher?.querySelector('a[hreflang="en"]')?.textContent).toBe('EN – English version');
    expect(switcher?.querySelector('a[hreflang="en"]')?.hasAttribute('aria-label')).toBe(false);
  });

  it('links a film page to its video in a new window, or offers it on request', async () => {
    const watched = films.filter((film) => film.published && film.watch.mode !== 'none');
    expect(watched.map((film) => film.slug)).toEqual(
      expect.arrayContaining(['il-bosco-incantato', 'endometriose-parlons-en']),
    );
    for (const film of watched) {
      for (const lang of ['fr', 'en'] as const) {
        await open(`/${lang}/films/${film.slug}`);
        const link = page.querySelector<HTMLAnchorElement>('.aside a.watch');
        expect(link?.getAttribute('href')).toBe(film.watch.externalUrl);
        expect(link?.getAttribute('target')).toBe('_blank');
        expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
        expect(link?.textContent).toContain(film.watch.externalLabel![lang]);
        expect(link?.querySelector('.visually-hidden')?.textContent).toBe(site.ui.newWindow[lang]);
        expect(page.querySelector('.aside .request')).toBeNull();
        expect(page.querySelector('iframe')).toBeNull();
      }
    }
    const onRequest = films.find((film) => film.published && film.watch.mode === 'none')!;
    await open(`/fr/films/${onRequest.slug}`);
    expect(page.querySelector('.aside a.watch')).toBeNull();
    expect(page.querySelector('.aside .request a')?.getAttribute('href')).toBe('/fr/contact');
  });

  it('shows the not-found page for unknown URLs and unpublished films', async () => {
    await open('/en/nope');
    expect(text('h1')).toBe('404');
    expect(text('main .text')).toBe('This page does not exist.');
    expect(head('meta[name="robots"]', 'content')).toBe('noindex');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    await open('/fr/films/la-chose-qui-manque');
    expect(text('main .text')).toBe('Cette page n’existe pas.');
  });

  it('shows no phone while the content has none', async () => {
    const label = contact.labels.phone.fr;
    for (const url of ['/fr', '/fr/contact']) {
      await open(url);
      expect(page.querySelector('a[href^="tel:"]')).toBeNull();
      expect(page.querySelector('#phone-label')).toBeNull();
      expect(page.textContent).not.toContain(label);
    }
  });

  it('shows a phone number on the Contact page only', async () => {
    const url = 'content/pages/contact.json';
    const withPhone = {
      ...contact,
      phone: { number: '+33612345678', display: '+33 6 12 34 56 78' },
    };
    const phone = withPhone.phone.display;
    // Guards against a test that passes on an empty string.
    expect(phone).toBeTruthy();
    CONTENT[url] = withPhone;
    try {
      await open('/fr');
      expect(page.textContent).not.toContain(phone);
      expect(page.querySelector('a[href^="tel:"]')).toBeNull();
      await open('/fr/contact');
      expect(page.querySelector('main a[href="tel:+33612345678"]')?.textContent?.trim()).toBe(
        phone,
      );
      expect(page.querySelectorAll('a[href^="tel:"]').length).toBe(1);
      expect(page.querySelector('footer')?.textContent).not.toContain(phone);
      expect(page.querySelector('footer a[href^="tel:"]')).toBeNull();
    } finally {
      CONTENT[url] = contact;
    }
  });

  it('renders the legal pages and footer links', async () => {
    await open('/fr/mentions-legales');
    expect(text('h1')).toBe('Mentions légales');
    expect(head('meta[name="robots"]', 'content')).toBe('noindex');
    expect(page.querySelector('#editeur + ul')?.textContent).toContain('Relief Applications');
    expect(page.querySelector('#editeur + ul')?.textContent).toContain('RCS Toulouse 804 995 207');
    expect(text('.updated')).toContain('13 décembre 2026');
    // Every placeholder has been filled in.
    expect(page.querySelectorAll('main mark').length).toBe(0);
    expect(
      page.querySelector('main a[href="mailto:contact@reliefapplications.org"]'),
    ).not.toBeNull();
    expect(page.querySelector('main a[href="mailto:info@saragrimaldi.com"]')).not.toBeNull();
    const links = [...page.querySelectorAll('footer nav a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/fr/mentions-legales', '/fr/confidentialite']);
    expect(page.querySelector('.cross a')?.getAttribute('href')).toBe('/fr/confidentialite');

    await open('/en/privacy');
    expect(text('h1')).toBe('Privacy policy');
    expect(document.title).toBe('Privacy – Sara Grimaldi');
    // The section about videos is on since the home page plays the showreel.
    expect(page.querySelector('#videos')).not.toBeNull();
    expect(page.querySelector('a[href="https://vimeo.com/privacy"]')).not.toBeNull();
    expect(page.querySelector('#cookies')).not.toBeNull();
    expect(
      page.querySelector('header app-language-switcher a[hreflang="fr"]')?.getAttribute('href'),
    ).toBe('/fr/confidentialite');
  });

  it('highlights on a legal page what is not known yet, never inventing it', async () => {
    const url = 'content/pages/legal.json';
    const sections = legal.sections as { id: string; list?: { fr: string[]; en: string[] } }[];
    const withPlaceholder = {
      ...legal,
      sections: sections.map((section) =>
        section.id === 'credits' && section.list
          ? {
              ...section,
              list: {
                fr: [...section.list.fr, 'Portrait : [à compléter : crédit du portrait].'],
                en: [...section.list.en, 'Portrait: [to be completed: portrait credit].'],
              },
            }
          : section,
      ),
    };
    CONTENT[url] = withPlaceholder;
    try {
      await open('/fr/mentions-legales');
      expect(page.querySelectorAll('main mark').length).toBe(1);
      expect(text('main mark')).toMatch(/^\[à compléter/);
    } finally {
      CONTENT[url] = legal;
    }
  });

  it('shows the privacy notice until it is dismissed, and remembers the choice', async () => {
    await open('/en');
    const notice = () => page.querySelector('app-privacy-notice aside');
    expect(notice()?.getAttribute('aria-label')).toBe('Cookies and privacy');
    expect(notice()?.querySelector('a')?.getAttribute('href')).toBe('/en/privacy');
    // It comes right after the skip link and before the header.
    expect(page.querySelector('.skip-link + app-privacy-notice + app-site-header')).not.toBeNull();

    notice()?.querySelector('button')?.click();
    await fixture.whenStable();
    expect(notice()).toBeNull();
    expect(localStorage.getItem('sg-privacy-notice')).toBe(site.privacyNotice.version);
    expect(localStorage.length).toBe(1);
  });
  describe('Visual Stories', () => {
    const url = 'content/pages/visual-stories.json';
    const withContent = async (content: object, run: () => Promise<void>) => {
      CONTENT[url] = content;
      try {
        await run();
      } finally {
        CONTENT[url] = visualStories;
      }
    };

    it('shows the intro under the hero: question, paragraph, closing line, no heading', async () => {
      await open('/fr/visual-stories');
      const intro = page.querySelector('main .intro');
      const parts = [...(intro?.querySelectorAll('p') ?? [])].map((p) => p.textContent?.trim());
      expect(parts).toEqual([
        visualStories.intro.question.fr,
        visualStories.intro.text.fr,
        visualStories.intro.closing.fr,
      ]);
      expect(parts[0]).toContain('\u00A0?');
      expect(intro?.querySelector('h1, h2, h3, section')).toBeNull();
      expect(intro?.previousElementSibling?.classList).toContain('hero');
      expect(page.querySelector('.offers-section')?.classList).toContain('after-intro');
    });

    it('leaves the intro out when the content has none', async () => {
      const { intro, ...withoutIntro } = visualStories;
      expect(intro).toBeTruthy();
      await withContent(withoutIntro, async () => {
        await open('/fr/visual-stories');
        expect(page.querySelector('.intro')).toBeNull();
        expect(page.querySelector('.offers-section')?.classList).not.toContain('after-intro');
      });
    });

    it('leaves out an intro part that is not in the content', async () => {
      const { closing, ...noClosing } = visualStories.intro;
      expect(closing).toBeTruthy();
      await withContent({ ...visualStories, intro: noClosing }, async () => {
        await open('/en/visual-stories');
        expect(page.querySelectorAll('.intro p').length).toBe(2);
        expect(page.querySelector('.intro-closing')).toBeNull();
      });
    });

    it('sets the first sentence of the crew line on the marker band', async () => {
      for (const lang of ['fr', 'en'] as const) {
        await open(`/${lang}/visual-stories`);
        const line = page.querySelector('#contact .crew-line');
        expect(line?.textContent).toBe(visualStories.contactLine[lang]);
        expect(line?.querySelector('strong.t-marker')?.textContent).toBe(
          visualStories.contactLineEmphasis[lang],
        );
      }
      expect(page.querySelectorAll('[id="contact"]').length).toBe(1);
    });

    it('shows the crew line plain when the highlighted part is not in it', async () => {
      const content = { ...visualStories, contactLineEmphasis: { fr: 'absent', en: 'absent' } };
      await withContent(content, async () => {
        await open('/fr/visual-stories');
        const line = page.querySelector('.crew-line');
        expect(line?.textContent).toBe(visualStories.contactLine.fr);
        expect(line?.querySelector('strong')).toBeNull();
      });
    });

    it('shows a translated project title in each language, without a lang of its own', async () => {
      const project = visualStories.work.find((item) => typeof item.title === 'object');
      expect(project).toBeTruthy();
      const title = project!.title as { fr: string; en: string };
      for (const lang of ['fr', 'en'] as const) {
        await open(`/${lang}/visual-stories`);
        const titles = [...page.querySelectorAll('.project-title')];
        const heading = titles.find((h) => h.textContent?.trim() === title[lang]);
        expect(heading).toBeTruthy();
        expect(heading?.hasAttribute('lang')).toBe(false);
      }
    });

    it('gives a project title written once the language set in its titleLang', async () => {
      const project = { ...visualStories.work[0], title: 'Il bosco incantato', titleLang: 'it' };
      await withContent({ ...visualStories, work: [project] }, async () => {
        await open('/fr/visual-stories');
        const heading = page.querySelector('.project-title');
        expect(heading?.textContent?.trim()).toBe('Il bosco incantato');
        expect(heading?.getAttribute('lang')).toBe('it');
      });
    });

    it('gives a poster project image sizes for the full band height from md (7.2b)', async () => {
      await open('/fr/visual-stories');
      const images = [...page.querySelectorAll<HTMLImageElement>('.project-image img')];
      const posters = images.filter((img) => img.closest('.poster'));
      expect(posters.length).toBe(1);
      const poster = visualStories.work.find((item) => item.image?.fit === 'poster')!.image!;
      expect(posters[0]?.getAttribute('sizes')).toBe(
        projectImageSizes({ fit: 'poster', width: poster.width, height: poster.height }),
      );
      expect(posters[0]?.getAttribute('sizes')).toMatch(/^\(min-width: 90rem\) \d+px, /);
      for (const img of images.filter((img) => !posters.includes(img))) {
        expect(img.getAttribute('sizes')).toBe(IMAGE_SIZES.full);
      }
      expect(projectImageSizes({ fit: 'poster', width: 1600, height: 1419 })).toBe(
        '(min-width: 90rem) 863px, (min-width: 80rem) calc((100vw - 80px) * 0.6342), ' +
          '(min-width: 48rem) calc((100vw - 64px) * 0.6342), calc(100vw - 40px)',
      );
      // A poster wider than 16:9 is limited by the width: the full container.
      expect(projectImageSizes({ fit: 'poster', width: 2000, height: 1000 })).toContain('1360px');
      expect(projectImageSizes({ fit: 'cover', width: 1600, height: 900 })).toBe(IMAGE_SIZES.full);
      expect(projectImageSizes(undefined)).toBe(IMAGE_SIZES.full);
    });

    it('gives a poster project tile the poster’s ratio, never taller than 4:5', async () => {
      await open('/fr/visual-stories');
      const tiles = [...page.querySelectorAll<HTMLElement>('.project-image')];
      const posters = tiles.filter((tile) => tile.classList.contains('poster'));
      expect(posters.length).toBe(1);
      expect(Number(posters[0]?.style.getPropertyValue('--poster-ratio'))).toBeCloseTo(1152 / 1022);
      for (const tile of tiles.filter((tile) => !posters.includes(tile))) {
        expect(tile.style.getPropertyValue('--poster-ratio')).toBe('');
      }
      expect(posterRatio({ fit: 'poster', width: 600, height: 1000 })).toBe('0.8');
      expect(posterRatio({ fit: 'cover', width: 1600, height: 1418 })).toBeNull();
      expect(posterRatio(undefined)).toBeNull();
    });
  });

  describe('press article panel', () => {
    const url = 'content/collections/press.json';
    const button = (slug: string) => page.querySelector<HTMLButtonElement>(`#${slug}-button`);
    const panel = (slug: string) => page.querySelector<HTMLElement>(`#${slug}-panel`);
    const isOpen = (slug: string) =>
      button(slug)?.getAttribute('aria-expanded') === 'true' &&
      !!panel(slug)?.classList.contains('open');

    async function act(element: Element | null, key?: string): Promise<void> {
      if (key) {
        element?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      } else {
        (element as HTMLElement | null)?.click();
      }
      await fixture.whenStable();
    }

    beforeEach(() => {
      CONTENT[url] = PRESS_WITH_FIXTURES;
    });
    afterEach(() => {
      CONTENT[url] = press;
    });

    it('leaves the real items, which have nothing to read yet, as they were', async () => {
      CONTENT[url] = press;
      await open('/fr/presse');
      expect(page.querySelector('app-press-row button, app-press-row .panel')).toBeNull();
      // Every row can still be reached by its address.
      expect(page.querySelectorAll('main li[id]').length).toBe(press.length);
      expect(page.querySelector('li[id="2015-le-monde"] app-press-row')).not.toBeNull();
    });

    it('does not open an item whose article has nothing to read (case d)', async () => {
      await open('/fr/presse');
      const row = page.querySelector('#test-nothing-to-read');
      expect(row?.querySelector('button')).toBeNull();
      expect(row?.querySelector('a.linked')?.getAttribute('target')).toBe('_blank');
      expect(row?.querySelector('.panel')).toBeNull();
    });

    it('marks up an opening row as the button of a labelled region', async () => {
      await open('/fr/presse');
      const heading = button('test-excerpt')?.parentElement;
      expect(heading?.tagName).toBe('H3');
      expect(heading?.children.length).toBe(1);
      expect(button('test-excerpt')?.getAttribute('aria-controls')).toBe('test-excerpt-panel');
      expect(button('test-excerpt')?.getAttribute('aria-expanded')).toBe('false');
      expect(button('test-excerpt')?.querySelector('.glyph')?.getAttribute('aria-hidden')).toBe(
        'true',
      );
      expect(panel('test-excerpt')?.getAttribute('role')).toBe('region');
      expect(panel('test-excerpt')?.getAttribute('aria-labelledby')).toBe('test-excerpt-button');
      // In the page, closed, so that its text is in the prerendered HTML.
      expect(panel('test-excerpt')?.textContent).toContain('Extrait de test');
    });

    it('opens an article with its row and closes it with a second press', async () => {
      await open('/fr/presse');
      await act(button('test-excerpt'));
      expect(isOpen('test-excerpt')).toBe(true);
      expect(location.hash).toBe('#test-excerpt');
      await act(button('test-excerpt'));
      expect(isOpen('test-excerpt')).toBe(false);
      expect(location.hash).toBe('');
    });

    it('keeps one article open at a time across the page', async () => {
      await open('/fr/presse');
      await act(button('test-broadcast'));
      await act(button('test-excerpt'));
      expect(isOpen('test-excerpt')).toBe(true);
      expect(isOpen('test-broadcast')).toBe(false);
      expect(page.querySelectorAll('.panel.open').length).toBe(1);
      expect(location.hash).toBe('#test-excerpt');
    });

    it('closes with Escape, from the row or from inside the article', async () => {
      await open('/fr/presse');
      await act(button('test-excerpt'));
      await act(button('test-excerpt'), 'Escape');
      expect(isOpen('test-excerpt')).toBe(false);

      await act(button('test-full-text'));
      const link = panel('test-full-text')!.querySelector<HTMLElement>('a')!;
      link.focus();
      await act(link, 'Escape');
      expect(isOpen('test-full-text')).toBe(false);
      expect(document.activeElement).toBe(button('test-full-text'));
    });

    it('folds a full text with its own button and gives focus back to the row', async () => {
      await open('/fr/presse');
      await act(button('test-full-text'));
      const close = panel('test-full-text')!.querySelector('button.close');
      // No space is drawn between the label and its arrow.
      expect(close?.querySelector('.text')?.textContent).toBe('Fermer l’article');
      await act(close);
      expect(isOpen('test-full-text')).toBe(false);
      expect(document.activeElement).toBe(button('test-full-text'));
      expect(location.hash).toBe('');
    });

    it('opens the item named in the address on arrival, without moving the focus', async () => {
      await open('/fr/presse#test-excerpt');
      expect(isOpen('test-excerpt')).toBe(true);
      expect(document.activeElement).not.toBe(button('test-excerpt'));
    });

    it('ignores an unknown address and only scrolls to a row that does not open', async () => {
      await open('/fr/presse#nothing-here');
      expect(page.querySelectorAll('.panel.open').length).toBe(0);
      await open('/fr/presse#test-nothing-to-read');
      expect(page.querySelectorAll('.panel.open').length).toBe(0);
    });

    it('links a film page row to the item on the Press page, and focuses it on arrival', async () => {
      await open('/fr/films/immunity');
      const row = page.querySelector('app-press-row a[href="/fr/presse#test-full-text"]');
      expect(row).not.toBeNull();
      expect(row?.getAttribute('target')).toBeNull();
      expect(row?.textContent).not.toContain('nouvelle fenêtre');
      expect(page.querySelector('app-press-row button, app-press-row .panel')).toBeNull();
      // A row with nothing to read stays as it was (8.10).
      expect(page.querySelectorAll('app-press-row div.row').length).toBe(
        press.filter((item) => item.relatedFilm === 'immunity').length,
      );

      await open('/fr/presse#test-full-text');
      expect(isOpen('test-full-text')).toBe(true);
      expect(document.activeElement).toBe(button('test-full-text'));
    });

    it('keeps the open article when switching language', async () => {
      await open('/fr/presse');
      await act(button('test-excerpt'));
      const switcher = page.querySelector('header app-language-switcher a[hreflang="en"]');
      expect(switcher?.getAttribute('href')).toBe('/en/press#test-excerpt');
      await act(button('test-excerpt'));
      expect(switcher?.getAttribute('href')).toBe('/en/press');
    });

    it('keeps only a fragment that names a press item when switching language', async () => {
      const switcher = () => page.querySelector('header app-language-switcher a[hreflang="en"]');
      await open('/fr/presse#nope');
      expect(switcher()?.getAttribute('href')).toBe('/en/press');
      await open('/fr/presse#test-nothing-to-read');
      expect(switcher()?.getAttribute('href')).toBe('/en/press#test-nothing-to-read');
    });

    it('shows a full text in its own language, with its images, rights line and links', async () => {
      await open('/fr/presse');
      const article = panel('test-full-text')!;
      expect(article.querySelector('h4')?.getAttribute('lang')).toBe('it');
      expect(article.querySelector('time')?.getAttribute('datetime')).toBe('2019-03-01');
      expect(article.querySelector('time')?.textContent).toBe('1er mars 2019');
      expect(article.textContent).toContain('Par Autrice di Prova');
      // In another language: "En bref", the summary, then "En italien" above the text.
      expect(article.textContent).toContain('En bref');
      expect(article.textContent).toContain('Résumé de test');
      expect(article.textContent).toContain('En italien');
      const blocks = [...article.querySelectorAll('.full > *')].map((block) => block.tagName);
      expect(blocks).toEqual(['DIV', 'FIGURE', 'DIV', 'FIGURE', 'DIV']);
      expect(article.querySelector('.paragraphs')?.getAttribute('lang')).toBe('it');
      expect(article.querySelector('.paragraphs cite')?.textContent).toBe('Immunity');
      const image = article.querySelector('figure img');
      expect(image?.getAttribute('loading')).toBe('lazy');
      expect(image?.getAttribute('sizes')).toBe('(min-width: 48rem) 680px, calc(100vw - 40px)');
      expect(article.querySelector('figcaption')?.textContent).toBe(
        'Légende de test\u2060Photo\u00A0: Fotografa di Prova',
      );
      expect(article.textContent).toContain(
        'Texte reproduit avec l’autorisation de l’éditeur (Gazzetta di Prova).',
      );
      const links = [...article.querySelectorAll('.links a')];
      expect(links.map((link) => link.querySelector('.text')?.textContent)).toEqual([
        'Lire l’article dans Gazzetta di Prova (nouvelle fenêtre)',
        'Lien de test supplémentaire (nouvelle fenêtre)',
        'Voir la fiche du film',
      ]);
      expect(links[0]?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(links[2]?.getAttribute('href')).toBe('/fr/films/immunity');
    });

    it('quotes an excerpt, with a summary only in the other language', async () => {
      await open('/fr/presse');
      let article = panel('test-excerpt')!;
      expect(article.querySelector('blockquote')?.getAttribute('lang')).toBe('fr');
      expect(article.querySelector('blockquote p')?.textContent).toMatch(/^« Extrait/);
      expect(article.querySelector('blockquote p:last-child')?.textContent).toMatch(/ »$/);
      // Same language as the page: no summary, no language label, no close button.
      expect(article.textContent).not.toContain('Résumé de test');
      expect(article.textContent).not.toContain('En français');
      expect(article.querySelector('button')).toBeNull();
      expect(article.querySelector('time')?.textContent).toBe('mars 2015');

      await open('/en/press');
      article = panel('test-excerpt')!;
      expect(article.textContent).toContain('In short');
      expect(article.textContent).toContain('Test summary of an excerpt');
      expect(article.textContent).toContain('In French');
      expect(article.querySelector('time')?.textContent).toBe('March 2015');
    });

    it('shows a film title in a summary in italics, as in the description', async () => {
      CONTENT[url] = PRESS_WITH_FIXTURES.map((item) =>
        item.slug === 'test-broadcast'
          ? {
              ...item,
              article: {
                ...(item as { article: object }).article,
                summary: { fr: 'Reportage sur *Immunity*.', en: 'A report on *Immunity*.' },
              },
            }
          : item,
      );
      await open('/fr/presse');
      const summary = panel('test-broadcast')!.querySelector('.group p');
      expect(summary?.textContent).toBe('Reportage sur Immunity.');
      expect(summary?.querySelector('cite.t-film-title')?.textContent).toBe('Immunity');
    });

    it('shows a broadcast as its summary and a link with its duration', async () => {
      await open('/fr/presse');
      const article = panel('test-broadcast')!;
      expect(article.querySelector('h4')).toBeNull();
      expect(article.textContent).not.toContain('En bref');
      expect(article.textContent).toContain('Résumé de test d’un reportage');
      expect(article.querySelector('.links .text')?.textContent).toBe(
        'Voir le reportage sur Télé Essai · 2:40 (nouvelle fenêtre)',
      );

      // A podcast in another language: its summary, still without a label.
      const podcast = panel('test-podcast')!;
      expect(podcast.textContent).not.toContain('En bref');
      expect(podcast.textContent).not.toContain('En italien');
      expect(podcast.querySelector('.links .text')?.textContent).toBe(
        'Écouter le podcast de test · 12:05 (nouvelle fenêtre)',
      );
    });
  });
});
