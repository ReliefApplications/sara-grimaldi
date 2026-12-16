# AGENTS.md

Guide for coding agents (and humans) working in this repository. Tool
neutral. Claude Code users: `CLAUDE.md` holds the team rules (roles, file
ownership, when to stop and ask).

## Project

The public website of Sara Grimaldi, director, screenwriter and producer: a static,
bilingual (French first, English) Angular 22 site with no backend. Every
page is prerendered to HTML at build time and published on GitHub Pages by
`.github/workflows/deploy.yml` on each push to `main`. All wording and image
references live in `content/` as JSON files; the app reads them only through
`src/app/core/content.service.ts`.

## Commands

Node.js 24 (`.nvmrc`), npm (`package-lock.json`).

| Task                                    | Command                                        |
| --------------------------------------- | ---------------------------------------------- |
| Install (exact lockfile versions)       | `npm ci`                                       |
| Dev server on http://localhost:4200     | `npm start`                                    |
| Dev server with the test press items    | `npm start -- --fixtures`                      |
| Validate `content/` only                | `npm run content`                              |
| Type check (code and templates, strict) | `npm run typecheck`                            |
| Tests (content tools + Angular, once)   | `npm test -- --watch=false`                    |
| Check formatting / fix formatting       | `npm run format:check` / `npm run format`      |
| Production build (+ post-build checks)  | `SITE_URL=http://localhost:4300 npm run build` |

CI runs, in order: `npm ci`, `npm run typecheck`, `npm run format:check`,
`npm test -- --watch=false`, then the build. Run the same before you push
(see `.claude/skills/pre-push-check/SKILL.md`).

## Repository map

```
content/            all copy and image references (JSON) + images; content/README.md
src/app/core/       ContentService, content models and rules, routes, SEO, helpers
src/app/layout/     header, menu, language switcher, footer, privacy notice
src/app/pages/      one component per page (home/, films, film, press, about, ...)
src/app/shared/     small presentational components (tiles, bands, logos, images)
src/styles/         design tokens (_tokens.scss), type, layout, breakpoints
tools/              content build, dev server, post-build steps, redirects, tests
public/             favicon and self-hosted fonts
docs/design/        design system (owned by the designer, read only)
docs/adr/           architecture decision records
.github/workflows/  deploy.yml (test, build, publish to GitHub Pages)
```

## Rules

- **No hard-coded copy.** Every visible text, alt text and SEO string comes
  from `content/`. Add a field to the content file, its type to
  `src/app/core/content.models.ts`, and, when required, its key to
  `REQUIRED` in `src/app/core/content-rules.ts`.
- **Content only through `ContentService`.** Components never fetch files
  themselves; the service returns signals already resolved to the current
  language.
- **Both languages, always.** Every page exists in French and English;
  translatable fields are `{ "fr": …, "en": … }`. URLs per language are in
  `PAGE_PATHS` (`src/app/core/site-routes.ts`).
- **Design tokens only** from `src/styles/_tokens.scss`; the spec is
  `docs/design/design-system.md`. Do not edit `docs/design/`.
- **Privacy by construction.** Anything with `"published": false`,
  `"show": false` or a key starting with `_` (`_note`, `_source`) must never reach `dist/`; `tools/check-dist.mjs`
  enforces it. Do not weaken that check.
- **Strict TypeScript** (`strict`, `noUncheckedIndexedAccess`,
  `strictTemplates`). Avoid `any`; use `!` only where a value is guaranteed,
  with a comment saying why.
- **Ask before adding any dependency.** Do not commit or push without the
  team lead's go-ahead.
- Mobile first; check 360, 768 and 1280 px; WCAG AA.

## Read next

- [ARCHITECTURE.md](ARCHITECTURE.md): how the pieces fit together.
- [CONTRIBUTING.md](CONTRIBUTING.md): workflow, conventions, definition of done.
- [README.md](README.md): editing content, deployment, custom domain.
- [content/README.md](content/README.md): press articles.
- [docs/design/design-system.md](docs/design/design-system.md): design source of truth.
- [docs/adr/](docs/adr/): why the main choices were made.
