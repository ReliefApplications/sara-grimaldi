import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { IMAGE_WIDTHS, ImageRef, Resolved } from '../core/content.models';
import { ContentService } from '../core/content.service';

/** The `sizes` of each image slot (design system, 7.4 and the page layouts). */
export const IMAGE_SIZES = {
  /** Edge to edge: the hero and a film page's lead image. */
  bleed: '100vw',
  /** Full container width. */
  full: '(min-width: 90rem) 1360px, (min-width: 80rem) calc(100vw - 80px), (min-width: 48rem) calc(100vw - 64px), calc(100vw - 40px)',
  /** Half the container from md, full width below. */
  half: '(min-width: 90rem) 668px, (min-width: 80rem) calc(50vw - 52px), (min-width: 48rem) calc(50vw - 44px), calc(100vw - 40px)',
} as const;

/** Files of an image set: "images/a.webp" → "images/a-480.webp 480w, …". */
export function imageSources(
  image: Pick<ImageRef, 'src' | 'widths'>,
  url: (path: string) => string,
): { src: string; srcset: string } {
  const widths = image.widths ?? IMAGE_WIDTHS;
  const file = (width: number) => url(image.src.replace(/(\.\w+)$/, `-${width}$1`));
  return {
    src: file(Math.max(...widths)),
    srcset: widths.map((width) => `${file(width)} ${width}w`).join(', '),
  };
}

/** Screens on which an image's `portrait` crop replaces the main set. */
const PORTRAIT_MEDIA = '(orientation: portrait)';

/**
 * An image from /content with its responsive sources, filling whatever box
 * its parent gives it (design system, 7). "cover" images are cropped around
 * their focus point; "poster" images are shown whole on an ink field. An
 * image with a `portrait` crop shows that crop on screens held upright.
 * Lazy by default; `priority` is for the hero and a film page's lead image.
 */
@Component({
  selector: 'app-content-image',
  imports: [NgTemplateOutlet],
  host: {
    '[class.poster]': "image().fit === 'poster'",
    '[style.--focus]': 'image().focus ?? null',
    '[style.--focus-portrait]': 'image().portrait?.focus ?? null',
  },
  template: `
    @if (portrait(); as portrait) {
      <picture>
        <source
          [attr.media]="portraitMedia"
          [attr.srcset]="portrait.srcset"
          [attr.sizes]="sizes()"
          [attr.width]="image().portrait?.width"
          [attr.height]="image().portrait?.height"
        />
        <ng-container *ngTemplateOutlet="img" />
      </picture>
    } @else {
      <ng-container *ngTemplateOutlet="img" />
    }
    <ng-template #img>
      <img
        [src]="sources().src"
        [attr.srcset]="sources().srcset"
        [attr.sizes]="sizes()"
        [alt]="image().alt"
        [width]="image().width"
        [height]="image().height"
        [attr.loading]="priority() ? 'eager' : 'lazy'"
        [attr.fetchpriority]="priority() ? 'high' : null"
        decoding="async"
      />
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--color-placeholder);
    }

    picture {
      display: contents;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: var(--focus, 50% 50%);
    }

    // The same query as PORTRAIT_MEDIA.
    @media (orientation: portrait) {
      picture img {
        object-position: var(--focus-portrait, 50% 50%);
      }
    }

    // One definite cell, so the image's percentage height (--poster-size)
    // resolves against the tile (with an auto row it falls back to the
    // image's own size and the bottom of the poster is clipped).
    :host(.poster) {
      display: grid;
      grid-template: 100% / 100%;
      place-items: center;
      background: var(--color-ink);

      // 84% of the tile by default (7.1). Visual Stories project images set
      // --poster-size to 100% at every breakpoint: the poster fills a tile
      // of its own shape below md and the 16:9 band's height from md (7.2b, 2.9).
      img {
        width: auto;
        max-width: var(--poster-size, 84%);
        height: var(--poster-size, 84%);
        object-fit: contain;
      }
    }
  `,
})
export class ContentImage {
  private readonly content = inject(ContentService);

  readonly image = input.required<Resolved<ImageRef>>();
  readonly sizes = input.required<string>();
  readonly priority = input(false);

  protected readonly portraitMedia = PORTRAIT_MEDIA;

  protected readonly sources = computed(() =>
    imageSources(this.image(), (path) => this.content.assetUrl(path)),
  );

  protected readonly portrait = computed(() => {
    const portrait = this.image().portrait;
    return portrait && imageSources(portrait, (path) => this.content.assetUrl(path));
  });
}
