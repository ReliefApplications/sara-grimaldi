# Design system: Sara Grimaldi website

Version 2.9, 2026-12-08. Owner: designer. Replaces every 1.x version: the
look is new, the structure (routes, content, legal, accessibility) is kept.
This file is the single source of truth for the build. If something is not
specified here, ask the designer rather than guessing.

This document is self-sufficient. The design takes its level of ambition
from two reference sites (see the internal brief, which is not part of the
repository); nothing from them is reused. Draft legal copy is in
`legal-copy.md`.

Contents: 1 Principles, 2 Colour, 3 Typography, 4 Spacing and grid,
5 Breakpoints, 6 Shape, focus, motion, 7 Images, 8 Shell and components,
9 Home page, 10 Other pages, 11 Accessibility, 12 SEO, 13 Content model,
14 Dependencies and defaults, 15 Build order.

---

## 1. Principles

1. **Image first.** The first screen is a film image, edge to edge.
2. **One loud voice.** Very wide, very heavy uppercase type for the name,
   titles and labels. Everything else is quiet.
3. **Three colours.** Off-white, black, vermilion. Sections alternate between
   them as full-width fields.
4. **Two motifs, used everywhere.** The **record dot** (a solid vermilion
   circle) marks labels and separates items. The **highlight** (a vermilion
   block behind black text) marks emphasis, hover and the current item.
5. **A moving band** of territories and roles, and a second one of press
   names. Pausable, and still under reduced motion.
6. **Proof before work.** Collaborators' logos come before the films, and
   press mastheads run in the second band. Only logos Sara is cleared to use
   are shown; any organisation without one appears as its name in the site's
   type (8.15).
7. **Little prose on the home page.** Labels, names, titles, one statement.

---

## 2. Colour

Palette A "brun + terracotta" chosen by Sara on 2026-11-14 (softer than the
first black + orange); the home Films section now sits on ground.

| Token | Value | Use |
|---|---|---|
| `--color-ground` | `#F4F0E8` | Default page background; text on ink and on images |
| `--color-ink` | `#2A2623` | Text; dark sections; rules; borders |
| `--color-accent` | `#D97A55` | Record dot, highlight, accent sections (footer, press band) |
| `--color-muted` | `#5F5952` | Secondary text on ground |
| `--color-muted-on-ink` | `#B3ACA3` | Secondary text on ink |
| `--color-rule-on-ink` | `#4A443F` | Hairlines on ink |
| `--color-placeholder` | `#D9D7D0` | Image placeholder; `<mark>` background |

Contrast (WCAG 2.1, calculated):

| Foreground | Background | Ratio | Use allowed |
|---|---|---|---|
| ink | ground | 13.2:1 | All text |
| ground | ink | 13.2:1 | All text |
| ink | accent | 4.9:1 | All text |
| accent | ink | 4.9:1 | All text |
| muted | ground | 6.1:1 | All text |
| muted-on-ink | ink | 6.7:1 | All text |
| ink | placeholder | 10.4:1 | All text |
| accent | ground | 2.7:1 | **Not for text or control boundaries.** Decoration only (dots, bars) |
| ground | accent | 2.7:1 | **Not allowed for text** |

Rules:
- On accent, text is always ink. On ground, accent is never text.
- Text over a photograph is allowed only in the hero and only over the scrim
  specified in 9.1.
- Three surface types: `ground` (ink text), `ink` (ground text), `accent`
  (ink text). Each component below states its surface.

---

## 3. Typography

### 3.1 Families (both SIL Open Font License 1.1)

| Role | Family | File | Axes used |
|---|---|---|---|
| Everything except the accent word and quotes | **Archivo** (variable) | 1 woff2, roman | `wght` 400 to 900, `wdth` 62 to 125 |
| Accent word, pull quotes, inline film titles | **Fraunces** (variable) | 1 woff2, italic | `wght` 400, `opsz` auto |

Two font files in total. Inter and Fraunces roman are removed from the
project.

Where to get them:
- Archivo: the variable font `Archivo[wdth,wght].ttf` in the `ofl/archivo`
  folder of the `google/fonts` repository on GitHub (upstream:
  Omnibus-Type/Archivo), licence file `OFL.txt` alongside it. Needed as
  woff2, Latin subset. The Google Fonts CSS API serves that subset as a
  variable woff2 when requested with a current browser user agent
  (`family=Archivo:wdth,wght@62..125,100..900`); with a generic client it
  returns static files instead, which are not wanted. Download once and
  self-host; no font CDN at runtime.
- Fraunces italic: the file already in the project.
- Subset must include `é è ê ë à â ç î ï ô ù û œ Œ É È À Ç « » ’ – ●` and
  Italian `ì ò`. If `●` is missing from the subset, draw dots in CSS (they
  are specified as CSS shapes below anyway).
- `font-display: swap`. Preload both files. Keep the licence texts in the
  repository next to the fonts.
- Fallbacks: `--font-sans: "Archivo", "Arial Black", "Helvetica Neue", Arial,
  sans-serif;` `--font-serif: "Fraunces", Georgia, "Times New Roman", serif;`
- Widths are set with `font-stretch` (125%, 100%, 62%), weights with
  `font-weight`. No synthetic bold or italic: `font-synthesis: none`.

### 3.2 Styles

"Wide" = `font-stretch: 125%`. "Normal" = 100%. "Narrow" = 62%. Fluid sizes
run from a 360 px to a 1280 px viewport and are fixed outside it.

| Token | Width, weight, case | 360 | 1280 | `font-size` | Line height | Tracking |
|---|---|---|---|---|---|---|
| `mega` | Wide 900, uppercase | see 9.1 | see 9.1 | viewport-fitted | 0.86 | -0.01em |
| `giant` | Wide 900, uppercase | 34 px | 120 px | `clamp(2.125rem, 0.022rem + 9.348vw, 7.5rem)` | 0.92 | -0.01em |
| `display` | Wide 900, uppercase | 26 px | 72 px | `clamp(1.625rem, 0.5rem + 5vw, 4.5rem)` | 0.98 | -0.005em |
| `title` | Wide 800, uppercase | 19 px | 32 px | `clamp(1.1875rem, 0.87rem + 1.413vw, 2rem)` | 1.08 | 0 |
| `band` | see 8.5, uppercase | 26 px | 46 px | `clamp(1.625rem, 1.136rem + 2.174vw, 2.875rem)` | 1 | 0 |
| `label` | Wide 800, uppercase | 12 px | 14 px | `0.75rem`, `0.875rem` from lg | 1.3 | 0.03em |
| `nav` | Wide 700, uppercase | 13 px | 13 px | `0.8125rem` | 1.2 | 0.04em |
| `lead` | Normal 400 | 20 px | 26 px | `clamp(1.25rem, 1.103rem + 0.652vw, 1.625rem)` | 1.4 | 0 |
| `body` | Normal 400 | 17 px | 18 px from md | `1.0625rem`, `1.125rem` | 1.6 | 0 |
| `small` | Normal 400 | 15 px | 15 px | `0.9375rem` | 1.5 | 0 |
| `quote` | Fraunces italic 400 | 26 px | 44 px | `clamp(1.625rem, 1.185rem + 1.957vw, 2.75rem)` | 1.2 | -0.01em |

Rules:
- Uppercase is applied with CSS (`text-transform`), never typed in content.
  French capitals keep their accents.
- Wide uppercase words are long. Every `giant`, `display` and `title` block
  has `overflow-wrap: anywhere` and `hyphens: none`; nothing may cause
  horizontal scroll at 320 px. That is a last resort, not a layout: where
  a `title` sits in narrow columns, its size is capped by the column so
  the longest word fits (Visual Stories offers, 10.8 item 2, 2.8).
- Headings: `text-wrap: balance`. Body measure: max `66ch`.
- Emphasis in body text: weight 700. No italic sans.
- **Marked phrase in running text (2.7).** Where content marks a phrase of
  a `lead`, `body` or `small` line for highlighting (today only the Visual
  Stories crew line, 10.8 item 6), it keeps the line's face, size and
  weight (no 700, no italic) and gets the marker band (6.4). The band is
  the emphasis; weight is not added on top.
- **Accent word.** Where a phrase is marked for emphasis inside a `display`
  or `giant` text (the home statement), it is set in Fraunces italic 400,
  **not uppercase**, at 1.08 times the surrounding size, as a highlight (6.4).
- **Inline film titles** in prose: content convention `*Title*`, rendered as
  `<cite>` in Fraunces italic 400 at 1.05 times the surrounding size. No
  nesting, no other syntax; an unpaired asterisk prints as is. Built as text
  and elements, never by injecting HTML.
- **Placeholder marking**: a segment starting `[à compléter` or
  `[to be completed` up to the next `]` is wrapped in `<mark>`: background
  `--color-placeholder`, ink text, padding 0 4 px. The build warns while any
  remains.
- Numbers in meta lines: `font-variant-numeric: tabular-nums`.
- One `h1` per page; heading levels are never skipped; visual tokens are
  independent of heading level.
- Typographic characters live in content: `’`, `« »` with non-breaking
  spaces in French, `“ ”` in English, `–`.

---

## 4. Spacing and grid

Spacing scale (only these values): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128,
160 px (`--space-1` to `--space-11`).

| | Base (below 768) | md (768 to 1279) | lg (1280 and above) |
|---|---|---|---|
| Columns | 4 | 8 | 12 |
| Gutter | 16 px | 24 px | 24 px |
| Side margin | 20 px | 32 px | 40 px |
| Container | fluid | fluid | fluid up to 1360 px content (1440 px viewport), then centred |

"Full-bleed" = the element ignores the container and touches both viewport
edges. Section backgrounds are always full-bleed; their content sits in the
container unless stated.

Section vertical padding (`--section-pad`): 64 px base, 96 px md, 128 px lg.

---

## 5. Breakpoints

| Name | Media query | Checked at |
|---|---|---|
| base | none | 360 px |
| `md` | `(min-width: 48rem)` | 768 px |
| `lg` | `(min-width: 80rem)` | 1280 px |

---

## 6. Shape, focus, motion

6.1 **Shape.** Radius 0 everywhere except the record dot (circle). No
shadows, no gradients except the hero scrim.

6.2 **Rules.** Major rule: 2 px solid ink (on ink surfaces: 1 px
`--color-rule-on-ink`). Minor rule between rows: 1 px solid ink.

6.3 **Record dot.** A CSS circle, `0.5em` wide and high, `border-radius:
50%`, `display: inline-block`, vertically centred on the cap height
(`vertical-align: 0.08em`), `aria-hidden`. Colour: accent on ground and ink
surfaces, ink on accent surfaces.
- Before a section label: dot, then `0.6em` gap, then the label.
- As a separator in a line of items: `0.7em` margin each side. The dot is
  bound to the item before it (no line may start with a dot).

6.4 **Highlight.** Black text on a vermilion block: `background:
var(--color-accent); color: var(--color-ink); padding: 0 0.12em;
box-decoration-break: clone`. Used for: the accent word, link hover, the
current navigation item, hover on film titles. On accent surfaces the
highlight inverts: `background: var(--color-ink); color:
var(--color-accent)`.

**Marker band (2.7).** The accent-word band (`.t-accent-word`), adapted to
running text: a static highlight for a phrase marked in content (3.2), not
a hover state. Class `t-marker` in `src/styles/_type.scss`, next to
`t-accent-word`. Like the accent word it is a band measured from the font,
not the whole line box; unlike it, the face, size and weight do not change,
so the band is computed in the em of the line itself.

- Metrics (Archivo, units per em 1000): ascent 878, descent 210, cap
  height 686. The inline box (where an inline background is painted) runs
  from 0.878em above the baseline to 0.210em below it.
- The band covers the cap height plus the same margin above and below:
  `$marker-pad: 0.18` (em). Band from 0.866em above the baseline
  (0.18em over the caps) to 0.18em below it (over most of the
  descenders).
  - Height: cap + 2 × pad = **1.046em**.
  - Top, below the top of the inline box: ascent − cap − pad = **0.012em**.
- Exact CSS (values as SCSS variables derived from the metrics, as for
  the accent word):

  ```scss
  .t-marker {
    margin-inline-start: -0.12em;
    padding-inline: 0.12em;
    background: linear-gradient(var(--highlight-bg), var(--highlight-bg))
      0 0.012em / 100% 1.046em no-repeat;
    color: var(--highlight-text);
    font-weight: inherit; // overrides the bold of <strong>
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }
  ```

  `font`, `line-height` and `letter-spacing` are inherited: the line box
  does not grow. The negative start margin hangs the band's left padding
  into the side margin, so the first letter stays aligned with the text
  above; there is no negative end margin, so the word space after the band
  stays whole.
- **Wrapping.** Each line fragment gets its own band, with 0.12em padding
  at both ends (`clone`). Between the bands of two wrapped lines, the gap
  is line step − band = 1.4 − 1.046 = 0.354em in `lead`. The band never
  touches letters of the next or previous line (clearance about 0.33em).
  The band may end at the end of a line; trailing spaces are not painted.
  **Confirmed intent (2.8):** with `clone`, the −0.12em start margin
  repeats on every line fragment (as measured in Chrome). That is the
  intended look: on every line the band starts 0.12em (2.4 px at 360,
  3.1 px at 1280) left of the text edge, inside the side margin, and the
  letters of all lines stay aligned with the container edge. A browser
  that does not repeat the margin shows the wrapped lines indented by
  0.12em; accepted, no fix needed.
