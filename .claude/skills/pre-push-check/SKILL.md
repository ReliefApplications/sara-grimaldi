---
name: pre-push-check
description: Run the same checks as the deployment workflow before pushing to main (typecheck, format check, tests, production build with SITE_URL and the check-dist safety check), and read their output. Use before any commit or push, before handing work to the reviewer, or when CI failed.
---

# Pre-push check

`main` deploys straight to the public site (`.github/workflows/deploy.yml`),
so run what CI runs, in the same order, from the repository root. Stop at
the first failure and fix the cause; never weaken a check to pass it.

```bash
npm ci                                          # only if package-lock.json changed
npm run typecheck                               # ngc --noEmit on tsconfig.app.json and tsconfig.spec.json
npm run format:check                            # Prettier on src/**/*.{ts,html,scss} and content/**/*.json
npm test -- --watch=false                       # content step, node --test on tools/*.test.mjs, ng test (Vitest)
SITE_URL=http://localhost:4300 npm run build    # content --production, ng build, then postbuild
```

## Reading the results

- **typecheck**: strict mode with `noUncheckedIndexedAccess` and
  `strictTemplates`; template errors point to the `.html` file. Fix with a
  real guard or narrowing, not `any` or `!`.
- **format:check**: run `npm run format`, then review the diff.
- **test**: `content problem: …` lines come from `tools/build-content.mjs`
  and name the file and field to fix in `content/`.
- **build**: must finish with no warnings (budgets in `angular.json`) and
  these postbuild lines:
  - `spa-fallback: 404.html created` (deep links and refreshes on GitHub
    Pages);
  - `redirects: N old addresses lead to their new page`
    (`tools/redirects.json`);
  - `check-dist: ok (…)`. `tools/check-dist.mjs` fails if `dist/` contains
    anything from an unpublished film, a `"show": false` block, a `_note`,
    a fixture text from `tools/fixtures/`, an unexpected or unused file, a
    page without its own title, description, canonical or language links,
    the text "undefined", an `http://` site address (localhost excepted), or
    a broken old-address redirect.
- `content: WARNING, N placeholder(s) …` means `[à compléter …]` /
  `[to be completed …]` markers are still in published content: report
  them, they must be replaced with real facts (not by you, unless given).

## Then

- Check the changed pages with `npm start` in French and English at 360,
  768 and 1280 px (WCAG AA: contrast, focus, keyboard, alt texts).
- Note notable changes in `CHANGELOG.md`.
- Do not commit or push without the team lead's go-ahead.
