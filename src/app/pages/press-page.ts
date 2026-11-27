import {
  afterNextRender,
  ApplicationRef,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  Injector,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, Scroll } from '@angular/router';
import { filter } from 'rxjs';
import { PressItem, Resolved } from '../core/content.models';
import { ContentService } from '../core/content.service';
import { CurrentRouteService } from '../core/current-route';
import { PageHeading } from '../core/page-heading';
import { articleKind, PRESS_ANCHOR_OFFSET } from '../core/press-article';
import { PressRow } from '../shared/press-row';

/** How much of an opened panel must be visible, or the page scrolls (8.17). */
const PANEL_PEEK = 160;

/** An address with "#slug" to answer: on arrival, or when the fragment changes. */
interface Arrival {
  slug: string;
  /** Coming from another page of the site: focus goes to the row's button. */
  focus: boolean;
}

/**
 * Press (design system, 10.3): every item, newest first, grouped by year.
 * Items with something to read open in place, one at a time across the
 * page, each addressable as "#slug" (8.17).
 */
@Component({
  selector: 'app-press-page',
  imports: [PageHeading, PressRow],
  template: `
    @if (page(); as page) {
      <div class="page-head">
        <div class="container grid">
          <h1 class="t-giant" appPageHeading>{{ page.heading }}</h1>
          <p class="intro t-lead">{{ page.intro }}</p>
        </div>
      </div>
      <div class="container body">
        @for (group of years(); track group.year) {
          <section [attr.aria-labelledby]="'year-' + group.year">
            <h2 class="year t-display t-muted t-tabular" [id]="'year-' + group.year">
              {{ group.year }}
            </h2>
            <ul class="rows">
              @for (item of group.items; track item.slug) {
                <li [id]="item.slug">
                  <app-press-row
                    [item]="item"
                    [open]="openSlug() === item.slug"
                    [instant]="instant()"
                    (toggled)="toggle(item.slug)"
                    (closeRequested)="close(item.slug, $event.fromPanel)"
                  />
                </li>
              }
            </ul>
          </section>
        }
      </div>
    }
  `,
  styles: `
    .intro {
      margin-top: var(--space-5);

      @media (min-width: 80rem) {
        grid-column: 1 / 8;
      }
    }

    .body {
      padding-bottom: var(--section-pad);
    }

    .year {
      margin-block: var(--space-8) var(--space-4);
    }

    // A major rule opens each year; minor rules separate its rows.
    .rows {
      border-top: var(--rule);

      li:first-child app-press-row {
        border-top: 0;
      }
    }

    // Where a row stops when the page scrolls to it (8.17).
    li {
      scroll-margin-top: var(--space-5);
    }
  `,
})
export class PressPage {
  private readonly content = inject(ContentService);
  private readonly route = inject(CurrentRouteService);
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(Injector);

  protected readonly page = this.content.page('press');
  private readonly press = this.content.press();

  /** The one open article, by slug. */
  protected readonly openSlug = signal<string | undefined>(undefined);
  /** True while panels open or close without animation. */
  protected readonly instant = signal(false);
  private readonly arrival = signal<Arrival | undefined>(undefined);
  /**
   * The item of the last arrival, until the router has restored the scroll
   * position of its navigation (Back) or scrolled to the top: the item then
   * comes back to the top of the window.
   */
  private settling: string | undefined;

  /** Items grouped by year, newest first (the list is already in that order). */
  protected readonly years = computed(() => {
    const groups: { year: number; items: Resolved<PressItem>[] }[] = [];
    for (const item of this.press() ?? []) {
      const last = groups.at(-1);
      if (last?.year === item.year) {
        last.items.push(item);
      } else {
        groups.push({ year: item.year, items: [item] });
      }
    }
    return groups;
  });

  private readonly opens = computed(
    () =>
      new Set(
        (this.press() ?? []).filter((item) => articleKind(item.article)).map((item) => item.slug),
      ),
  );

  constructor() {
    // The address this page was opened with. From another page of the site
    // (not on first load), focus then goes to the item instead of the heading.
    const destroyRef = inject(DestroyRef);
    const router = inject(Router);
    const fragment = inject(ActivatedRoute).snapshot.fragment;
    if (fragment) {
      const navigation =
        router.getCurrentNavigation() ?? untracked(router.lastSuccessfulNavigation);
      this.arrival.set({ slug: fragment, focus: !!navigation?.previousNavigation });
    }

    // The router scrolls once the page is shown (to the position kept for
    // Back, or to the top), after the item came to the top: the item goes
    // back there, if the address of that navigation names it. The router
    // scrolls right after this event is seen, so the item's scroll waits for
    // the end of the task (a microtask, before the next paint).
    router.events
      .pipe(
        filter((event) => event instanceof Scroll),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        const slug = this.settling;
        this.settling = undefined;
        if (slug && event.anchor === slug) {
          queueMicrotask(() => this.scrollToRow(slug));
        }
      });

