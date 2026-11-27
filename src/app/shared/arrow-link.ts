import { AfterViewChecked, Component, ElementRef, input, viewChild } from '@angular/core';

/**
 * Call to action that navigates (design system, 8.7): `<a appArrowLink …>Label</a>`.
 * `arrow="out"` turns the arrow to "↗" for a page of another site; on a
 * `<button>`, `arrow="up"` points it up, e.g. to fold a press article (8.17).
 */
@Component({
  selector: 'a[appArrowLink], button[appArrowLink]',
  host: { class: 't-nav' },
  // One line of text: a label too long for the width wraps, and the arrow
  // follows its last word.
  template: `<span class="label"
    ><span class="text" #text><ng-content /></span>
    @if (arrow() === 'next') {
      <span class="arrow" aria-hidden="true">&nbsp;→</span>
    } @else {
      <span class="arrow" aria-hidden="true"
        >&nbsp;<span [class]="arrow() === 'out' ? 't-arrow-out' : 'up'">→</span></span
      >
    }
  </span>`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      min-height: var(--target-size);
      color: var(--text);
      text-align: start;
    }

    .text {
      text-decoration: underline 2px;
      text-underline-offset: 6px;
    }

    :host(:hover) .text,
    :host(button:focus-visible) .text {
      padding: 0 0.12em;
      background: var(--highlight-bg);
      color: var(--highlight-text);
      text-decoration: none;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
    }

    .up {
      display: inline-block;
      transform: rotate(-90deg);
    }
  `,
})
export class ArrowLink implements AfterViewChecked {
  readonly arrow = input<'next' | 'out' | 'up'>('next');

  private readonly text = viewChild.required<ElementRef<HTMLElement>>('text');

  // A space typed around the label in a template (`{{ label }} <span…>`, a
  // line break before `</button>`) would be drawn, and underlined, before
  // the arrow. It is taken off after every check, since the label's text
  // can change; on the server too, so the prerendered page has none.
  ngAfterViewChecked(): void {
    trimLabel(this.text().nativeElement);
  }
}

/** Spaces, tabs and line breaks; never a non-breaking space, which is meant. */
const LEADING = /^[ \t\n\r\f]+/;
const TRAILING = /[ \t\n\r\f]+$/;

const isHidden = (node: Node): node is Element =>
  node.nodeType === 1 && (node as Element).classList.contains('visually-hidden');

/** The text nodes of a label in order, apart from those read by screen readers only. */
function visibleTexts(node: Node, found: Text[] = []): Text[] {
  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === 3) {
      found.push(child as Text);
    } else if (child.nodeType === 1 && !isHidden(child)) {
      visibleTexts(child, found);
    }
  }
  return found;
}

/**
 * Takes the spaces off both ends of the label as it is drawn. A part for
 * screen readers only that follows the label keeps a space before it, so
 * that "Voir le reportage (nouvelle fenêtre)" is still read as two words.
 */
export function trimLabel(label: HTMLElement): void {
  const texts = visibleTexts(label);
  for (const [list, pattern] of [
    [texts, LEADING],
    [[...texts].reverse(), TRAILING],
  ] as const) {
    for (const text of list) {
      const value = text.data.replace(pattern, '');
      if (value !== text.data) {
        text.data = value;
      }
      if (value) {
        break;
      }
    }
  }
  for (const hidden of Array.from(label.querySelectorAll('.visually-hidden'))) {
    const first = hidden.firstChild;
    if (first?.nodeType === 3 && hidden.previousSibling && !LEADING.test((first as Text).data)) {
      (first as Text).data = ` ${(first as Text).data}`;
    }
  }
}
