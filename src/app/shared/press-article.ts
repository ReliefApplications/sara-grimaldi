import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  PressArticleImage,
  PressItem,
  PressMedium,
  PressPage,
  Resolved,
} from '../core/content.models';
import { ContentService } from '../core/content.service';
import { CurrentRouteService } from '../core/current-route';
import {
  articleKind,
  articleSegments,
  fillIn,
  formatArticleDate,
  quoteParagraphs,
} from '../core/press-article';
import { dotJoin } from '../core/text';
import { ArrowLink } from './arrow-link';
import { InlineText } from './inline-text';
import { PressFigure } from './press-figure';

/** Which wording of `panel` names the link to the original, per medium. */
const ORIGINAL_LINK: Record<PressMedium, keyof PressPage['panel']> = {
  print: 'read',
  online: 'read',
  tv: 'watch',
  radio: 'listenRadio',
  podcast: 'listenPodcast',
};

interface PanelLink {
  label: string;
  /** Another site, opened in a new window; otherwise `route`, a page of this site. */
  url?: string;
  route?: string[];
}

/**
 * What a press row shows when it opens (design system, 8.17): title, byline,
 * summary, the text in its own language (full text or excerpt), rights line,
 * links and, for a full text, a button that folds it. Each block only when
 * it has content.
 */
@Component({
  selector: 'app-press-article',
  imports: [RouterLink, ArrowLink, InlineText, PressFigure],
  templateUrl: './press-article.html',
  styleUrl: './press-article.scss',
})
export class PressArticle {
  private readonly content = inject(ContentService);
  private readonly route = inject(CurrentRouteService);
  protected readonly site = this.content.site;
  protected readonly copy = computed(() => this.content.page('press')()?.panel);
  private readonly films = this.content.films();

  readonly item = input.required<Resolved<PressItem>>();
  /** The button at the end of a full text was pressed. */
  readonly closed = output<void>();

  protected readonly article = computed(() => this.item().article!);
  protected readonly kind = computed(() => articleKind(this.item().article));

  /** The article is not in the page's language: summary first, then a language label. */
  protected readonly otherLanguage = computed(() => this.item().articleLang !== this.route.lang());

  protected readonly date = computed(() => {
    const date = this.article().date;
    return date ? formatArticleDate(date, this.route.lang()) : undefined;
  });

  protected readonly author = computed(() => {
    const author = this.article().author;
    const template = this.copy()?.by;
    return author && template ? fillIn(template, { author }) : undefined;
  });

  /** Shown for a summary only (case c), or before a text in another language. */
  protected readonly summary = computed(() => {
    const summary = this.article().summary;
    return summary && (this.kind() === 'summary' || this.otherLanguage()) ? summary : undefined;
  });

  /** "En italien": above the original text when it is in another language. */
  protected readonly languageLabel = computed(() =>
    this.otherLanguage() ? this.site()?.inLanguages[this.item().articleLang] : undefined,
  );

  protected readonly segments = computed(() =>
    articleSegments<Resolved<PressArticleImage>>(
      this.article().body ?? [],
      this.article().images ?? [],
    ),
  );

  protected readonly excerpt = computed(() =>
    quoteParagraphs(this.article().excerpt ?? [], this.item().articleLang),
  );

  protected readonly rights = computed(() => {
    const template = this.copy()?.reproduced;
    return template && fillIn(template, { publication: this.item().publication });
  });

  /** The original, else its scan; further links; the film (8.17, Links). */
  protected readonly links = computed<PanelLink[]>(() => {
    const item = this.item();
    const article = this.article();
    const copy = this.copy();
    if (!copy) {
      return [];
    }
    const original =
      article.linkLabel ||
      fillIn(copy[ORIGINAL_LINK[article.medium]], { publication: item.publication });
    const film = this.films()?.find((entry) => entry.slug === item.relatedFilm);
    return [
      ...(item.url ? [{ label: dotJoin([original, article.duration]), url: item.url }] : []),
      ...(!item.url && item.scan
        ? [{ label: copy.scan, url: this.content.assetUrl(item.scan.src) }]
        : []),
      ...(article.links ?? []).map((link) => ({ label: link.label, url: link.url })),
      ...(film ? [{ label: copy.film, route: this.route.link('films', film.slug) }] : []),
    ];
  });
}
