import { computed, DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { DEFAULT_LANG, Lang, PageId } from './content.models';
import { pageLink, RouteInfo } from './site-routes';

interface CurrentRoute {
  lang: Lang;
  /** Undefined until the first navigation has finished. */
  page?: PageId;
  slug?: string;
  /** Path of the current page, without "#fragment", e.g. "/fr/films". */
  path: string;
  /** What follows "#" in the address, e.g. "2015-le-monde". */
  fragment?: string;
}

/** The language, page and slug of the route currently displayed. */
@Injectable({ providedIn: 'root' })
export class CurrentRouteService {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  private readonly current = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.read()),
    ),
    { initialValue: this.read() },
  );

  readonly lang = computed<Lang>(() => this.current().lang);
  readonly page = computed(() => this.current().page);
  readonly slug = computed(() => this.current().slug);
  readonly path = computed(() => this.current().path);

  /** A fragment set by the page itself (replaceFragment), for the route it was set on. */
  private readonly replaced = signal<{ route: CurrentRoute; fragment?: string } | undefined>(
    undefined,
  );

  /** The fragment of the address, including one the page has set itself. */
  readonly fragment = computed(() => {
    const replaced = this.replaced();
    return replaced?.route === this.current() ? replaced.fragment : this.current().fragment;
  });

  /**
   * Changes the "#fragment" of the address without a navigation and without
   * a history entry (Back still leaves the page), e.g. for the press panel
   * that is open (design system, 8.17). Browser only.
   */
  replaceFragment(fragment: string | undefined): void {
    const window = this.document.defaultView;
    if (!window?.history) {
      return;
    }
    const { pathname, search } = window.location;
    // The router keeps its own data in the history state: keep it.
    window.history.replaceState(
      window.history.state,
      '',
      pathname + search + (fragment ? `#${fragment}` : ''),
    );
    this.replaced.set({ route: this.current(), fragment });
  }

  /** Router link to a page in the current language. */
  link(page: PageId, slug?: string): string[] {
    return pageLink(this.lang(), page, slug);
  }

  private read(): CurrentRoute {
    let route: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const info = route.data as Partial<RouteInfo>;
    return {
      lang: info.lang ?? DEFAULT_LANG,
      page: info.page,
      slug: route.paramMap.get('slug') ?? undefined,
      path: this.router.url.replace(/[?#].*$/s, ''),
      fragment: this.router.parseUrl(this.router.url).fragment ?? undefined,
    };
  }
}