- **At `lead`** (the only use today):

  | Viewport | Font size | Line step | Band height | Band over caps / under baseline | Gap between wrapped bands |
  |---|---|---|---|---|---|
  | 360 | 20 px | 28 px | 20.9 px | 3.6 px | 7.1 px |
  | 768 | 22.66 px | 31.7 px | 23.7 px | 4.1 px | 8.0 px |
  | 1280 | 26 px | 36.4 px | 27.2 px | 4.7 px | 9.2 px |

- Accents on capitals (É) reach about 0.02em above the band; they are ink
  on ground there, which passes. Before Archivo loads (fallback fonts,
  `font-display: swap`) the band may sit up to about 0.03em off; accepted.
- **Contrast.** Text on the band is always `--highlight-text`: ink on
  accent, 4.9:1 (AA for text of any size). Never muted on the band
  (muted on accent is 2.3:1, fails).
- **Surfaces.** Ground and ink: accent band, ink text (the surface
  variables already say so). Not used on the accent surface (it would
  invert to an ink band, which is not what Sara asked for).
- **Forced colours** (`@media (forced-colors: active)`): `background:
  none`; the `<strong>` remains for assistive technology.
- Not a link: no hover or focus state, `cursor` unchanged.

6.5 **Focus.** `outline: 3px solid; outline-offset: 3px` on
`:focus-visible`, colour ink on ground and accent surfaces, ground on ink
surfaces and over the hero. Never removed, except the route-change `h1`
(section 11).

6.6 **Targets.** Confirmed: 44 × 44 px minimum hit area for every link or
button outside a sentence (stricter than the 24 px of WCAG 2.2 AA, on
purpose). Links inside a sentence or paragraph are exempt. The hit area may
be larger than the visible text (`min-height`, `min-width`, padding); hit
areas of neighbouring controls never overlap. Small text controls:

| Control | Visible look (unchanged) | Hit area |
|---|---|---|
| "Arrêter la vidéo" / "Stop the video" (7.5) | `small`, ground, underlined, no box | `display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; padding: 0` |
| Player close "Fermer la vidéo" / "Close the video" (7.5) | Becomes a box like the Menu button: `nav` style, 2 px ground border, background `--color-ink`, ground text, padding 0 16 px | Height 44 px. Hover and focus: background accent, text ink, border accent. Focus ring ground (6.5) |
| Language switcher (8.3) | Unchanged | The other-language link: `min-width: 44px; min-height: 44px`, text centred. The current language is plain text, not a target: natural width, `min-height: 44px` only for alignment. The `/` sits between them, outside both |
| Footer and legal links, band pause, Menu, Fermer | Unchanged | Already 44 px (8.4, 8.5, 8.13) |

6.7 **Motion.**
- Transitions: 150 ms ease-out on `color`, `background-color`,
  `border-color`.
- Film tiles: image `transform: scale(1.03)` over 400 ms ease-out on hover or
  focus (image is clipped by its tile).
- Bands move (8.5). Press panels unfold and fold on request (8.17).
  Nothing else moves. No scroll-triggered animation, no parallax, no page
  transitions.
- `prefers-reduced-motion: reduce`: no transitions, no scale, bands static,
  press panels open and close instantly, `scroll-behavior: auto`.

---

## 7. Images

7.1 **Two treatments.** The films' existing images are uneven: a few clean
frames, and posters with titles and festival laurels printed on them. Each
image declares how it is shown (`fit`):

| `fit` | For | How |
|---|---|---|
| `cover` | Clean frames; images whose printed title can be cropped away | Fills its tile, `object-fit: cover`, `object-position` from the image's `focus` value (default `50% 50%`) |
| `poster` | Posters and any image with a title printed across it | The tile is an ink field. The whole image is shown uncropped, centred, `object-fit: contain`, at 84% of the tile height (max 84% width), like a poster in a lightbox. Exception: Visual Stories project images, at every breakpoint (below md since 2.7, from md since 2.9), see 7.2b |

A poster is never cropped into a fake still. A `cover` crop must not cut
through printed lettering: either the lettering is entirely outside the crop
or the image is `poster`.

7.2 **Tile ratios.** Home lead film 16:9 (4:3 at base). Home secondary films
4:3. Films index 16:9. Film page lead 16:9. Gallery 16:9. Portrait of Sara
4:5. Visual Stories: hero fills its box (10.8), offers 4:5, projects 16:9
(`poster` projects: 7.2b, poster's own ratio below md, poster at full tile
height from md). Open Graph 1200 × 630.

7.2b **Poster in a Visual Stories project (below md: 2.7; from md: 2.9).**
A 16:9 tile at 360 px is 320 × 180, so a near-square poster at 84% of its
height is 171 × 151 px and its small print (festival laurels, partner
logos) is unreadable. Rule, for a project image with `fit: poster`, below
768 px:

- The tile takes the poster's own proportions: `aspect-ratio: {width} /
  {height}` from content, but never taller than 4:5 (ratio =
  `max(width / height, 0.8)`, computed in the component, since CSS cannot
  take a maximum of two ratios).
- The poster fills the tile: `height: 100%; max-width: 100%;
  object-fit: contain`, centred. No ink margin is visible when the ratio is
  the poster's own; a poster taller than 4:5 sits centred on the ink field
  at the full 4:5 height, ink showing left and right.
- Tile width: the full container (unchanged). Ink placeholder while
  loading (7.4), so the reserved box is the final box (no layout shift).

**From md (768 and above), revised 2.9.** Sara (2026-12): the Immunity
poster "reste trop petite" on desktop, "ça marche très bien sur
téléphone". The cause is layout, not pixels: at 84% of a 16:9 tile it is
639 × 567 at 1280, floating in a 1200 × 675 ink field next to full-bleed
16:9 frames. Decision: **the poster fills the full height of the same
16:9 ink band as its neighbours**, so every project image on the page is
exactly the same height and the poster touches the band's top and bottom
edges. Chosen over the alternatives: a tile at the poster's own ratio
would be 1200 × 1065 at 1280 (taller than the screen) and needs a cap that
lands at this same height anyway; a two-column layout gives a smaller
poster (about 690 × 612 in 7 of 12 columns) and breaks the identical
project rhythm (10.8 item 3).

- Tile: unchanged, `aspect-ratio: 16 / 9`, full container width, ink
  background (`--color-ink`), ink placeholder while loading. Its height
  is the cap: `container width × 9 / 16` (675 px at 1280, 765 px at 1440
  and wider). Nothing on the page gets taller than the other projects.
- Poster: `--poster-size: 100%` at every breakpoint (the md override to
  84% is removed), i.e. `height: 100%; max-width: 100%; width: auto;
  object-fit: contain`, centred. Ink shows only left and right (220 px
  each side at 1280). A poster wider than 16:9 is limited by
  `max-width: 100%` instead and gets ink above and below. Never cropped.
- Breakpoint: the switch stays at md (`(min-width: 48rem)`). The jump at
  768 (727 × 645 at 767 px, 20 px margins; 447 × 396 at 768 px) is accepted: from md the
  poster follows the band height of its neighbours.
- `sizes` (the poster is narrower than the container from md): computed
  in the component from the content `width / height` ratio `r`, with
  `f = min(0.5625 × r, 1)` rounded to 4 decimals:
  `(min-width: 90rem) {round(1360 × f)}px, (min-width: 80rem)
  calc((100vw - 80px) * {f}), (min-width: 48rem) calc((100vw - 64px) *
  {f}), calc(100vw - 40px)`. For Immunity (r = 1600 / 1419 = 1.1276,
  f = 0.6342): `(min-width: 90rem) 863px, (min-width: 80rem)
  calc((100vw - 80px) * 0.6342), (min-width: 48rem) calc((100vw - 64px) *
  0.6342), calc(100vw - 40px)`. With the current content (1152 × 1022,
  r = 1.1272) the same formula gives f = 0.6341 and 862px; the values
  follow the content, nothing is hard-coded. Non-poster projects keep
  `full`.
- Export: a **1600 px** file is **to be added when the 2000 × 1774
  original is supplied again** (it is currently unavailable). Until then
  the 1152 file is used as is (content stays `"width": 1152, "height":
  1022`, default widths), never upscaled. When the original returns:
  content `"width": 1600, "height": 1419, "widths": [480, 768, 1152,
  1600]`, the same top width as the TP+ and Woodkid images. 2000 is not
  needed: at 1440 and wider the poster is 863 CSS px, so 1600 gives 1.85
  device pixels per CSS pixel on a 2x screen, already sharper than the
  neighbours (1360 CSS px from a 1600 file). Same WebP quality as 7.4.

| Viewport | Tile | Poster shown (Immunity, 1600 × 1419, ratio 1.1276) | Neighbour (16:9) | 2.8 poster |
|---|---|---|---|---|
| 360 | 320 × 284 (the poster's ratio) | 320 × 284 | 320 × 180 | 320 × 284 |
| 768 | 704 × 396 (16:9) | 447 × 396 (100% height) | 704 × 396 | 375 × 333 |
| 1024 | 960 × 540 | 609 × 540 | 960 × 540 | 511 × 454 |
| 1280 | 1200 × 675 | 761 × 675 | 1200 × 675 | 639 × 567 |
| 1440 and wider | 1360 × 765 | 863 × 765 | 1360 × 765 | 725 × 643 |

At 1280 the poster has 1.42 times the area of 2.8 and the same height as
the frames around it. The laurels bottom left and the IRIS logo bottom
right stay whole at every width. This applies to any `fit: poster` image
in a Visual Stories project, and only there: the home page, the films
index and the film pages keep 7.1 (84% in an ink tile), unchanged.

7.3 **Hero image.** The poster frame of Sara's showreel video: a dancer in a
pale dress against black, 1920 × 1080, `fit: cover`, `focus: 55% 30%` at
every breakpoint. Its black ground merges with the band beneath it, so the
figure, the name and the red dots are the whole first screen. The showreel
(`reel` in home.json) plays over it on click: see 7.5. Caption optional. Alt text describes the frame in both languages. On
screens wider than 1920 px the image is upscaled, which the dark frame
tolerates.

7.3b **Frames with lettering.** A frame that carries printed text in part of
the picture is exported as a crop that excludes all of it, then used as
`cover`. If no crop of the needed ratio is free of lettering, the image is
`poster`.

7.4 **Delivery.** WebP, quality about 78, widths 480, 768, 1280, 1920 (hero
and full-bleed) or 480, 768, 1152 (tiles); `srcset` and `sizes` matching the
layout; `width` and `height` set; `loading="lazy"` and `decoding="async"`
except the hero and a film page's lead image (`loading="eager"`,
`fetchpriority="high"`). Placeholder colour while loading:
`--color-placeholder` (ink for `poster` tiles). Every image has alt text in
both languages.

7.5 **Video.**

**Home showreel: UNDER REVIEW (2026-11-17).** As built: the photo first;
after `ambientDelay` seconds on the first screen (content now says **1**;
this spec said 4), the showreel plays muted, looping and without controls
behind the scrim and the name (Vimeo `background=1&dnt=1`, cropped to fill,
fading in once loaded). Not started with `prefers-reduced-motion`,
Save-Data, or after "Arrêter la vidéo" in this visit. Controls in the hero
(bottom left below lg, above the name on the right from lg): a ground play
circle (56 px, 96 px from lg), "Voir la bande démo · 1:50" (then "Voir avec
le son" while the muted reel plays) opening the full Vimeo player with sound
over the hero, with a close button; and "Arrêter la vidéo" (WCAG 2.2.2).
Target sizes for these controls: 6.6.

The security audit found that the ambient reel loads Vimeo (IP address,
Vimeo's own cookies) before the visitor does anything. The user is choosing
between three options; this document does not pick one:

- **(a) Self-hosted muted loop, Vimeo on click.** A short silent excerpt of
  the reel, exported by us and served by the site itself, plays behind the
  name exactly as now (same delay, same stop rules, same "Arrêter la vidéo").
  Vimeo is loaded only when the visitor presses "Voir la bande démo". The
  hero looks the same; it costs one video file to produce and some page
  weight on the first screen.
- **(b) Photo only, Vimeo on click.** The hero is the still image (7.3);
  nothing moves in it. The play circle and "Voir la bande démo · 1:50" stay;
  "Voir avec le son" and "Arrêter la vidéo" disappear. Lightest and simplest;
  the first screen loses its motion, the `roles` band remains the only
  movement.
- **(c) Keep as built.** No visual change. Vimeo is contacted on arrival;
  the privacy notice must keep saying so (8.14, text for option c), and the audit
  finding stays open for the user to accept.

Once the user decides, this section will be rewritten as a plain spec.

**Film pages (as built).** No player is embedded. A film with a watch link
shows it as a block button opening the provider's page in a new window
(10.2); mode `none` shows the line "Film disponible sur demande" /
"Available on request" linking to Contact. A click-to-load facade (a
`<button>` over the lead image with a centred 96 px ink circle and a ground
triangle, iframe inserted only on click) is kept as a possible later
addition and is not to be built without a new decision.

---

## 8. Shell and components

### 8.1 Skip link

First focusable element. "Aller au contenu" / "Skip to content". Off-screen
until focused; then fixed top 8 px, left 8 px, accent background, ink text,
`nav` style, padding 12 px 16 px. Targets `<main id="contenu">`.

### 8.2 Header

Two variants.

**Standard (every page except home).** Surface ground. Height 64 px base,
72 px md and lg. 2 px ink rule under it. Not sticky.
- Left: wordmark "Sara Grimaldi", Wide 900 uppercase, a fixed 14 px at base
  and 20 px at md and lg (never scaled to the space left), ink, at least
  12 px clear of the language switcher. Below a 340 px viewport it breaks
  into two lines, "Sara" / "Grimaldi". Link to home, accessible name "Sara Grimaldi – Accueil" /
  "– Home".
- Right, lg: five nav links in `nav` style, 28 px apart, in this order:
  Films, Visual Stories, Presse, À propos, Contact (EN Films, Visual Stories,
  Press, About, Contact); then 28 px; then the language switcher. "Visual
  Stories" is a proper name and is not translated. Labels come from
  `site.nav`. Everything stays on one line at 1280 px; if a real measurement
  shows it does not, the gap between links drops to 24 px (not the font
  size).
- Right, below lg: language switcher, 12 px, Menu button.

**Home.** Same content and positions, but: `position: absolute` over the top
of the hero, no background, no rule, text in ground, and **no wordmark** (the
name is the hero). The left slot is empty.

Nav link states (standard; home in brackets):

| State | Style |
|---|---|
| Default | ink (ground) |
| Hover | highlight (6.4) |
| Focus-visible | ring (6.5) |
| Current page | highlight, `aria-current="page"`. On a film page, Films is current |

### 8.3 Language switcher

"FR" and "EN" in `nav` style, separated by `/`. Current language: plain
text, weight 800, `aria-current="true"`, plus visually hidden " – langue
actuelle" / " – current language". Other language: link to the same page in
the other language, `lang` and `hreflang`, visible code followed by visually
hidden " – English version" / " – version française" (no `aria-label`).
Hover: highlight. Wrapped in `<nav aria-label="Langue / Language">`. Hit
area of the link: 44 × 44 px; the current language is not a target (6.6).

### 8.4 Mobile menu (below lg)

- Button: "Menu" in `nav` style inside a 2 px border (ink; ground on home),
  height 44 px, padding 0 12 px. `aria-expanded`, `aria-controls`.
- Panel: native `<dialog>` opened with `showModal()`, reset to fill the
  viewport, transparent `::backdrop`. Surface **ink**. Top row: wordmark
  (ground), language switcher, "Fermer" / "Close" button (same box style,
  ground), `autofocus`.
- Links: the five nav items of 8.2, same order, stacked, `display` style,
  ground, each row min-height 72 px, 1 px `--color-rule-on-ink` between
  rows, starting 24 px under the top row. Hover and current: highlight.
  "Visual Stories" may wrap to two lines at 360 px (break between the words
  only); its row grows, the others do not. If the panel is taller than the
  viewport (landscape phones), the panel scrolls (`overflow-y: auto`) and the
  email follows the last link 24 px below instead of being pinned.
- Bottom, pinned 24 px from the bottom edge: email as a link, `small`,
  ground.
- Behaviour: focus trapped by the dialog; `Esc` closes; focus returns to the
  Menu button; page scroll locked (`overflow: hidden` on the root); choosing
  a link closes it. Appears and disappears without animation.

### 8.5 Band (moving)

A full-bleed strip of large uppercase items that scrolls horizontally.

| | Base | md | lg |
|---|---|---|---|
| Height | 56 px | 72 px | 88 px |
| Type | `band` token | | |

Items sit on one line, vertically centred, separated by record dots (6.3).

Two variants:

| Variant | Surface | Items | Dot colour | Direction, duration |
|---|---|---|---|---|
| `roles` | ink, ground text | The three film families and the role labels, interleaved: family, role, family, role, family, role | accent | right to left, 36 s per loop |
| `press` | accent, ink | Press outlets, unique, in press order: each as its logo (8.15, band size) or, without one, its name in type | ink | left to right, 48 s per loop |

Type inside the band:
- Families (variant `roles`) and outlet names shown as text (variant
  `press`): Wide 900.
- Logos in the `press` band: black artwork on the accent surface, shown as
  supplied (no filter). Separator dots have 1em margin each side in this
  variant.
- Role labels: **Narrow 700**, tracking 0.02em. The alternation of very wide
  and very narrow words at the same height is the band's signature.

Links: in `roles`, each family is a link to `/{lang}/films#{family}`; hover
and focus: highlight. Role labels and press names are plain text.

