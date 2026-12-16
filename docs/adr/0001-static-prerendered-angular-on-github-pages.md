# 0001. Static, prerendered Angular site on GitHub Pages

- Status: Accepted
- Date: 2026-11-14

## Context

The site is a portfolio for one director: a few pages, a list of films and
press items, no accounts, no forms, no data to store. It must be fast, well
indexed and shared well on social networks, cheap to host, and easy to move
to a custom domain. The project brief (`CLAUDE.md`) asks for the latest
Angular with standalone components, no backend, and GitHub Pages deployed
by GitHub Actions.

## Decision

- Angular 22, standalone components, strict TypeScript, SCSS; no UI
  framework.
- `@angular/ssr` with `outputMode: "static"` (`angular.json`) prerenders
  every page in both languages and every published film to HTML at build
  time (`src/app/app.routes.server.ts`). There is no server at run time.
- GitHub Pages hosts `dist/sara-grimaldi/browser`, deployed by
  `.github/workflows/deploy.yml` on every push to `main`.
- The base href and the public address come from `actions/configure-pages`
  at build time (`--base-href`, `SITE_URL`), never from the code.
- GitHub Pages limits are handled by post-build scripts: `404.html` app
  shell for unknown URLs and deep links (`tools/spa-fallback.mjs`), HTML
  redirect pages for old addresses (`tools/redirects.mjs`).

## Consequences

- Every page has real HTML with its own title, description and sharing
  tags; it works without waiting for JavaScript and is easy to index.
- Hosting is free and needs no maintenance; the same build works on the
  project page and on the custom domain.
- Any content change needs a rebuild (a push to `main`, a few minutes).
- No server-side redirects, headers or forms: redirects are HTML pages, and
  a contact form would need an external service (a decision of its own).
- `@angular/ssr` and `@angular/platform-server` are build-time
  dependencies only.
