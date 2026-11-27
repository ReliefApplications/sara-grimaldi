import { Component, computed, inject, input } from '@angular/core';
import { PressArticleImage, Resolved } from '../core/content.models';
import { ContentService } from '../core/content.service';
import { fillIn } from '../core/press-article';
import { imageSources } from './content-image';

/** The column of an article text: the container below md, about 680 px from md (8.17). */
const SIZES = '(min-width: 48rem) 680px, calc(100vw - 40px)';

/**
 * An image of a full press article (design system, 8.17): never cropped, as
 * wide as the text unless that would make it taller than the screen allows,
 * then its caption and credit.
 */
@Component({
  selector: 'figure[appPressFigure]',
  template: `
    @let figure = image();
    <img
      [src]="sources().src"
      [attr.srcset]="sources().srcset"
      [attr.sizes]="sizes"
      [alt]="figure.alt"
      [width]="figure.width"
      [height]="figure.height"
      [style.--ratio]="figure.width / figure.height"
      loading="lazy"
      decoding="async"
    />
    @if (figure.caption || credit()) {
      <!-- prettier-ignore -->
      <figcaption class="t-small t-muted">@if (figure.caption) {<span>{{ figure.caption }}</span>}@if (figure.caption && credit()) {&#8288;<span class="dot" aria-hidden="true"></span>}@if (credit(); as credit) {<span>{{ credit }}</span>}</figcaption>
    }
  `,
  styles: `
    :host {
      margin: 0;
    }

    img {
      // As wide as the column, unless the height would pass min(80svh, 720px).
      width: min(100%, calc(min(80svh, 45rem) * var(--ratio)));
      height: auto;
      background: var(--color-placeholder);
    }

    figcaption {
      max-width: var(--measure);
      margin-top: var(--space-2);
    }

    .dot {
      margin-inline: 0.7em;
    }
  `,
})
export class PressFigure {
  private readonly content = inject(ContentService);
  private readonly page = this.content.page('press');

  readonly image = input.required<Resolved<PressArticleImage>>();

  protected readonly sizes = SIZES;

  protected readonly sources = computed(() =>
    imageSources(this.image(), (path) => this.content.assetUrl(path)),
  );

  /** "Photo : Name" */
  protected readonly credit = computed(() => {
    const credit = this.image().credit;
    const template = this.page()?.panel.photo;
    return credit && template ? fillIn(template, { credit }) : undefined;
  });
}