Mechanics:
- The track holds the item list twice; the second copy is `aria-hidden` and
  its links have `tabindex="-1"`. Animation: `transform: translateX(0)` to
  `translateX(-50%)` (reversed for `press`), linear, infinite.
- The first copy is a `<ul>`; the `roles` band is wrapped in
  `<nav aria-label="Familles de films / Film families">`.
- **Pause** (WCAG 2.2.2): the animation pauses while the pointer is over the
  band, while focus is inside it, and when the pause button is pressed.
- Pause button: at the right end of the band, above the track, 44 × 44 px,
  same surface colour as the band with a 2 px rule on its left edge (ground
  on ink band, ink on accent band). Icon drawn in CSS: two bars (pause) or a
  triangle (play), 14 px high, in the band's text colour. `aria-pressed`;
  accessible name "Mettre le défilement en pause" / "Pause the scrolling
  text", and when paused "Reprendre le défilement" / "Resume the scrolling
  text". One press pauses **both** bands; the state lasts for the page view
  and is not stored.
- **Reduced motion:** no animation, no second copy, no pause button; the band
  becomes a static strip: `height: auto`, items wrap, 12 px vertical padding,
  left-aligned in the container.

### 8.6 Section label

Record dot + text in `label` style. Ink on ground, ground on ink, ink on
accent. It is the section's `h2` unless a larger heading follows.

### 8.7 Links and buttons

**Text link (in prose):** ink, underline 2 px, offset 3 px. Hover:
highlight, no underline. External links in reference lists (press, socials)
open in a new tab with a trailing `↗` (`aria-hidden`) and visually hidden
"(nouvelle fenêtre)" / "(new window)".

**Arrow link:** text in `nav` style followed by ` →`, min-height 44 px,
underline 2 px, offset 6 px. Hover: highlight. Colour follows the surface.

**Block button:** full width of its column, height 64 px base and 72 px from
md, 2 px border, `title` style text left and `→` right, padding 0 24 px.

| Surface | Default | Hover and focus |
|---|---|---|
| ground | border and text ink, transparent | background ink, text ground |
| ink | border and text ground | background accent, text ink, border accent |
| accent | border and text ink | background ink, text accent |

No disabled states on this site.

### 8.8 Film tile

A link wrapping the image tile and the title.

1. Image tile at the ratio given by its context (7.2), treatment `cover` or
   `poster` (7.1), clipped.
2. 16 px.
3. Row: index number ("01", from display order) in `label`, muted; then the
   title; then the meta in `label`: family, dot, year, dot, duration. The
   meta sits to the right of the title, right-aligned, on full-width tiles
   from md and on half-width tiles from lg; otherwise it sits under the
   title, 8 px below, aligned with the title's left edge. A title must never
   be squeezed into breaking inside a word.
4. Title: `display` for the home lead film, `title` elsewhere.

| State | Style |
|---|---|
| Hover, focus-visible | Image scales (6.7); title becomes a highlight |
| Focus-visible | Ring around the whole tile |

### 8.9 Name wall (About page)

Collaborators' names with their roles, as rows. Used on the About page
only, always in its detailed form; the home page uses the logo grid (8.16).

- Each row: name in `title` style on the left; role in `small`
  (muted-on-ink) on the right, optional. Row min-height 64 px base, 80 px
  from md; 1 px `--color-rule-on-ink` above each row and below the last;
  content vertically centred. At base the role sits under the name (4 px
  gap, row padding 16 px vertical).
- Columns: 1 at base, 2 at md (48 px column gap), 3 at lg (48 px gap). Rows
  fill column by column.
- From md, the role sits beside the name only when both fit on one line;
  otherwise under it, as at base.
- Surface ink. Names are not links.
- A compact form (home) omits the roles; the detailed form (About) shows
  them.

### 8.10 Press row

What the row does depends on the item's content (2.6). The glyph after the
publication tells the visitor which: `↓` opens here, `↗` leaves the site,
`→` goes to another page of the site (10.2).

| The item has | The row is | Glyph after the publication |
|---|---|---|
| An `article` that opens (8.17), on the Press page | A disclosure button; the panel unfolds under it | `↓`, turning to `↑` when open |
| No article that opens, but a `url` or `scan` | A link, new tab | `↗` and hidden "(nouvelle fenêtre)" / "(new window)" |
| Neither | Plain text, not focusable | None |

On the film page, see 10.2 item 8.

- Publication: its logo (8.15, row size), left-aligned, when it has one;
  otherwise its name in `title` style.
- Description: `body`.
- Meta: `label`, muted, nowrap: year, dot, country, and when the article
  language differs from the page language, dot and its two-letter code,
  followed by visually hidden " – article en italien" / " – article in
  French".
- Base and md: stacked, 6 px gaps, 20 px vertical padding. lg: one row,
  publication cols 1–4, description cols 5–9, meta cols 10–12 right-aligned,
  first baselines aligned, 24 px vertical padding. 1 px ink rule between
  rows.
- Hover (linked and opening rows): the publication name or logo becomes a
  highlight. States of opening rows: 8.17.

### 8.11 Pull quote

Surface as its section. A 6 px accent bar on the left (ink on accent
surfaces), 24 px gap, text in `quote`, with the quotation marks of the
language. Attribution under it, 16 px, in `label`. Max width cols 1–10 at
lg.

### 8.12 Data list

A `<dl>` of rows: `dt` in `label`, muted; `dd` in `body`. 1 px ink rule
above each row and below the last, 12 px vertical padding. `dt` above `dd`
at base; from md, `dt` in a 160 px column, `dd` beside it.

### 8.13 Footer

Surface **accent**, ink text. Padding 64 px top, 24 px bottom (base); 128 px
and 32 px (lg). The `<footer>` carries `id="contact"` on every page except
Visual Stories, where the page's own contact section carries it (10.8
item 6; one id per page). It is the site's only contact block on every
page except the Contact page and Visual Stories.

1. Section label "Contact" (dot in ink).
2. 24 px. Invitation in `giant` (draft: "Un projet ? Parlons-en." / "A
   project? Let's talk."). Omitted on the Contact page.
2b. *Withdrawn in 2.7.* (Was: an optional page line under the
   invitation.) The Visual Stories crew line stays on the page, on ground,
   because its highlight is accent and would not show on the accent
   footer (10.8 item 6). Nothing page-specific is shown in the footer.
3. 32 px (48 px lg). Email link in `title` style but **not uppercase**
   (`text-transform: none`), underline 3 px, offset 6 px,
   `overflow-wrap: anywhere`. Hover: highlight (inverted, 6.4).
4. 64 px (96 px lg). 2 px ink rule. 16 px.
5. Bottom row in `nav` style, three groups: copyright "© {year} Sara
   Grimaldi"; legal links in `<nav aria-label="Informations légales / Legal
   information">` ("Mentions légales", "Confidentialité" / "Legal notice",
   "Privacy"); social links as text ("Instagram", "Vimeo", new tab). Links:
   hover highlight (inverted). 44 px hit areas, 24 px between links.
   DOM order everywhere: legal links, social links, copyright. Base and md:
   stacked in that order, 4 px apart. lg: one line, with the copyright
   placed visually first at the left (it is not focusable, so keyboard order
   is unaffected), legal links 48 px after it, social links at the right
   edge.

**Phone: not in the footer and not in the menu**, now or later. The phone
belongs on the Contact page only (10.5). Reason: the footer keeps one action
(the email), and on a phone Contact is two taps away (menu, Contact). This
supersedes the brief's earlier "Contact and footer" (brief, section 11).

### 8.14 Privacy notice

Behaviour unchanged from the built version; only the look changes.

- Content: `enabled`, `version`, `text`, `linkLabel`, `dismissLabel`,
  `regionLabel`. Link "Confidentialité" / "Privacy"; button "J’ai compris" /
  "Got it"; region "Cookies et confidentialité" / "Cookies and privacy".
