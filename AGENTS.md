# Sara Grimaldi website

Single source of instructions for coding agents (and humans) in this
repository. `CLAUDE.md` only imports this file.

## Project

Public website of Sara Grimaldi, director, screenwriter and producer
(réalisatrice). A static, bilingual Angular 22 site with no backend: French
first, English second, every page in both with a language switcher. Pages are
prerendered at build time and published on GitHub Pages by
`.github/workflows/deploy.yml` on each push to `main`.

- Repository: https://github.com/ReliefApplications/sara-grimaldi
- Live site: https://saragrimaldi.com/ (custom domain; the base href and site
  address come from GitHub Pages at build time, never from the code)
- Her previous site: https://saragrimaldi.com/work (placeholder content may
  come from it; old addresses are redirected, see `tools/redirects.json`).
- Inspiration: https://monicamedellin.com and https://www.wavesmadestudios.com.
  Their positioning is very targeted; Sara wants hers a bit broader, in the
  same spirit. They are references for mood, structure and quality only:
  never copy their layout one-to-one, never reuse their text, images, logos
  or font files. Screenshots, if any: `docs/design/references/`.

## Commands

Node.js 24 (`.nvmrc`), npm.

- `npm ci`: install
- `npm start`: dev server on http://localhost:4200 (`-- --fixtures` adds the
  test press items)
- `npm run content`: validate `content/` only
- `npm run typecheck`: strict type check of code and templates
- `npm test -- --watch=false`: content-tool and Angular tests, once
- `npm run format:check` / `npm run format`
- `SITE_URL=http://localhost:4300 npm run build`: production build plus
  post-build checks (`tools/check-dist.mjs`)

CI runs typecheck, format:check, tests, then the build. Run the same before
pushing (`.claude/skills/pre-push-check/SKILL.md`).

## Repository map

```
content/            all copy and image references (JSON) + images
src/app/core/       ContentService, content models and rules, routes, SEO
src/app/layout/     header, menu, language switcher, footer, privacy notice
src/app/pages/      one component per page
src/app/shared/     small presentational components
src/styles/         design tokens (_tokens.scss), type, layout
tools/              content build, dev server, post-build steps, redirects
docs/design/        design system (designer only)
docs/adr/           architecture decision records
```

## Rules

- **Stack:** latest stable Angular, standalone components, strict TypeScript
  (`strict`, `noUncheckedIndexedAccess`, `strictTemplates`), SCSS. No
  backend, no UI framework unless the designer justifies it. Prefer the
  smallest solution that works. **Ask before adding any dependency.**
- **Content (simple CMS):** every visible text, alt text and SEO string lives
  in `content/` and is read only through `src/app/core/content.service.ts`.
  No hard-coded copy in components. New field: add it to the content file,
  `src/app/core/content.models.ts` and, if required, `REQUIRED` in
  `src/app/core/content-rules.ts`. Keep the structure compatible with a
  Git-based CMS later.
- **Both languages:** translatable fields are `{ "fr": …, "en": … }`; URLs
  per language are in `PAGE_PATHS` (`src/app/core/site-routes.ts`).
- **Design:** tokens only from `src/styles/_tokens.scss`; the spec is
  `docs/design/design-system.md`.
- **Privacy by construction:** anything with `"published": false`,
  `"show": false` or a key starting with `_` must never reach `dist/`;
  `tools/check-dist.mjs` enforces it. Do not weaken that check.
- Avoid `any`; use `!` only where a value is guaranteed, with a comment.
- **Quality bar:** mobile first (check 360, 768, 1280 px), WCAG AA, optimised
  and lazy-loaded images, small bundle, page titles, meta descriptions and
  Open Graph tags.

## Team

File ownership (one owner per file, no shared files):

- designer: `docs/design/`
- developer: `src/`, `content/`, config files, `.github/`, `README.md`
- reviewer (review and QA): edits nothing
- security-privacy (audit before going public): edits nothing

Team lead rules:

- Coordinate, do not implement: never write application code or design specs
  yourself; delegate to the designer or the developer.
- Break work into small tasks with one owner each and no shared files.
- Wait for teammates to finish before summarising or moving on.
- Stop and ask the user before choosing a creative direction, adding a
  dependency, committing, or pushing to GitHub.
- After each phase, give a short status: done, in progress, blocked, and
  decisions needed from the user.
- Send every finished page to the reviewer and route its findings back to the
  right teammate.
- Before the first public deployment, and again before any launch on a custom
  domain, run the security-privacy agent and show the user its report.

## Read next

- [ARCHITECTURE.md](ARCHITECTURE.md): how the pieces fit together
- [CONTRIBUTING.md](CONTRIBUTING.md): workflow, conventions, definition of done
- [README.md](README.md): editing content, deployment, custom domain
- [docs/design/design-system.md](docs/design/design-system.md): design source
  of truth
- [docs/adr/](docs/adr/): why the main choices were made