    afterNextRender(() => {
      const window = this.document.defaultView!;
      const onHashChange = () =>
        this.arrival.set({ slug: decodeURIComponent(window.location.hash.slice(1)), focus: false });
      window.addEventListener('hashchange', onHashChange);
      destroyRef.onDestroy(() => window.removeEventListener('hashchange', onHashChange));

      // Answered once the list is on the page.
      effect(
        () => {
          const arrival = this.arrival();
          if (arrival && this.page() && this.years().length) {
            untracked(() => {
              this.arrival.set(undefined);
              this.arrive(arrival);
            });
          }
        },
        { injector: this.injector },
      );
    });
  }

  /** A click, Enter or Space on a row: opens its article, or closes it. */
  protected toggle(slug: string): void {
    this.settling = undefined;
    if (this.openSlug() === slug) {
      this.close(slug, false);
      return;
    }
    const previous = this.openSlug();
    const row = this.row(slug);
    const before = previous && this.row(previous);
    // An open article above this row closes at once, and the page scrolls
    // by what it took, so that the row stays where it was clicked.
    if (row && before && before.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING) {
      const top = row.getBoundingClientRect().top;
      this.closeAtOnce();
      this.scrollBy(row.getBoundingClientRect().top - top, false);
    }
    this.openSlug.set(slug);
    this.route.replaceFragment(slug);
    afterNextRender(() => this.revealPanel(slug), { injector: this.injector });
  }

  /**
   * Escape, or the article's own close button. With `moveFocus` (the focus
   * was inside the article), focus goes back to the row's button; if the row
   * has scrolled out of sight above, it closes at once and comes back into
   * view.
   */
  protected close(slug: string, moveFocus: boolean): void {
    this.settling = undefined;
    if (this.openSlug() !== slug) {
      return;
    }
    const row = this.row(slug);
    if (moveFocus && row && row.getBoundingClientRect().top < 0) {
      this.closeAtOnce();
      this.scrollBy(row.getBoundingClientRect().top - PRESS_ANCHOR_OFFSET, false);
    } else {
      this.openSlug.set(undefined);
    }
    this.route.replaceFragment(undefined);
    if (moveFocus) {
      this.button(slug)?.focus({ preventScroll: true });
    }
  }

  /** An address naming an item: it opens without animation and comes to the top. */
  private arrive({ slug, focus }: Arrival): void {
    if (!this.press()?.some((item) => item.slug === slug)) {
      return; // An unknown fragment is ignored.
    }
    if (this.opens().has(slug)) {
      this.instant.set(true);
      this.openSlug.set(slug);
    }
    this.settling = slug;
    afterNextRender(
      () => {
        this.scrollToRow(slug);
        this.instant.set(false);
        if (focus) {
          this.button(slug)?.focus({ preventScroll: true });
        }
      },
      { injector: this.injector },
    );
  }

  /** Brings an item 24 px under the top of the window, at once. */
  private scrollToRow(slug: string): void {
    const row = this.row(slug);
    if (row) {
      this.scrollBy(row.getBoundingClientRect().top - PRESS_ANCHOR_OFFSET, false);
    }
  }

  /** Once opened: if too little of the panel is in sight, the page scrolls down to it. */
  private revealPanel(slug: string): void {
    const row = this.row(slug);
    const panel = this.document.getElementById(`${slug}-panel`);
    const window = this.document.defaultView;
    if (!row || !panel || !window) {
      return;
    }
    const notice =
      parseFloat(
        window.getComputedStyle(this.document.documentElement).getPropertyValue('--notice-space'),
      ) || 0;
    const missing = panel.getBoundingClientRect().top + PANEL_PEEK - (window.innerHeight - notice);
    // Never so far that the row's top goes above 24 px from the top.
    const distance = Math.min(missing, row.getBoundingClientRect().top - PRESS_ANCHOR_OFFSET);
    if (distance > 0) {
      this.scrollBy(distance, true);
    }
  }

  /** Closes the open article without animation, before the next paint. */
  private closeAtOnce(): void {
    this.instant.set(true);
    this.openSlug.set(undefined);
    this.appRef.tick();
    this.instant.set(false);
  }

  private scrollBy(top: number, smooth: boolean): void {
    const window = this.document.defaultView;
    if (!window || Math.abs(top) < 1) {
      return;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top, behavior: smooth && !reduced ? 'smooth' : 'instant' });
  }

  private row(slug: string): HTMLElement | null {
    return this.document.getElementById(slug);
  }

  private button(slug: string): HTMLElement | null {
    return this.document.getElementById(`${slug}-button`);
  }
}
