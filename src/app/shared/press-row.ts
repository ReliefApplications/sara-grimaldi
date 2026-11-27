import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, ElementRef, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PressItem, Resolved } from '../core/content.models';
import { ContentService } from '../core/content.service';
import { CurrentRouteService } from '../core/current-route';
import { articleKind } from '../core/press-article';
import { DotLine } from './dot-line';
import { InlineText } from './inline-text';
import { Logo } from './logo';
import { PressArticle } from './press-article';

/**
 * One press item in a list (design system, 8.10). What the row does depends
 * on the item: on the Press page, an item with something to read is a
 * button that unfolds its article under the row (8.17); on a film page the
 * same item links to it on the Press page (10.2). Otherwise the row links
 * to the article on its own site, or is plain text.
 */
@Component({
  selector: 'app-press-row',
  imports: [NgTemplateOutlet, RouterLink, InlineText, DotLine, Logo, PressArticle],
  templateUrl: './press-row.html',
  styleUrl: './press-row.scss',
  host: { '(keydown.escape)': 'escape($event)' },
})
export class PressRow {
  private readonly content = inject(ContentService);
  protected readonly site = this.content.site;
  protected readonly route = inject(CurrentRouteService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly item = input.required<Resolved<PressItem>>();
  /** "press": the article opens here; "film": the row leads to it on the Press page. */
  readonly context = input<'press' | 'film'>('press');
  /** The article is unfolded (Press page). */
  readonly open = input(false);
  /** Opens or closes without animation (Press page, 8.17 Motion). */
  readonly instant = input(false);

  /** The row's button was pressed. */
  readonly toggled = output<void>();
  /**
   * Escape or the article's own close button: `fromPanel` when the focus was
   * inside the article, which then goes back to the row's button.
   */
  readonly closeRequested = output<{ fromPanel: boolean }>();

  /** The article language differs from the page's: its code joins the meta line. */
  private readonly otherCode = computed(() => {
    const code = this.item().articleLang;
    return code === this.route.lang() ? undefined : code;
  });

  /** Year, country and, when it differs from the page, the article's language code. */
  protected readonly meta = computed(() => [
    this.item().year,
    this.item().country,
    this.otherCode(),
  ]);

  /** Read after the code by screen readers: "article in French". */
  protected readonly otherLanguage = computed(() => {
    const code = this.otherCode();
    return code && this.site()?.articleLanguages[code];
  });

  /** The article on its own site, or its scan. */
  protected readonly link = computed(() => {
    const item = this.item();
    return item.url ?? (item.scan ? this.content.assetUrl(item.scan.src) : undefined);
  });

  /**
   * "disclosure": opens its article here; "internal": leads to it on the Press
   * page; "external": the article's own site, new window; "plain": no link.
   */
  protected readonly kind = computed(() => {
    if (articleKind(this.item().article)) {
      return this.context() === 'press' ? 'disclosure' : 'internal';
    }
    return this.link() ? 'external' : 'plain';
  });

  protected escape(event: Event): void {
    if (this.kind() === 'disclosure' && this.open()) {
      event.preventDefault();
      const button = this.host.querySelector('.disclosure');
      this.closeRequested.emit({ fromPanel: event.target !== button });
    }
  }
}
