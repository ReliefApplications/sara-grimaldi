# Architecture

A static, bilingual Angular 22 site. There is no server at run time: the
build turns `content/` into a public copy, prerenders every page to HTML,
checks the result and publishes it on GitHub Pages. Decisions behind this
design are in [docs/adr/](docs/adr/).

```mermaid
flowchart LR
  C["content/*.json<br/>content/images/"] --> B["tools/build-content.mjs<br/>validate, filter, bundle"]
  B --> G[".generated/content/<br/>(public copy + build.json)"]
  G --> S["ContentService<br/>HTTP -> signals per language"]
  S --> P["Pages and components<br/>src/app/"]
  P --> R["ng build<br/>prerender (outputMode: static)"]
  R --> D["dist/sara-grimaldi/browser"]
  D --> F["postbuild: spa-fallback.mjs,<br/>redirects.mjs, check-dist.mjs"]
  F --> GH["GitHub Pages<br/>(.github/workflows/deploy.yml)"]
```

## Content pipeline

- **Source.** `content/site.json`, `content/pages/<page>.json`, and one file
  per entry in the collections `content/films/`, `content/press/`,
  `content/in-development/`, `content/organisations/`. Images are in
  `content/images/` (WebP sets in several widths).
- **Build step.** `tools/build-content.mjs` runs before `npm start`,
  `npm test` and `npm run build` (`npm run content` runs it alone). It
  validates every file against `src/app/core/content-rules.ts` (required
  fields, allowed values, limits; Node runs that TypeScript file directly, so
  it holds constants only), removes everything private (`"published": false`,
  `"show": false`, every key starting with `_` such as `_note` or `_source`,
  images used only by private content), bundles each
  collection into `collections/<name>.json` (file name becomes `slug`), adds
  French non-breaking spaces, and writes `build.json` (`SITE_URL`,
  `SITE_NOINDEX`). Output: `.generated/content/` (git-ignored), copied to
  `content/` in the build by the `assets` entry of `angular.json`.
- **Dev loop.** `tools/start.mjs` re-runs the content step on every change
  in `content/` and starts `ng serve`. `--fixtures` adds the fictional press
  items from `tools/fixtures/` (refused in production builds).
- **Types.** `src/app/core/content.models.ts` describes every file. A
  translatable field is `Text` (`{ fr, en }`); `Resolved<T>` is the same
  shape with each `Text` replaced by a string in the current language
  (`src/app/core/localize.ts`).

## Application

- **Bootstrap.** `src/main.ts` + `src/app/app.config.ts` (router, HttpClient
  with fetch, hydration, trailing-slash URLs). `src/main.server.ts` +
  `src/app/app.config.server.ts` are used only at build time for
  prerendering.
- **ContentService** (`src/app/core/content.service.ts`) is the single
  entry point to content. Each file is fetched once from `content/`,
  cached, and exposed as a `Signal` already localized to the current
  language (`undefined` until loaded). Components never call `HttpClient`.
- **Routing per language** (`src/app/core/site-routes.ts`). Two route trees,
  `/fr/…` and `/en/…`, built from `PAGE_PATHS` (the only place URLs are
  defined, e.g. `presse` / `press`). Each route carries `{ lang, page }` in
  its data; `CurrentRouteService` (`src/app/core/current-route.ts`) exposes
  them as signals, and the language switcher
  (`src/app/layout/language-switcher.ts`) maps the current page to the other
  language. Pages are lazy loaded.
- **Prerender list** (`src/app/app.routes.server.ts`): every page in both
  languages plus one page per published film (read from
  `.generated/content/collections/films.json`). Anything else is rendered
  in the browser via `404.html`.
- **SEO** (`src/app/core/seo.service.ts`, called from `src/app/app.ts`):
  document language, title, description, Open Graph tags, canonical and
  `hreflang` links, optional `robots`, built from each page's `seo` block
  and `build.json`.
- **Components.** `src/app/layout/` (shell: header, mobile menu, footer,
  privacy notice), `src/app/pages/` (one per page), `src/app/shared/`
  (small presentational pieces: film tile, logo grid, band, content image,
  press row and article panel). All standalone.
- **Styles.** Design tokens from `docs/design/design-system.md` are CSS
  custom properties defined once in `src/styles/_tokens.scss`; type styles
  in `src/styles/_type.scss`, surfaces in `src/styles/_layout.scss`,
  breakpoints in `src/styles/_breakpoints.scss`, all pulled in by `src/styles.scss`. Fonts are
  self-hosted in `public/fonts/` and preloaded in `src/index.html`.

## Build and post-build

`npm run build` = `build-content.mjs --production` + `ng build` (production
configuration, `outputMode: "static"`), then the `postbuild` script:

1. `tools/spa-fallback.mjs`: publishes the app shell as `404.html` (GitHub
   Pages serves it for unknown URLs, so deep links and refreshes reach the
   Angular router) and adds the trailing slash to the prerendered root
   redirect (the router's `{ path: '', redirectTo: DEFAULT_LANG }` in
   `src/app/core/site-routes.ts`), so `/` goes straight to `/fr/`.
2. `tools/redirects.mjs`: writes a small redirect page for each old address
   in `tools/redirects.json` (GitHub Pages has no server-side redirects).
3. `tools/check-dist.mjs`: fails the build if private content, fixtures or
   unexpected files are in `dist/`, if a page lacks title, description,
   canonical or language links, if the site address is `http://` (except
   localhost), or if a redirect is broken.

Unit tests: Vitest through `ng test` (`src/**/*.spec.ts`) and Node's test
runner for the tools (`tools/*.test.mjs`).

## Deployment

`.github/workflows/deploy.yml` runs on push to `main` (and manually); on pull
requests it runs the same checks and build but does not deploy. On `main`:
`npm ci`, type check, format check, tests, then
`actions/configure-pages` gives the published address; the build gets it as
`--base-href` (path) and `SITE_URL` (full address), so neither the GitHub
Pages project path nor the custom domain is written in the code. The
`dist/sara-grimaldi/browser` folder is uploaded and deployed with
`actions/deploy-pages`. Custom domain and HTTPS are set in the repository's
Pages settings (see [README.md](README.md#how-deployment-works)).
