# Contributing

Thanks for helping with Sara Grimaldi's website. If you only want to change
a text or an image, read [README.md](README.md#change-a-text-or-an-image):
no code is needed. This page is for changes to the code, the tools or the
deployment. How the system fits together: [ARCHITECTURE.md](ARCHITECTURE.md).

## Setup

1. Install Node.js 24, recommended (the version in `.nvmrc`; with nvm:
   `nvm use`). `package.json` `engines` also accepts 22.22.3+ and 26+.
2. Install the exact dependency versions from `package-lock.json`:

   ```bash
   npm ci
   ```

3. Start the dev server and open http://localhost:4200:

   ```bash
   npm start
   ```

   Edits in `content/` are picked up on save. `npm start -- --fixtures`
   also shows the fictional press items of `tools/fixtures/`.

## Day-to-day commands

```bash
npm run typecheck                              # strict TypeScript, code and templates
npm test -- --watch=false                      # content tools tests + Angular unit tests
npm run format                                 # Prettier on src/ and content/
npm run format:check                           # what CI runs
SITE_URL=http://localhost:4300 npm run build   # production build + post-build checks
```

`SITE_URL` is required for any production build (it is written into
canonical and sharing links). The output is `dist/sara-grimaldi/browser`.

## Branches and commits

- `main` is deployed automatically on every push (and can be redeployed by
  hand: Actions → Deploy to GitHub Pages → Run workflow).
- Pull requests to `main` (including Dependabot's) run the same checks and
  build, without deploying. Merge only when that run is green.
- Small changes go straight to `main`, after running the checks below
  locally (`.claude/skills/pre-push-check/SKILL.md`). A pull request from a
  short-lived branch is optional, for changes that need a review.
- Dependabot opens grouped update pull requests once a month
  (`.github/dependabot.yml`). TypeScript only gets patch updates there: it
  moves with Angular (`ng update`), which supports one TypeScript minor at a
  time.
- Commit subjects are short, in English, in the imperative or descriptive
  style, prefixed by the area they touch, as in the history:
  - `Films: watch links for Il bosco incantato and Endométriose`
  - `Visual Stories: project poster fills the band height on desktop`
  - `Old addresses: redirect the former site's URLs to the new pages`
  - `About: new portrait of Sara`
- One topic per commit. Note notable changes in [CHANGELOG.md](CHANGELOG.md).
- Record a significant technical decision as a new file in
  [docs/adr/](docs/adr/).

## Who owns what

From [AGENTS.md](AGENTS.md):

| Area                                                      | Owner                            |
| --------------------------------------------------------- | -------------------------------- |
| `docs/design/` (design system)                            | designer                         |
| `src/`, `content/`, config files, `.github/`, `README.md` | developer                        |
| Review and QA                                             | reviewer (edits nothing)         |
| Security and privacy audit before going public            | security-privacy (edits nothing) |

The design system (`docs/design/design-system.md`) is the source of truth
for the UI. If a spec is missing or unclear, ask the designer instead of
inventing.

## Rules

- No hard-coded copy in components: wording lives in `content/` and is read
  through `src/app/core/content.service.ts`.
- Every page exists in French and English.
- **Ask before adding any dependency** (npm package, font, external
  service). Prefer the smallest solution that works.
- Never weaken `tools/check-dist.mjs`: it is what keeps unpublished films,
  hidden blocks and notes off the public site.
- Never commit secrets or `.env` files.

## Definition of done

- [ ] `npm run typecheck` passes.
- [ ] `npm test -- --watch=false` passes; new behaviour has a test.
- [ ] `npm run format:check` passes.
- [ ] `SITE_URL=http://localhost:4300 npm run build` passes with no errors or
      warnings (including `check-dist: ok`).
- [ ] The change works in French and in English.
- [ ] The page works at 360, 768 and 1280 px wide.
- [ ] WCAG AA: contrast, keyboard use, focus visible, alt texts, headings.
- [ ] `README.md` is updated if the way to edit content or deploy changed.

## Reporting a security problem

Do not open a public issue; see [SECURITY.md](SECURITY.md).