- **Text (2026-11-17).** The built text (160 and 134 characters) runs to
  four lines at 360 px. Replacement, max **110 characters** including
  spaces in each language; it depends on the showreel decision (7.5):

  | Showreel option | FR | EN |
  |---|---|---|
  | (c) keep Vimeo ambient | "Ce site ne dépose aucun cookie et ne fait aucun suivi. Seul Vimeo en dépose, pour la vidéo d’accueil." (101) | "This site sets no cookies and does no tracking. Only Vimeo sets some, for the home page video." (94) |
  | (a) or (b), Vimeo on click | "Ce site ne dépose aucun cookie et ne fait aucun suivi. Vimeo n’est chargé que si vous lancez la bande démo." (107) | "This site sets no cookies and does no tracking. Vimeo loads only if you play the showreel." (90) |

  Use the row that matches the decision; until it is taken, the (c) row,
  since (c) is what is live. Typographic apostrophe `’`. When the text
  changes, raise `version` (to "3"), so visitors who dismissed the old text
  see the new one once. The privacy policy page must say the same thing as
  the row in use.
- `<aside aria-label>`; not a dialog; no focus trap, no focus move, no
  `aria-live`. In the DOM directly after the skip link. DOM order inside:
  text, link, button.
- **Base (below 768).** Fixed, 12 px from left, right and bottom. Surface
  ground, 2 px ink border, padding 16 px. Text `small` (15/22.5 px). Under
  it, 12 px gap, one row: text link (8.7, min-height 44 px) left, button
  right. **Max 160 px tall at 360 px in both languages**: text max three
  lines (3 × 22.5 + 12 + 44 + 32 + 4 = 159.5 px).
- **md and lg: one row**, so the box stays below Sara's name on Home. Fixed,
  left 24 px, right 68 px (the 44 px band pause button at the right edge,
  8.5, plus 24 px stays free), bottom 16 px at md and 24 px at lg; max
  width 1040 px (from lg the box ends at whichever comes first). Padding
  12 px 16 px. Flex row, `align-items: center`, 24 px gap: text (`flex: 1`,
  `small`), then link and button side by side (12 px gap, `flex: none`).
  Heights: max 96 px at 768 (text up to three lines), max 76 px at 1280
  (text one or two lines). Check on Home: at 1280 the box top is at most
  100 px above the viewport bottom, under the name (which starts 120 px up:
  88 px band + 32 px padding); at 768 it clears the play button.
- Button: height 44 px, 2 px ink border, `nav` style, padding 0 16 px; hover:
  background ink, text ground.
- The developer measures the real heights at 360, 768 and 1280 in both
  languages. If a text exceeds its line budget, tell the designer; do not
  shrink the type.
- While visible: `scroll-padding-bottom` on the root and extra bottom padding
  on the footer, both = notice height + 24 px.
- Dismissal: `localStorage` key `sg-privacy-notice` = `version`; nothing else
  stored; in memory only if storage is unavailable. If focus was inside,
  move it to the page `h1`.
- Rendered in the browser only, after reading storage; never in prerendered
  HTML. No animation. Hidden in print. `enabled: false`: not rendered,
  storage untouched.
- Without JavaScript: no notice. Only `404.html` has a `<noscript>` block
  (name, one sentence in both languages saying this page needs JavaScript,
  link to home, email).

### 8.15 Logo

The logos are small raster files of uneven shape and colour, with no vector
versions. Rules that make them sit together:

- **Only cleared logos.** An organisation has a logo only if the file is one
  Sara is allowed to use. Otherwise it is shown as its name (fallback
  below). Never fetch a logo from elsewhere.
- **Box, not height.** Each logo is fitted inside a box with `object-fit:
  contain`, centred, so wide wordmarks and tall emblems get comparable
  visual weight:

  | Size | Box (max width × max height) base | md | lg | Used in |
  |---|---|---|---|---|
  | grid | 112 × 36 px | 132 × 48 px | 156 × 56 px | Logo grid (8.16) |
  | band | 180 × 30 px | 220 × 36 px | 260 × 42 px | `press` band (8.5) |
  | row | 180 × 30 px | 200 × 34 px | 220 × 36 px | Press rows (8.10) |

- **Optical correction.** An optional `scale` per logo in content (0.7 to
  1.3, default 1) multiplies the box, to even out marks that look too heavy
  or too light. Start at 1 for all and adjust by eye.
- **Never upscale** a file beyond its pixel size at 1x. The boxes above stay
  within the files' sizes; on high-density screens some will be slightly
  soft, which is accepted until better files are supplied.
- **Colour treatment.**
  - On the **ground** surface (logo grid): logos keep **their own colours**;
    no grayscale or other filter. `mix-blend-mode: multiply` only, which
    makes any white box around a logo disappear into the ground, so
    transparent backgrounds are not assumed. A coloured box that belongs to a
    mark stays. No hover effect. The grid's black rules and even cells are
    what hold the different colours together.
  - On the **accent** surface (`press` band) and in press rows on ground:
    black artwork as supplied, no filter. A logo that is not black-only is
    not used on accent; show the name instead.
  - Logos are **never placed on the ink surface** (many are black) and never
    recoloured or inverted.
- **Alt text** is the organisation's name, nothing more. In the band's
  hidden second copy the alt is empty.
- **Fallback (no logo):** the name in Wide 800 uppercase, ink, centred in the
  same box area: 13 px (base), 14 px (md), 16 px (lg) in the grid, allowed to
  wrap to two lines; `band` token in the band; `title` in press rows.
- Stray edge lines left by cutting the files are cleaned at export.

### 8.16 Logo grid

Surface ground. A grid of equal cells, each holding one logo (8.15, grid
size) or one fallback name, centred both ways.

| | Base | md | lg |
|---|---|---|---|
| Columns | 2 | 5 | 5 |
| Cell height | 72 px | 112 px | 136 px |

- A logo or name never comes closer than 16 px to a cell edge; the box of
  8.15 shrinks if needed to keep that margin.
- Order: organisations with a logo first, then those shown as names, so the
  names form the end of the grid and never sit among the logos.
- Thin or pale marks that read too faintly get `scale` 1.3; heavy black
  marks stay at 1 or go down to 0.85.
- At base, when the number of items is odd, the last cell spans both
  columns, so no empty cell is left.

- 1 px ink rules between cells (inner lines only, none around the outside);
  2 px ink rule above and below the grid.
- Marked up as a `<ul>`; cells are not links.
- Order from content. If the last row is incomplete, its empty cells stay
  empty (rules still drawn).

### 8.17 Press article panel (2.6)

**Decision.** The article opens in the list, not on its own page. Most
items will hold a two-sentence excerpt or summary and a link, which would
make a thin page each, and the list is what holds the press page together:
the visitor keeps the years, the mastheads and their place. A URL fragment
per item covers sharing. If many authorised full texts arrive later,
article pages can be added from the same fields without a new model.

**Where.** Press page only (10.3). On the film page the same items link to
the Press page (10.2 item 8). Surface ground, like the page.

**When a row opens.** The item has an `article` (13) with at least one of
`body`, `excerpt`, `summary`. Otherwise the row stays exactly as in 8.10 (a
link, or plain text), with no glyph and no hover suggesting it opens. The
content decides the case; there is no case field.

| Case | Content present | Panel, in this order (each block only if it has content) |
|---|---|---|
| a. Full text | `body` (requires `reproduction: "authorised"`) | Title, byline, summary\*, language label\*, paragraphs with figures, rights line, links, close button |
| b. Excerpt | `excerpt`, no `body` | Title, byline, summary\*, language label\*, quoted excerpt, links |
| c. Broadcast, podcast, or any summary only | `summary`, no `excerpt`, no `body` | Title (optional), byline, summary, links |
| d. Nothing to read | No `article`, or none of the three | Not expandable (8.10) |

\* Only when the article's language differs from the page's (Language,
below).

#### Markup

```
<li id="{slug}">
  <h3 class="press-heading">
    <button type="button" id="{slug}-button" class="row grid"
            aria-expanded="false" aria-controls="{slug}-panel">
      <span class="publication">{logo or name}<span class="glyph" aria-hidden="true">→</span></span>
      <span class="description">…</span>
      <span class="meta">…</span>
    </button>
  </h3>
  <div id="{slug}-panel" class="panel" role="region" aria-labelledby="{slug}-button">
    <div class="panel-clip"><div class="panel-body">…</div></div>
  </div>
</li>
```

- `{slug}` is the file name without `.json` (`2015-le-monde`); it is also
  the fragment (Behaviour). Rows that do not open keep their 8.10 markup
  and still carry `id="{slug}"` on the `li`, so a fragment can scroll to
  them.
- A `<button>` may only contain phrasing content: description and meta are
  `<span>`s with `display: block`. The heading holds only the button.
- Button reset: no border, no background, `font: inherit`, `color:
  inherit`, `text-align: start`, `width: 100%`, `padding` as the 8.10 row,
  `cursor: pointer`. The 8.10 layout applies to the button unchanged
  (stacked below lg; cols 1–4, 5–9, 10–12 at lg). No ancestor of the button
  clips overflow, so the focus ring is never cut.
- The accessible name is the row's text (publication, description, meta,
  hidden language). No extra visible label such as "Lire la suite": the
  glyph and `aria-expanded` carry the state.
- Heading levels: page `h1`, year `h2`, row `h3`, article title `h4`.

#### Row states (opening rows)

| State | Publication | Glyph | Rest of the row |
|---|---|---|---|
| Closed | As 8.10 | `→` turned 90° (points down) | As 8.10 |
| Hover (only under `@media (hover: hover)`) | Highlight (6.4) on the name or behind the logo, as linked rows today | Unchanged | Unchanged; cursor pointer |
| Focus-visible | Highlight | Unchanged | Focus ring (6.5) around the whole button: 3 px ink, offset 3 px |
| Open | Highlight, kept while open: this is the "current item" use of 6.4 | Turned −90° (points up) | Unchanged |
| Open + hover or focus | Highlight | Up | Ring on focus-visible |

- Glyph: the text face's `→`, in the publication's `title` size and weight,
  8 px after the logo or the name, in the place where `↗` sits on linked
  rows; `display: inline-block`; ink. It is a flex item bound to the name,
  so it never starts a line on its own. The open state is never shown by
  colour alone: the glyph direction and `aria-expanded` carry it.
- No rule between an open row and its panel. The 1 px ink rule of the next
  row closes the panel.

#### Panel measures

The panel body sets `font-size` to `body` so that `ch` resolves in body
text, then `max-width: 66ch` (about 670 px at 18 px, to be measured in
the build; the cap, not the columns, sets the width from md). This is the
site's body measure (3.2).

