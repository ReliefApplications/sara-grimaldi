import { Component, computed, ElementRef, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ImageRef } from '../core/content.models';
import { ContentService } from '../core/content.service';
import { CurrentRouteService } from '../core/current-route';
import { PageHeading } from '../core/page-heading';
import { ArrowLink } from '../shared/arrow-link';
import { BlockButton } from '../shared/block-button';
import { ContentImage, IMAGE_SIZES } from '../shared/content-image';
import { DataList } from '../shared/data-list';
import { DotLine } from '../shared/dot-line';
import { InlineText } from '../shared/inline-text';
import { LogoGrid } from '../shared/logo-grid';

/**
 * The tile ratio of a `poster` project image below md (design system 7.2b):
 * the poster's own proportions, never taller than 4:5. CSS cannot take the
 * larger of two ratios, so it is computed here. Null for any other image.
 */
export function posterRatio(image?: Pick<ImageRef, 'fit' | 'width' | 'height'>): string | null {
  if (image?.fit !== 'poster' || !image.width || !image.height) {
    return null;
  }
  return String(Math.max(image.width / image.height, 0.8));
}

/**
 * `sizes` of a project image (design system 7.2b). From md a `poster` fills
 * the height of the 16:9 band, so it is `f = min(9/16 × width/height, 1)` of
 * the container wide; below md it is full width. Any other image: `full`.
 */
export function projectImageSizes(image?: Pick<ImageRef, 'fit' | 'width' | 'height'>): string {
  if (image?.fit !== 'poster' || !image.width || !image.height) {
    return IMAGE_SIZES.full;
  }
  const f = Math.round(Math.min(0.5625 * (image.width / image.height), 1) * 10000) / 10000;
  return (
    `(min-width: 90rem) ${Math.round(1360 * f)}px, ` +
    `(min-width: 80rem) calc((100vw - 80px) * ${f}), ` +
    `(min-width: 48rem) calc((100vw - 64px) * ${f}), ` +
    'calc(100vw - 40px)'
  );
}

/**
 * Visual Stories: Sara's collective. Order from Sara's brief: hero, intro, three
 * offers, selected work, trusted by, team, contact; one button repeated.
 */
@Component({
  selector: 'app-visual-stories-page',
  imports: [
    RouterLink,
    PageHeading,
    ArrowLink,
    BlockButton,
    ContentImage,
    DataList,
    DotLine,
    InlineText,
    LogoGrid,
  ],
  templateUrl: './visual-stories-page.html',
  styleUrl: './visual-stories-page.scss',
})
export class VisualStoriesPage {
  private readonly content = inject(ContentService);
  protected readonly route = inject(CurrentRouteService);
  protected readonly site = this.content.site;
  protected readonly page = this.content.page('visual-stories');

  protected readonly sizes = IMAGE_SIZES;
  /** Offers: one per row below md, three per row above. */
  protected readonly offerSizes = '(min-width: 48rem) 33vw, calc(100vw - 40px)';

  private readonly contact = viewChild<ElementRef<HTMLElement>>('contact');

  /** Each project with its three lines as label / value rows; a hidden line is left out. */
  protected readonly work = computed(() => {
    const page = this.page();
    if (!page) {
      return [];
    }
    const labels = page.workLabels;
    return page.work.map((project) => ({
      ...project,
      posterRatio: posterRatio(project.image),
      imageSizes: projectImageSizes(project.image),
      rows: [
        { label: labels.challenge, value: project.challenge },
        { label: labels.done, value: project.done },
        { label: labels.result, value: project.result },
      ].filter((row): row is { label: string; value: string } => !!row.value),
    }));
  });

  /** The crew line split around the phrase set with the marker band, if any (10.8 item 6). */
  protected readonly crewLine = computed(() => {
    const page = this.page();
    const text = page?.contactLine ?? '';
    const emphasis = page?.contactLineEmphasis ?? '';
    const start = emphasis ? text.indexOf(emphasis) : -1;
    return start < 0
      ? { before: text, emphasis: '', after: '' }
      : {
          before: text.slice(0, start),
          emphasis,
          after: text.slice(start + emphasis.length),
        };
  });

  /**
   * "Work with us" leads to the contact block of this page: the router
   * scrolls to it; keyboard and screen reader users continue from there.
   */
  protected focusContact(): void {
    this.contact()?.nativeElement.focus({ preventScroll: true });
  }
}