| | 360 (base) | 768 (md) | 1280 (lg) |
|---|---|---|---|
| Text column | Container width (320 px) | Container, `max-width: 66ch` (≈ 670 of 704 px) | Grid cols 5–12, left edge on the description's, `max-width: 66ch` (≈ 670 of 792 px). Cols 1–4 stay empty |
| Panel top padding (after the row's own bottom padding) | 12 px (20 + 12 = 32 px from the row text) | 12 px (32 px) | 16 px (24 + 16 = 40 px) |
| Panel bottom padding (before the next row's rule) | 32 px | 40 px | 48 px |
| Block gap (between the numbered blocks below) | 24 px | 32 px | 32 px |

Blocks, top to bottom:

| # | Block | Element | Style | Spacing |
|---|---|---|---|---|
| 1 | Title | `h4`, `lang` = article language | `lead` size (20 → 26 px), weight 700, line height 1.4, not uppercase, ink, `text-wrap: balance` | — |
| 2 | Byline | `p` | `label`, muted, `tabular-nums`: date (`<time datetime>`), record dot (6.3), "Par {author}" / "By {author}". Either part alone without the dot; no byline when both are empty | 8 px under the title; block gap under the byline |
| 3 | Summary | `p` (page language, no `lang`) | `body`. In cases a and b it is preceded, 12 px above, by the label "En bref" / "In short" (`label`, muted, no dot). In case c no label | Block gap |
| 4 | Language label | `p` | `label`, muted, no dot: "En italien" / "In Italian" (13, `inLanguages`) | 12 px under it, the text it introduces |
| 5a | Paragraphs (case a) | `div lang` > `p` | `body` (17 / 18 px, line height 1.6), ink; inline film titles as 3.2; 16 px between paragraphs | Block gap |
| 5a | Figure (case a) | `figure` > `img` + `figcaption` | See Images, below | Block gap above and below |
| 5b | Excerpt (case b) | `blockquote lang` > `p` | 6 px accent bar at left (as 8.11), 16 px gap at base, 24 px from md; Fraunces italic 400 at `lead` size, line height 1.4, ink; quotation marks of the article's language added by the component: fr « … » (both spaces U+00A0), it «…», en “…”; with two paragraphs, opening mark on the first, closing on the last, 12 px between them | Block gap |
| 6 | Rights line (case a) | `p` | `small`, muted: "Texte reproduit avec l’autorisation de l’éditeur ({publication})." / "Text reproduced by permission of the publisher ({publication})." | Block gap above |
| 7 | Links | `ul` of arrow links (8.7) | See Links | Block gap above |
| 8 | Close (case a) | `button` | See Links | 16 px above |

**Images (case a only).** Images are shown only with `body`; elsewhere the
build warns and they are not rendered.
- Natural ratio, never cropped, no `fit`/`focus`: `width: 100%` of the text
  column, `height: auto` from `width`/`height`; if that would make it taller
  than `min(80svh, 720px)`, it is limited to that height with `width: auto`
  and stays left-aligned. No border, no shadow, radius 0.
- Placed after paragraph `afterParagraph` (1-based); without it, after the
  last paragraph, in content order.
- Delivery as 7.4: WebP, widths 480, 768, 1152; `sizes="(min-width: 48rem)
  680px, calc(100vw - 40px)"`; `loading="lazy"`, `decoding="async"`;
  placeholder `--color-placeholder`. Alt text in both languages, required.
- Caption, 8 px under the image, `small`, muted, max `66ch`: caption (page
  language), record dot, "Photo : {credit}" / "Photo: {credit}" (French with
  U+00A0 before the colon). Either part alone without the dot. No
  `figcaption` when both are empty.

**Links (block 7).** One arrow link per line at base and md, stacked with
no gap (each is 44 px high); at lg, side by side, wrapping, 32 px column
gap. Order:
1. The original (`url`): label by `medium` (13, press panel copy), with the
   duration for broadcasts ("Voir le reportage sur France 3 · 2:40"), then
   `↗` (`t-arrow-out`, `aria-hidden`) instead of `→`, and visually hidden
   "(nouvelle fenêtre)" / "(new window)". New tab, `rel="noopener
   noreferrer"`. `linkLabel`, if set, replaces the label.
2. The scan (`scan`), only when there is no `url`: "Voir la coupure de
   presse" / "See the press clipping", same new-tab treatment.
3. Extra `links`, in content order, same new-tab treatment.
4. The film (`relatedFilm`): "Voir la fiche du film" / "See the film page",
   internal, same tab, plain `→`.
No players are embedded, ever (privacy, 7.5): broadcasts and podcasts are
links out.

**Close button (block 8, case a only).** Styled as an arrow link but a
`<button>`: "Fermer l’article" / "Close the article", followed by `→`
turned −90° (points up), `nav` style, underline 2 px offset 6 px,
min-height 44 px, hover and focus highlight. Cases b and c have no close
button: they are short and the row stays on screen.

#### Motion

- Technique: the `.panel` is `display: grid; grid-template-rows: 0fr`
  (closed) or `1fr` (open); `.panel-clip` has `min-height: 0; overflow:
  hidden`. The content is anchored at the top, so the bottom edge comes
  down like a curtain. No fade, no slide of the text itself.
  (`interpolate-size` is not used: Chromium only.)
- Open: 320 ms, `cubic-bezier(0.2, 0, 0, 1)`. Close: 240 ms, same curve.
  Same durations whatever the panel's height.
- Glyph rotation: same duration and curve as the panel.
- Hidden when closed: `visibility: hidden` on `.panel` once closed, so
  nothing inside is focusable or read. Open: `transition: grid-template-rows
  320ms …, visibility 0s`; close: `transition: grid-template-rows 240ms …,
  visibility 0s 240ms`.
- `prefers-reduced-motion: reduce`: 0 ms for the panel and the glyph; any
  scroll in Behaviour is instant.
- No animation when a panel opens because of the URL on arrival, or when it
  closes to make room above the target (Behaviour).

#### Behaviour

- **Toggle.** A click, Enter or Space on the row opens its panel; again
  closes it. Focus stays on the button in both cases.
- **One at a time,** across the whole page (all years). Opening another row
  closes the open one.
- **Escape**, while focus is on an open row's button or inside its panel,
  closes it; focus goes to (or stays on) the button.
- **Scroll when another panel closes.**
  - The open panel is **below** the row being opened: it folds with its
    normal animation; nothing above the new row moves.
  - The open panel is **above** it: before anything paints, record the new
    row's `getBoundingClientRect().top`, close the old panel with no
    transition, read the top again and `scrollBy(0, after − before)`
    instantly. The new row stays at the same place on screen; then its panel
    unfolds. (Do not rely on CSS scroll anchoring: Safari does not do it.)
- **Scroll after opening.** If the panel's top + 160 px lies below the
  visible bottom (viewport height minus `--notice-space`), scroll down by the
  difference, but never so far that the row's top goes higher than 24 px
  from the viewport top. Smooth; instant under reduced motion. Otherwise no
  scroll.
- **Close button.** Folds the panel and moves focus to the row's button
  (`preventScroll`). If the row's top is then above the viewport, close
  without animation and scroll so the row's top is 24 px from the viewport
  top (instant).
- **Fragment.** Opening sets the URL to `…/presse#{slug}` with
  `history.replaceState` (no history entry: Back leaves the page, it does
  not step through panels). Closing removes the fragment the same way.
  Document title, canonical and `hreflang` never include the fragment.
- **Arrival with a fragment** (first load, a shared link): the item with that
  id opens without animation, the row is scrolled to the top with
  `scroll-margin-top: 24px` (set on every `li`), focus is not moved (11, no
  focus move on first load). A fragment naming a row that does not open just
  scrolls to it. An unknown fragment is ignored. `hashchange` while on the
  page does the same.
- **Arrival from inside the site** (the film page link, 10.2): as above, and
  focus moves to the row's button instead of the `h1` (the exception for
  anchors in 11).
- **Language switch.** The switcher's link to the other language keeps the
  fragment (`/fr/presse#2015-le-monde` ↔ `/en/press#2015-le-monde`); slugs
  are the same in both languages, so the same item is open.
- **Prerender.** Panels are in the prerendered HTML, closed. Without
  JavaScript they stay closed; this is accepted (the site needs JavaScript
  for its interactions everywhere).
- **Print.** As on screen: an open panel prints open; closed ones do not
  print. Links print their text only.

#### Language

- Original-language text (`title`, `excerpt`, `body`) is shown as written,
  never machine-translated, with `lang` = `articleLang` on its element.
- When `articleLang` differs from the page language:
  - the summary, if present, comes before the original text under "En
    bref" / "In short";
  - the language label ("En italien" / "In French"…) sits just above the
    original text;
  - the row's meta keeps its two-letter code and hidden text (8.10).
- When they are the same, cases a and b show no summary and no language
  label (the summary would repeat the text). Case c always shows its
  summary: it is the content.
- A summary is Sara's own short text in both languages (Content model). A
  translation of a full article is a reproduction too, so it is not a
  field; if a publisher authorises one, ask the designer.
- Dates are formatted in the page language with the built-in
  `Intl.DateTimeFormat`: fr "12 mars 2015" (day 1 as "1er mars 2015", which
  `Intl` does not do), en "12 March 2015"; month only: "mars 2015" /
  "March 2015".

#### Content checks (build warnings)

- `body` without `reproduction: "authorised"`: not rendered, build fails.
- `excerpt` over 450 characters in total, or `summary` over 300 characters
  in either language: warning.
- `images` without `body`: warning, not rendered. Image without alt in both
  languages: warning (11).
- An opening item with no `url`, `scan` or `links`: warning (case b and c
  need a way to the original).
- `date` whose year is not `year`: warning.
- No invented article text, ever, not even as a draft: until Sara supplies
  real text, an item stays in case d.

---

## 9. Home page (`/fr`, `/en`)

Order: hero, band `roles`, statement, collaborations, films, band `press`,
footer. Surfaces in that order: image, ink, ground, ground, ground, accent
(then a ground row), accent. DOM order is the same at every breakpoint.

### 9.1 Hero and first screen

The first screen is the hero plus the `roles` band, exactly filling the
viewport.

- Hero height: `calc(100svh - {band height})`, min 480 px, max 1000 px.
  Full-bleed. Surface: image.
- Image: 7.3, covering the hero.
- **Scrim** (over the image, under the text), two layers:
  - bottom: `linear-gradient(to top, rgba(14,14,14,0.90) 0%,
    rgba(14,14,14,0.60) 30%, rgba(14,14,14,0) 65%)`;
  - top: `linear-gradient(to bottom, rgba(14,14,14,0.65) 0,
    rgba(14,14,14,0) 180px)`.
  All hero text is ground on this scrim.
- Header (home variant, 8.2) at the top.
- **Bottom block**, in the container, bottom padding 20 px base, 28 px md,
  32 px lg:
  1. Role line in `label`, ground: role labels separated by record dots
     (accent). May wrap; no line starts with a dot.
  2. 12 px (16 px lg).
  3. `h1` "Sara Grimaldi" in `mega`, ground.
  4. Image credit, `small`, solid ground (no reduced opacity): draft
     "Image : {title of the film}" / "Image: {title}". Rendered only when
     the caption field is filled. Base and md: 12 px under
     the name. lg: on the role line's row, right-aligned.

**The name (`mega`).**

| | Lines | Starting `font-size` | Target |
|---|---|---|---|
| Base | 2: "Sara" / "Grimaldi" (forced break) | `15vw` | The line "GRIMALDI" spans the container width |
| md | 1 | `9.2vw` | The line "SARA GRIMALDI" spans the container width |
| lg | 1 | `9.2vw`, capped at `132px` from 1440 px | Same |

The values are starting points from estimated glyph widths. Measure in the
browser with the real font and adjust the `vw` factor so the longest line is
between 96% and 100% of the container width at 360, 768 and 1280 px. It must
never overflow, including with the fallback font: the `h1` has
`overflow: hidden` and `white-space: nowrap` per line as a safety net.

Left-aligned. No statement, button or other text in the hero.

Band `roles` (8.5) directly under the hero, full-bleed.

### 9.2 Statement

Surface ground: the first light field after the dark first screen. Padding
`--section-pad` at the top, 48 px at the bottom (64 px lg), because the
collaborations section follows on the same surface.

- The statement in `display`, ink, as a `<p>` (not a heading). Draft: "Je
  travaille l'émotion, quel que soit le format." / "I work with emotion,
  whatever the format." The emphasised phrase ("l'émotion" / "emotion") is
  the accent word (3.2): Fraunces italic, not uppercase, highlight.
- 32 px (48 px lg).
- Intro, 2 to 3 sentences, `lead`.
- Arrow link "À propos" / "About".

| | Statement | Intro | Arrow link |
|---|---|---|---|
| Base | full width | full width | 24 px under the intro |
| md | cols 1–8 | cols 1–6 | 24 px under the intro |
| lg | cols 1–11 | cols 1–7 | cols 9–12, aligned to the last line of the intro, right-aligned |

### 9.3 Collaborations

Surface **ground**. Padding 0 at the top (it continues the statement's
field), `--section-pad` at the bottom.

- Section label "Collaborations".
- 32 px (48 px lg).
- Logo grid (8.16) of the organisations flagged for home: logos where
  cleared files exist, names in type otherwise. **Exactly 15**, so the grid
  is three full rows from md, with no empty cell. Client organisations only;
  press outlets are in the band.
- 32 px. One sentence in `small`, muted (draft: "Films, portraits et
  campagnes pour des marques, des médias, des associations et des
  fondations." / EN equivalent), max cols 1–6 at lg.

### 9.4 Films

Surface **ground** (palette A, section 2; it was ink until 2026-11-14).
Titles ink, index numbers and meta `--color-muted`, block button in its
ground variant (8.7). `poster` tiles keep their ink field (7.1). Padding
`--section-pad`; it follows the collaborations section on the same field,
with no rule between them (the logo grid's 2 px bottom rule and the context
sentence close that section).

- Section label "Films choisis" / "Selected films". 32 px (48 px lg).
- Up to three film tiles (8.8), in the order of the home content list.

| | Film 1 (lead) | Films 2 and 3 |
|---|---|---|
| Base | full container width, tile 4:3, title `display` | stacked, full width, tile 4:3, title `title`; 48 px between films |
| md | full width, tile 16:9 | side by side, 4 cols each, tile 4:3; 64 px above |
| lg | full width (12 cols), tile 16:9 | side by side, 6 cols each, tile 4:3; 96 px above |

With only two films: the second is full width like the first. With one: just
the lead.
- 48 px (64 px lg). Block button (8.7) "Tous les films" / "All films", full
  container width.

### 9.5 Press band

Band `press` (8.5), full-bleed, directly after the films section (no gap).
Rendered only when there is at least one press item.

Under it, surface ground, a row in the container with 24 px vertical
padding: arrow link "Toute la presse" / "All press", right-aligned at md and
lg, left-aligned at base.

### 9.6 Footer

8.13, directly after.

---

## 10. Other pages

Every page: skip link, privacy notice, header (standard), `<main>`, footer.
Page head pattern unless stated: surface ground, padding 48 px top (72 px
md, 96 px lg) and 32 px bottom (48 px lg); `h1` in `giant`; 2 px ink rule
full-bleed under the head.

### 10.1 Films index (`/fr/films`, `/en/films`)

1. Page head: `h1` "Films". Under it, 24 px, one sentence in `lead`
   (cols 1–7 at lg).
2. Family navigation: three anchor links ("Fiction", "Documentaire",
   "Campagnes à impact" / "Fiction", "Documentary", "Impact campaigns") as
   bordered boxes: height 44 px, 2 px ink border, `nav` style, padding
   0 16 px, 8 px apart, wrapping; hover: background ink, text ground.
   `<nav aria-label="Familles de films / Film families">`. 32 px above,
   48 px below.
3. One section per family with at least one published film, ids `fiction`,
   `documentaire`, `impact`:
   - Heading row: `h2` family name in `display`; count in `label`, muted,
     right-aligned on the same baseline from md (under the name at base).
     2 px ink rule above the row, 24 px padding above the name, 32 px below.
   - Film tiles (8.8), 16:9, newest first. Base: 1 column, 48 px apart. md
     and lg: 2 columns, row gap 64 px. A lone film stays in the left column.
   - `--section-pad` between family sections.

### 10.2 Film page (`/fr/films/:slug`, `/en/films/:slug`)

1. Head (no rule, no `giant`): back link "← Films" (arrow link reversed);
   24 px; `h1` title in `display`, with the `lang` of its original language;
   16 px; data line in `label`: family, year, duration, roles, separated by
   record dots.
2. Lead image: **full-bleed**, 16:9, max-height `80svh`, treatment `cover`
   or `poster`; 32 px above. With video later: facade (7.5).
3. Pull quote (8.11) if the film has one: container, 64 px above and below
   (96 px lg).
4. Body. lg: left cols 1–7, right cols 9–12; below lg: stacked, 48 px
   apart.
   - Left: `h2` "Synopsis" as section label, then prose (`body`, first
     paragraph `lead`); 48 px; `h2` "Note d'intention" / "Director's
     statement" as section label, then prose.
   - Right: data list (8.12): Année, Durée, Genre, Pays, Langue(s), Format,
     Production, Avec le soutien de, Diffusion (only rows with content).
     Watch line or external button under it when relevant. In this narrow
     column the block button is 56 px high with its text in `nav` style, so
     its label stays on one or two lines.
5. Stills, if two or more: full container, 2 columns from md (16 px gap), 1
   at base; not links.
6. Selections and awards: section label; summary in `title` (e.g. "17
   sélections, 13 prix") if provided; list in 2 columns from md, `body`,
   1 px ink rules, awards in weight 700. More than 12: the rest in a native
   `<details>`.
7. Credits: section label; groups with `label` headings; rows role (`small`,
   muted) and name (`body`), 2 columns from md.
8. Press about this film: section label; press rows (8.10). Rows do not
   open here (2.6). A row whose item opens on the Press page (8.17) is a
   link, same tab, to `/fr/presse#{slug}` / `/en/press#{slug}`, with a
   plain `→` after the publication (no hidden new-window text); hover as
   linked rows. Other rows as 8.10.
9. Previous / next: full-bleed, two halves side by side from md (stacked at
   base), surface **ink**, each a link: `label` "Film précédent" / "Film
   suivant" (muted-on-ink), 12 px, title in `title`, ground; padding 48 px
   (64 px lg); 1 px `--color-rule-on-ink` between halves. Hover: half turns
   accent with ink text. Order follows the index; wraps around.

Sections 4 to 8 are separated by `--section-pad` and a 2 px ink rule at the
top of each.

### 10.3 Press (`/fr/presse`, `/en/press`)

Page head: `h1` "Presse" / "Press"; 24 px; one sentence in `lead` (cols
1–7 at lg), as built. Then press rows (8.10), newest first,
grouped by year: each year is an `h2` in `display`, muted, 64 px above, 16 px
below, with a 2 px ink rule above the first row of the group.

Rows with something to read open in place: press article panel (8.17), one
at a time across the whole page, each addressable as `#{slug}`.

### 10.4 About (`/fr/a-propos`, `/en/about`)

1. Head: `h1` "À propos" / "About" as section label; 24 px; the opening
   sentence (max 90 characters, three lines at lg) in `display`, cols 1–11 at lg. No rule.
2. 48 px (64 px lg). Portrait 4:5, `cover`: base full width; md cols 1–4;
   lg cols 1–5. Biography beside it (md cols 5–8, lg cols 7–12; under it at
   base, 32 px): first paragraph `lead`, rest `body`.
3. Career: section label "Parcours" / "Career"; data list (8.12), `dt` =
   period.
4. Collaborations: section label; logo grid (8.16) of all organisations;
   then, 64 px under it, a full-bleed ink section with the name wall (8.9)
   giving each collaborator's role. An optional credential badge (image from
   content, max 320 × 56 px, own colours and multiply as in 8.15, alt = its
   wording) may sit under the career list.
5. In development (only if items): section label "En développement" / "In
   development"; rows: title in `title`, format and status in `label` muted,
   optional sentence in `body`; 1 px ink rules.
6. Two block buttons side by side from md (stacked at base, 16 px): "Voir
   les films" / "View the films", "Contact".

Sections separated by `--section-pad`.

### 10.5 Contact (`/fr/contact`, `/en/contact`)

1. Page head: `h1` "Contact" in `giant`; 24 px; one sentence in `lead`.
2. 48 px. Email: section label "E-mail"; 12 px; address as a link,
   `font-size: clamp(1.25rem, 0.3rem + 4.2vw, 3.5rem)` (20 px at 360, 56 px
   from 1280), so the address stays on one line at 360 px, **not
   uppercase**, Wide 800, underline 3 px, offset 8 px,
   `overflow-wrap: anywhere`; hover: highlight.
3. 48 px. Groups, each a section label then the value in `title` style:
   "Téléphone" / "Phone", "Basée à" / "Based in", "Réseaux" / "Social"
   (text links, new tab). Base: stacked, 32 px apart. md and lg: one column
   per group (three with the phone, two without, each 4 of 12 columns at
   lg, left-aligned; no stretching).
   - **Phone, current state (2026-11-17): not shown anywhere.** The number
     that was published was a fictional placeholder; `phone.number` and
     `phone.display` are empty and the group is not rendered. Nothing on the
     site may say "téléphone" / "phone" as a way to reach Sara while it is
     empty (check the Contact meta description, 12).
   - **Once Sara gives the real number:** this group, first of the row,
     and nowhere else (not in the footer, not in the menu, 8.13). `tel:`
     link with the number in E.164 (`+33…`); visible text in international
     format with spaces (`+33 6 12 34 56 78`), `tabular-nums`, `nowrap`;
     hover highlight; 44 px hit area. Never a fictional number on the
     public site.
4. Optional secondary contact (content flag, off by default): section
   label from content, name and email in `body`.
5. Footer without its invitation line.

No form.

### 10.6 Legal pages

Routes: `/fr/mentions-legales`, `/en/legal-notice`, `/fr/confidentialite`,
`/en/privacy`. Linked from the footer and from each other; the privacy
policy also from the notice. Not in the navigation. `noindex`.

- Head: `h1` in `display`; 16 px; "Dernière mise à jour : {date}" / "Last
  updated: {date}" in `label`, muted (placeholder marker when empty);
  optional intro in `body`. 2 px ink rule.
- Body, 48 px under the head, cols 1–8 at lg, max `66ch`: sections in
  content order. Section heading: `h2` in `title` style at a fixed 20 px
  (22 px lg), 48 px above (none above the first), 12 px below, with an `id`.
  Paragraphs `body`, 16 px apart. Lists: disc, muted marker, padding-left
  20 px, 8 px between items. Order inside a section: paragraphs, list,
  `after` paragraphs, links (one text link per line). No inline code:
  technical names in the quotation marks of the language. Sections with
  `published: false` are not rendered.
- 48 px, 2 px ink rule, 24 px: one arrow link to the other legal page.

Section headings and draft copy: `legal-copy.md`.

### 10.7 Not found

Surface ground, `--section-pad` twice. `h1` "404" in `giant`; 16 px; "Cette
page n'existe pas." / "This page does not exist." in `lead`; 32 px; block
button "Retour à l'accueil" / "Back to home", max width 6 cols at lg.

### 10.8 Visual Stories (`/fr/visual-stories`, `/en/visual-stories`)

**Purpose.** Sara's offer for commissioned work with her all-women crew:
documentary, impact and brand films, for brands, institutions and media
(the priority audience of brief section 11). It is the one page written in
"nous" / "we" and the one page that sells; everything else on the site
presents the author. Order and copy are Sara's (2026-11-14). Second item in
the navigation (8.2). Same slug in both languages; "Visual Stories" is a
proper name and is not translated.

Shell: standard header (8.2, with its 2 px rule), then the hero directly
under it. Everything after the hero sits on **ground**: the intro (1b),
the sections, and the page's contact section (6); then the footer
(accent).

1. **Hero.** Full-bleed, surface image on an ink field.
   - Height `85svh` (fallback `85vh`), min 544 px, max 896 px.
   - Image: `hero` from content, `cover`, `focus` from content
     (`50% 45%`), eager with `fetchpriority="high"` (7.4), full-bleed
     `sizes`.
   - Scrim: one layer, `linear-gradient(to top, rgba(0,0,0,0.85) 0%,
     rgba(0,0,0,0.45) 40%, rgba(0,0,0,0) 75%)`. No top layer (the header
     is not over this hero; remove the one that is built).
   - Bottom block in the container, ground text, bottom padding 48 px,
     24 px between items: `h1` "Visual Stories" in `giant` (expected on two
     lines at every width, breaking between the words); positioning line in
     `lead`, max width 544 px; block button "Travaillons ensemble" / "Work
     with us" in its **ink** variant (8.7), width fit to its text (not full
     column), max 100%, `href="#contact"` (the footer, 8.13).
   - Contrast: as 11, checked over the lightest part of the image under
     the text: 4.5:1 for the positioning line, 3:1 for the `h1`.
   - Image crops: the wide set on landscape screens, the `portrait` set
     on screens held upright (`(orientation: portrait)`), as built. The
     intro (1b) changes nothing in the hero: same height, crops, scrim,
     `h1`, positioning line and button.
1b. **Intro (2.7, measure and spacing revised in 2.8).** Sara's words, directly under the hero and before
   "Ce que nous faisons". Three parts: a lead question, one paragraph
   (about 55 words), a closing line. No heading, no section label, no
   rule, no dot: whitespace alone sets it apart.
   - **Markup.** One `<div class="container grid">` placed in `<main>`
     right after the hero `<section>` (not inside it: the hero is a fixed
     height image box), holding one wrapper `<div>` with three `<p>`, in
     this order: question, paragraph, closing line. No `<section>`, no
     `role`, no `aria-label`: an unnamed `<section>` would not be exposed
     as a region anyway, so a `<div>` says what it is. With no heading
     between, the intro belongs to the `h1` "Visual Stories" in the
     outline and is read right after the hero button, before the `h2`
     "Ce que nous faisons". The question is a `<p>`, never a heading
     (Sara: no title; a question as a heading would create an empty
     section). Text rendered through the inline-text component
     (placeholder markers, `*Title*`); page language inherited.
   - **Type** (existing tokens only; all three in `lead`, Archivo Normal,
     line height 1.4, so the block reads as one larger-than-body text):

     | Part | Style | Colour | Wrap |
     |---|---|---|---|
     | Question | `lead`, weight **700** | ink (13.2:1) | `text-wrap: balance` |
     | Paragraph | `lead`, weight 400 | ink (13.2:1) | `text-wrap: pretty` |
     | Closing line | `lead`, weight 400 | `--text-muted` = `--color-muted`, 6.1:1 on ground (AA for all text) | `text-wrap: balance` |

     The closing line is "lighter" by colour, not italic: Archivo italic
     is not loaded (`font-synthesis: none` would show it roman), sans
     italic is excluded (3.2), and Fraunces italic is reserved for the
     accent word, quotes and film titles, where it would make the line
     louder, not quieter. `lead` sizes: 20 px at 360, 22.66 px at 768,
     26 px at 1280.
   - **Alignment.** Left-aligned (ragged right), on the container's left
     edge, like the `h1` above and the section labels below. Never
     centred or justified.
   - **Measure and spacing (revised 2.8, after Sara saw it live:** "trop
     d’air à droite et en haut et en bas", and she would like the
     paragraph on about three lines). Her latest word replaces the 60–70
     character measure of her first brief. All three parts run the **full
     container width** at every breakpoint (no column limit, no `max-width`
     on the text), type unchanged (`lead`):

     | | 360 (base) | 768 (md) | 1280 (lg) | 1440 and wider |
     |---|---|---|---|---|
     | Width | 320 px | 704 px | 1200 px | 1360 px (container max) |
     | `lead` size | 20 px | 22.66 px | 26 px | 26 px |
     | Characters per line (paragraph, at 0.43em per character, as measured by the reviewer) | about 37 | about 72 | about 107 | about 121 |
     | Paragraph lines, FR (334 characters) / EN (315) | 10 / 9 | 5 / 5 | 4 / 3 (3 full lines and a short one in FR) | 3 / 3 |
     | Question lines (weight 700), FR / EN | 2 / 2 | 1 / 1 | 1 / 1 | 1 / 1 |
     | Closing line lines, FR / EN | 2 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |
     | Padding above (from the hero's bottom edge) | 48 px (`--space-7`) | 64 px (`--space-8`) | 96 px (`--space-9`) | 96 px |
     | Question to paragraph | 16 px | 16 px | 16 px | 16 px |
     | Paragraph to closing line | 24 px | 24 px | 32 px | 32 px |
     | Padding below (to the top of the "Ce que nous faisons" label) | 48 px | 64 px | 96 px | 96 px |

     The padding is now one step **less** than `--section-pad` at every
     breakpoint (was one step more: 96 / 128 / 160): the intro reads as
     the continuation of the hero, not as a section of its own. The offers
     section that follows the intro gets `margin-top: 0` (the intro's
     bottom padding is the gap); without the intro it keeps
     `--section-pad`. Line counts are estimates; the developer measures
     them at 360, 768, 1280 and 1440 in both languages.
   - **Designer's note on the measure.** About 107 characters per line at
     1280 and 121 at 1440 is beyond the comfortable range for running
     text (up to about 90 to 100 at this size); it is accepted because
     the block is a single short paragraph, the line height stays 1.4 and
     Sara asked for it. I would not stop short of full width: any column
     limit puts the FR paragraph back on 4 to 5 lines at 1280, which is
     what she objected to. Exactly 3 lines in FR at 1280 would need about
     23.5 px type, which is not in the scale; not done. If the paragraph
     grows beyond about 340 characters it will take 4 lines at 1280;
     tell the designer rather than shrinking the type.
   - **Sara's phone question** ("trois lignes … pose des problèmes sur
     téléphone ?"): no problem. On a phone the same text simply wraps onto
     more lines (about 10 at 360 px, 37 characters each, a comfortable
     measure there); nothing is cut, scaled or hidden, and the wide lines
     exist only on large screens.
   - **French typography in content:** U+00A0 before `?`; `’`.
   - **Content:** `intro` in visual-stories.json (13). Absent, or
     `"show": false`: the block is not rendered and the offers keep their
     `--section-pad` margin. An empty part (e.g. no closing line) is not
     rendered; its gap goes with it.
   - Nothing moves; same layout in both languages.
2. **Ce que nous faisons / What we do.** `--section-pad` above (0 after
   the intro, 1b). Section
   label (`h2`), 32 px, then a `<ul>` of the three offers. Each: image 4:5,
   `cover`, `focus` from content, lazy; 16 px; title in `title` (`h3`);
   12 px; one line in `body`. Base: one column, 48 px apart. md and lg:
   three equal columns, gutter between, aligned at the top. Captions in
   content are not shown here (the alt text carries the description).
   - **Offer titles never break inside a word (2.8).** In three columns
     from 768 px, "DOCUMENTAIRE" (10.7em in `title`, measured) is wider
     than its column up to about 1020 px and broke as "DOCUMENTA / IRE".
     Rule: the offer title keeps the `title` style but its size is capped
     by the width of its own column, which must hold **11.5em** (the
     longest word, 10.7em, plus about 7% margin). On each offer `<li>`:
     `container-type: inline-size`; on its `h3`:
     `font-size: clamp(1.1875rem, calc(100cqi / 11.5), var(--size-title))`.
     One rule at every breakpoint, no media query; the layout (1 column,
     then 3) is unchanged. Floor 19 px (the `title` size at 360), ceiling
     the `title` token. Values (column = offer width; FR word
     "DOCUMENTAIRE" 10.7em, EN "DOCUMENTARY" 10.3em):

     | Viewport | Column | `title` token | Offer title | FR word / column |
     |---|---|---|---|---|
     | 360 | 320 px | 19 px | 19 px | 203 / 320 px |
     | 768 | 218.7 px | 24.77 px | 19.02 px | 203.5 / 218.7 px |
     | 1024 | 304 px | 28.39 px | 26.43 px | 282.8 / 304 px |
     | 1155 and wider | | | = `title` token (cap no longer binds) | |
     | 1280 | 384 px | 32 px | 32 px | 342.4 / 384 px |
     | 1600 | 437.3 px | 32 px | 32 px | 342.4 / 437.3 px |

     The other titles are shorter ("IMPACT"; "MARQUE ET RÉCIT" and
     "BRAND AND NARRATIVE" break between words, longest word "NARRATIVE",
     9 letters). Between 768 and about 1155 px the offer titles are
     smaller than the other `title` texts of the page; accepted, they sit
     in narrow columns under their own images.
   - **Content-proof.** The cap protects any word up to 11.5em (about 12
     to 13 wide capitals). `overflow-wrap: anywhere` stays only as the
     last resort against horizontal scroll (3.2). The content check
     warns when a word of an offer title has more than 12 letters
     (DOCUMENTAIRE has 12), so a longer word is seen before it breaks.
3. **Projets choisis / Selected work.** `--section-pad` above. Section
   label (`h2`), 32 px. One `<article>` per published project
   (`"published": false` is not rendered), strongest first, all identical:
   - 2 px ink rule on top; padding 48 px top and bottom; items 12 px apart
     unless stated.
   - Image (optional) 16:9, full container width, `cover` or `poster`
     from content, lazy; 24 px under it. A `poster` image takes its own
     proportions below md and fills the full height of the 16:9 ink band
     from md, with its own `sizes` (7.2b).
   - Category in `label`, muted. Title in `display` (`h3`), max width 24ch,
     with its `lang`. Meta in `label`, muted, items separated by record
     dots (6.3). Credits in `small`, 24 px under them.
   - Data list (8.12): "Le défi", "Ce que nous avons fait", "Le résultat" /
     "The challenge", "What we did", "The result".
   - 24 px, then the links that exist: arrow link "Voir la fiche du film" /
     "See the film page" (to the film page); arrow link to an external page
     (e.g. "Voir le reportage"), new tab, the arrow rotated as the social
     links (`t-arrow-out`), visually hidden "(nouvelle fenêtre)".
   - After the last project: 16 px, block button "Travaillons ensemble"
     again, **ground** variant, fit to its text, `href="#contact"`.
   - Same layout at every breakpoint; only the type sizes change.
4. **Ils nous font confiance / Trusted by.** `--section-pad` above. Section
   label, 32 px, logo grid (8.15, 8.16) of the names listed in content (six
   today): 2 columns at base (3 rows), 3 at md (2 rows), 6 at lg (one row).
5. **Les personnes derrière la caméra / The people behind the camera.**
   `--section-pad` above. Section label, 32 px, one paragraph in `lead`.
   Rendered only when the `team` field exists. When Sara supplies the
   portraits, names and roles, the designer will specify the team grid.
6. **Contact (2.7: as built, kept).** The 2.5 plan to remove this
   section and move the crew line to the footer is withdrawn: the crew
   line's highlight is accent, which cannot show on the accent footer.
   (The repetition with the footer noted in 2.5 remains an open question
   for Sara, not part of this spec.)
   - `<section class="container" id="contact" tabindex="-1"
     aria-labelledby>`, `--section-pad` above and below; it receives focus
     from both "Travaillons ensemble" buttons, without a visible outline
     (it is not a control). Surface ground.
   - Children: section label `h2` "Contact"; 32 px; `contactName` · email
     (text link, mailto) in `lead`; 24 px; block button `contactButton`
     ("Écrire" / "Write to us"), ground variant, fit to its text, mailto;
     **32 px** (was 24); the crew line.
   - **Crew line** (Sara, 2026-11-28: highlight it with the accent
     colour, as the accent word of the titles):
     - Style: `lead` (was `small`, muted), weight 400, **ink** (was
       muted). Reason for the larger size: a band on 15 px text looks like
       a hovered link and is only 16 px tall; at `lead` it matches the
       name and email line above and closes the page as a claim. Reason
       for ink: the whole line must be one colour, and muted text on the
       band would be 2.3:1.
     - Highlighted part: the first sentence **with its full stop**:
       "Équipe de tournage 100 % féminine." / "All-women film crew." (the
       crew is the page's differentiator; "Basée à Paris, disponible
       partout." stays plain). The full stop is inside the band, so no
       mark sits on the band's end padding.
     - Markup, on one template line (a line break would add spaces, as
       for the home statement): `<p class="t-lead crew-line"><strong
       class="t-marker">{emphasis}</strong>{after}</p>`, where the line is
       split at the first occurrence of `contactLineEmphasis` (before,
       emphasis, after, as the home statement is split). `<strong>`, not
       `<mark>` (reserved for placeholders, 3.2) and not `<em>`.
     - Band: the marker band (6.4), geometry table at `lead` there.
     - Width: the full container at every breakpoint, `text-wrap:
       pretty`. Expected lines (not measured): FR 3 at 360, 2 at 768, 1 at
       1280; EN 2, 1, 1. When the highlighted sentence wraps (FR at 360:
       "Équipe de tournage" / "100 % féminine. Basée à …"), each line
       fragment gets its own band, 7.1 px apart.
     - Content: "100 % féminine" is written with U+00A0 after "100" and
       after "%" (in JSON `100 % féminine`), so "%" never starts a line and
       "100 % féminine" stays together (also in `contactLineEmphasis`,
       which must match the line exactly).
     - Contrast: ink on accent 4.9:1, ink on ground 13.2:1.

Headings: one `h1` (hero), an `h2` per section label (the intro has
none), `h3` for offer and project titles; the page's "Contact" `h2`, then
the footer's.

SEO: see 12.

---

## 11. Accessibility (WCAG 2.1 AA)

- `<html lang>` follows the page language; film titles and foreign-language
  text carry their own `lang`.
- Landmarks: `header`, labelled `nav`s, `main`, `footer`. One `h1` per page
  (home: the name).
- Route change: focus moves to the `h1` (`tabindex="-1"`, no outline on that
  programmatic focus only), title updates, scroll to top except for anchors.
  Not on first load.
- Keyboard: everything operable; visible focus (6.5); bands pause on focus.
- Press panels (8.17): disclosure pattern (button in the row heading,
  `aria-expanded`, `aria-controls`, labelled region), Escape closes, focus
  never moved by opening or closing except to the row button when the
  panel's own close button disappears.
- Moving content: bands are pausable by a visible control and stop under
  reduced motion (8.5).
- Text over the hero image only on the scrim (9.1). Check the name and role
  line against the darkest and lightest parts of the image: minimum 4.5:1
  for the role line and credit, 3:1 for the name.
- Colour pairs only as allowed in section 2. Never accent text on ground.
- Uppercase is CSS only, so screen readers read normal words.
- Hover never reveals information unavailable otherwise.
- Zoom to 200% and reflow at 320 px without loss or horizontal scroll.
- Targets 44 × 44 px. Alt text required in both languages (build warns).
- New-tab links say so. Reduced motion honoured (6.7).

---

## 12. SEO and sharing

| Page | `<title>` | Share image |
|---|---|---|
| Home | "Sara Grimaldi – Réalisatrice et scénariste" / "Sara Grimaldi – Director and screenwriter" | Default |
| Films | "Films – Sara Grimaldi" | Default |
| Film | "{Titre} ({année}) – Sara Grimaldi" | The film's `shareImage`, else default |
| Visual Stories | "Visual Stories – Sara Grimaldi" (both languages) | Default |
| Press | "Presse – Sara Grimaldi" / "Press – Sara Grimaldi" | Default |
| About | "À propos – Sara Grimaldi" / "About – Sara Grimaldi" | Default |
| Contact | "Contact – Sara Grimaldi" | Default |
| Legal notice | "Mentions légales – Sara Grimaldi" / "Legal notice – Sara Grimaldi" (`noindex`) | Default |
| Privacy policy | "Confidentialité – Sara Grimaldi" / "Privacy – Sara Grimaldi" (`noindex`) | Default |

Meta descriptions from content, 120 to 160 characters. Two to adjust:
- **Visual Stories** (the built FR text is 166 characters and repeats the
  title): FR "Documentaire, films à impact, campagnes de marque : de vraies
  histoires, une exigence de cinéma. Une équipe de tournage 100 % féminine,
  basée à Paris." EN "Documentary, impact and brand films: real stories,
  cinematic craft. An all-women film crew based in Paris." (EN is under 120;
  acceptable, nothing to pad.)
- **Contact**: while no phone is published, the description must not end
  with "e-mail et téléphone" / "email and phone"; end with "par e-mail." /
  "by email." instead.

Open Graph and Twitter card on every page (`og:title`, `og:description`,
`og:image` 1200 × 630 with `og:image:alt`, `og:locale`, `og:type`).
`hreflang` alternates (`fr`, `en`, `x-default` to French) and canonical
from one configurable base URL.

**Default share image:** `content/images/share.jpg`, 1200 × 630 px, JPEG
(the format every sharing service reads), under 300 KB, cut from the
*Immunity* still used on the site (cyclist by the canal), without
lettering. Referenced from `site.seo.image` (`src`, `width`, `height`,
`alt` in both languages describing the frame). Tag omitted until the file
exists.

Theme colour: `#2A2623`.

Favicon: the record dot. One SVG, exactly:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#2A2623"/>
  <circle cx="16" cy="16" r="8" fill="#D97A55"/>
</svg>
```

---

## 13. Content model

Unchanged from the built model except the additions marked **new**. Every
text field is bilingual.

- **Site:** name; role labels (list); statement; statement emphasis; intro;
  email; phone (held in the Contact page content, shown there only; empty
  until Sara gives the real number); location; socials; secondary
  contact (heading, name, email, `show`, default off); footer invitation;
  legal link labels; default meta description; default OG image
  (`seo.image`: `images/share.jpg`, 1200, 630, bilingual alt); navigation
  labels (five, 8.2); UI strings, including band pause and resume labels;
  film index number is generated (no field).
- **Any page:** *withdrawn in 2.7* (was: optional `contactLine` in the
  footer).
- **Visual Stories (2.5, 2.7):** seo; heading; positioning; hero image
  (with its `portrait` crop); `workWithUs` (button label); **new (2.7)**
  `intro` (below); offers heading and three offers (title, text, image);
  work heading; work labels (challenge, done, result, film); work projects
  (category, title, title language, meta list, credits, challenge, done,
  result, optional image with `fit`, optional film slug, optional external
  link with label and URL, `published`); trusted heading and organisation
  names; team heading and optional team text; `contactHeading`,
  `contactName`, `contactButton` (used again, 10.8 item 6); `contactLine`;
  **new (2.7)** `contactLineEmphasis`.

**Visual Stories `intro` (2.7).** One optional object, placed after
`workWithUs` in the file. Every part is Text (`{ "fr": …, "en": … }`,
both required when the part is present), rendered with the inline-text
rules (placeholder markers, `*Title*`).

| Field | Type | Required | Notes |
|---|---|---|---|
| `show` | boolean | No (default `true`) | `false` keeps the block in content but off the site, as `team` and `challenge` do today. If the loader only drops `show: false` on text fields, extend it to this object |
| `question` | Text | Yes | The lead question, one sentence; build warns over 80 characters |
| `text` | Text | Yes | One paragraph; build warns over 450 characters |
| `closing` | Text | No | The isolated closing line; build warns over 80 characters |

```json
"intro": {
  "question": {
    "fr": "Un projet de film, une série photo à produire ?",
    "en": "A film project, a photo series to produce?"
  },
  "text": { "fr": "…", "en": "…" },
  "closing": {
    "fr": "Parlez-moi de ce que vous voulez montrer.",
    "en": "Tell me what you want to show."
  }
}
```

The FR texts are Sara's; the EN lines are draft translations for Sara to
validate; `text` is the paragraph from her brief.

**Visual Stories `contactLineEmphasis` (2.7).** Text. The part of
`contactLine` set with the marker band (6.4, 10.8 item 6), copied exactly
from the line in each language (same characters, including U+00A0). Same
mechanism as the home `statementEmphasis`: the first occurrence is
highlighted; empty means no highlight; when it is not found in the line,
the line is shown plain and the build warns. No markup in content.

```json
"contactLine": {
  "fr": "Équipe de tournage 100 % féminine. Basée à Paris, disponible partout.",
  "en": "All-women film crew. Based in Paris, available worldwide."
},
"contactLineEmphasis": {
  "fr": "Équipe de tournage 100 % féminine.",
  "en": "All-women film crew."
}
```
- **Home:** featured films (ordered list of references, up to 3). **New:**
  hero image (`src`, `width`, `height`, `alt`, `focus`, optional `caption`).
- **Image (everywhere an image is referenced). New fields:** `fit`
  (`cover` | `poster`, default `cover`) and `focus` (CSS `object-position`,
  default `50% 50%`).
- **Film:** slug; title; title language; family (`fiction` | `documentaire`
  | `impact`); year; duration; roles; logline; synopsis; statement;
  statement quote; proof line; data rows; credits groups; selections;
  selections summary; `watch` (mode, provider, id, external label and URL);
  lead image; stills; poster; `published`; order.
- **Press item:** publication; description; year; country; article language;
  URL or scan; related film. The `press` band lists unique publication names
  in press order. **New (2.6):** optional `article`, below.

**Press item `article` (2.6).** One optional object in each
`content/press/{slug}.json`; absent means case d (8.17). Existing fields
are unchanged (`url` and `scan` stay at the top level and feed the panel's
links). "Original" = a plain string in the article's language
(`articleLang`), not translated. "Text" = `{ "fr": …, "en": … }`, both
required.

| Field | Type | Required | Language | Notes |
|---|---|---|---|---|
| `medium` | `"print"` \| `"online"` \| `"tv"` \| `"radio"` \| `"podcast"` | Yes | — | Chooses the label of the link to the original |
| `title` | string | Yes in cases a and b; optional in c | Original | The article's or programme's own title, as published |
| `date` | string `YYYY-MM-DD` or `YYYY-MM` | No | — | Publication or broadcast date; its year should equal `year` |
| `author` | string | No | — | Name only, no "Par" |
| `summary` | Text | Yes in case c; optional in a and b | FR and EN | Sara's own words, 1 to 3 sentences, max 300 characters each |
| `excerpt` | string[] (1 or 2 paragraphs) | Case b | Original | Short quotation, max 450 characters in total, without outer quotation marks |
| `body` | string[] (paragraphs) | Case a | Original | Full text; only with `reproduction` |
| `reproduction` | `"authorised"` | Yes when `body` is set | — | Sara confirms the publisher's written permission |
| `_rights` | string | No | — | Internal note (who authorised, when); never displayed, like other `_` fields |
| `images` | array of image (below) | No | — | Case a only |
| `duration` | string `m:ss` | No | — | Broadcasts and podcasts; appended to the link label |
| `linkLabel` | Text | No | FR and EN | Replaces the default label of the link to the original |
| `links` | array of `{ "label": Text, "url": string }` | No | FR and EN labels | Further external links (e.g. the programme page) |

Image in `article.images`: the usual image reference (`src`, `width`,
`height`, `alt` Text, optional `widths`), plus optional `caption` (Text),
optional `credit` (string, the photographer or agency, not translated) and
optional `afterParagraph` (integer, 1-based). `fit` and `focus` are not
used.

Example (case b, shape only; the text values are not real):

```json
"article": {
  "medium": "print",
  "title": "…",
  "date": "2015-03-12",
  "author": "…",
  "summary": { "fr": "…", "en": "…" },
  "excerpt": ["…"]
}
```

**Press panel copy (2.6),** in `content/pages/press.json` under `panel`,
draft wording to be validated by Sara. `{publication}`, `{author}`,
`{credit}` are replaced by the item's values.

| Key | FR | EN |
|---|---|---|
| `read` (`print`, `online`) | Lire l’article dans {publication} | Read the article in {publication} |
| `watch` (`tv`) | Voir le reportage sur {publication} | Watch the report on {publication} |
| `listenRadio` (`radio`) | Écouter l’émission sur {publication} | Listen to the programme on {publication} |
| `listenPodcast` (`podcast`) | Écouter le podcast sur {publication} | Listen to the podcast on {publication} |
| `scan` | Voir la coupure de presse | See the press clipping |
| `film` | Voir la fiche du film | See the film page |
| `close` | Fermer l’article | Close the article |
| `inShort` | En bref | In short |
| `by` | Par {author} | By {author} |
| `photo` | Photo : {credit} (the space before the colon is U+00A0) | Photo: {credit} |
| `reproduced` | Texte reproduit avec l’autorisation de l’éditeur ({publication}). | Text reproduced by permission of the publisher ({publication}). |

The new-window hint is the existing `site.ui.newWindow` ("(nouvelle
fenêtre)" / "(new window)"). New in `content/site.json`, beside
`articleLanguages`: `inLanguages`, the language label of 8.17, one entry
per article language: `fr`: "En français" / "In French"; `it`: "En
italien" / "In Italian".
- **Organisation (new, replaces Collaboration):** name; optional logo
  (`src`, `width`, `height`, optional `scale`); kind (`client` | `press`);
  optional role and description (shown in the name wall); order; `home`
  flag. Alt text is the name. Press items refer to their organisation.
- **In-development item:** title; format and status; description.
- **About:** opening sentence; biography (paragraphs); portrait; career
  rows.
- **Privacy notice:** `enabled`; `version`; `text`; `linkLabel`;
  `dismissLabel`; `regionLabel`.
- **Legal page:** title; meta description; `updated`; intro; sections (`id`,
  heading, paragraphs, list, `after`, links, `published`); cross-link label.

Per-film values live in the content files, not here.

---

## 14. Dependencies and defaults

No dependency is required: no UI framework, icon set, animation or carousel
library, video SDK or font package. Glyphs used as text: `→ ← ↗`, and `→`
turned to point down or up (8.17). Dots, pause and play icons are CSS
shapes. Press panel dates use the browser's `Intl.DateTimeFormat`; the
panel animation is CSS (8.17).

| When this is missing | Use |
|---|---|
| Final wording | Draft copy, marked as draft in content |
| A clean frame for a film | Its poster, `fit: poster` |
| A cleared logo for an organisation | Its name in type (8.15) |
| The hero image | An ink field; the name and band still fill the screen |
| A film's watch link | Mode `none` |
| Default Open Graph image | No `og:image` tag |
| Phone number | Empty, not rendered (10.5); never a fictional number |
| Any legal fact | A visible placeholder marker; never an invented value |
| Optional blocks | Not rendered |

---

## 15. Build order

1. Tokens, fonts, shell (header, menu, footer), band.
2. Home page.
3. Films index, film page.
4. Press, About, Contact, legal pages, 404, privacy notice restyle.

## Change log

- 2.9 (2026-12-08), Sara's feedback that the Immunity poster is too small
  on desktop: from md, a `poster` image in a Visual Stories project fills
  the full height of its 16:9 ink band (was 84%), so it is as tall as the
  other project images; its own `sizes`; a 1600 px export for Immunity
  is to be added when the original is supplied again (until then the
  1152 file is used, never upscaled). Below md unchanged; other pages' posters unchanged (7.1, 7.2,
  7.2b, 10.8 item 3).

- 2.8 (2026-11-28), Sara's feedback on the live intro and the QA review:
  intro runs the full container width with less padding (48 / 64 / 96 px
  above and below), answer to her phone question (10.8 item 1b); offer
  titles capped by their column so no word breaks, with a content check
  (10.8 item 2, 3.2); marker band hang on every wrapped line confirmed
  (6.4).
- 2.7 (2026-11-28), Sara's brief for the Visual Stories page: new intro
  block under the hero, no heading, three parts in `lead` (10.8 item 1b,
  13); the crew line is highlighted with the new marker band, in `lead`
  and ink (6.4, 3.2, 10.8 item 6, 13 `contactLineEmphasis`); the page's
  contact section is kept as built and the footer page line is withdrawn
  (8.13, 10.8 item 6, 13); `poster` project images below md take the
  poster's own proportions, max 4:5 (7.1, 7.2, 7.2b, 10.8 item 3).
- 2.6 (2026-11-26), Sara's request to read press articles on the site:
  press rows open in place into an article panel, one at a time, each with
  its own `#{slug}` (8.17, new); press row behaviours and glyphs (8.10);
  film page press rows link to the Press page item (10.2); Press page head
  documents the intro sentence as built (10.3); motion and accessibility
  rules for the panel (6.7, 11); optional `article` object, panel copy and
  `inLanguages` (13); dates with `Intl` (14).
- 2.5 (2026-11-17), after the QA review of the live site: Visual Stories
  page specified (10.8, 7.2, 12, 13); navigation has five items (8.2, 8.4);
  home showreel marked under review with options a, b, c (7.5), film pages
  link out instead of embedding (7.5); home Films section on ground (9,
  9.4); phone: none shown until Sara gives the real number, then Contact
  page only (8.13, 10.5, 14); privacy notice: shorter text, one-row layout
  from md so it stays under the name (8.14); Visual Stories contact
  resolved in the footer, footer `id="contact"` and optional page line
  (8.13, 10.8); target sizes confirmed and applied to small text controls
  (6.6, 8.3); default share image `images/share.jpg` (12).
- 2.4 (2026-11-14): client logos in their own colours, not grayscale; the
  About badge follows (8.15, 10.4); last cell spans two columns at base when
  the count is odd (8.16).
- 2.3 (2026-11-14), after the full v2 build: `display` starts at 26 px so
  single long words fit at 360 px (3.2); wordmark fixed at 14 px at base
  (8.2); logo grid in 2 columns at base, logos before names, 16 px cell
  margin, exactly 15 on home (8.15, 8.16, 9.3); name wall role placement
  (8.9); About opening sentence max 90 characters (10.4); Contact email size
  (10.5); external button in the film page column (10.2).
- 2.2 (2026-11-14), after the first v2 build: hero is the showreel poster
  frame (7.3); statement back on ground, collaborations continue its field
  (9.2, 9.3); footer bottom row order (8.13); film tile caption rule (8.8);
  hero max height 1000 px (9.1).
- 2.1 (2026-11-14): logos for collaborators and press (8.15, 8.16, 8.5,
  8.10, 9.3, 10.4, 13); statement and films sections on ink (9.2, 9.4); hero
  image changed and rule for frames with lettering (7.3).
- 2.0 (2026-11-14): complete visual redesign (colour, type, imagery, shell,
  band, all page layouts). Routes, content model, legal pages, privacy
  notice behaviour and accessibility rules carried over from 1.6.
- 1.0 to 1.6 (2026-11-14): first direction, superseded.
