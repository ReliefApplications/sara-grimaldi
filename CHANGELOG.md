# Changelog

Notable changes to Sara Grimaldi's website. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The site is
deployed continuously from `main`, so entries are grouped by date rather
than by version.

## [Unreleased]

### Added

- Agent and contributor docs: `AGENTS.md`, `ARCHITECTURE.md`,
  `CONTRIBUTING.md`, `SECURITY.md`, this changelog, decision records in
  `docs/adr/`, project skills in `.claude/skills/`, a pull request template.
- `npm run typecheck` (code and templates); CI now runs the type check and
  `npm run format:check` before the tests.
- `.nvmrc` (Node.js 24), read by the deployment workflow.

### Changed

- TypeScript is now really strict: `strict`, `noUncheckedIndexedAccess` and
  Angular `strictTemplates` are on; the few places they flagged were fixed.

## 2026-12-13

### Changed

- About: new portrait of Sara.
- Visual Stories: new image for the Impact offer.

## 2026-12-02 – 2026-12-09

### Added

- Films: watch links for _Il bosco incantato_ and _Endométriose_.

### Changed

- Sara's answers: _Il bosco incantato_ texts, Woodkid category, legal
  details, sharper images.
- Visual Stories: a project poster fills the band height on desktop.

## 2026-11-27 – 2026-11-30

### Added

- Press: an article can open in a panel under its row (summary, excerpt or
  authorised full text), with fictional test items for development.
- Old addresses: the former site's URLs redirect to the new pages
  (`tools/redirects.json`).
- Visual Stories: fourth project (Woodkid for Adobe MAX), intro text,
  highlighted crew line.

### Changed

- Visual Stories: wider, tighter intro; offer titles no longer break
  mid-word.

## 2026-11-16 – 2026-11-18

### Changed

- Launch: the site may be indexed by search engines; the home showreel
  starts after 1 s; accurate privacy-notice wording.
- The build refuses an `http://` site address.
- Sara's requests: tighter accent band, TP+ logo, team section hidden.

## 2026-11-14 – Initial site

### Added

- Angular scaffold with bilingual content in `content/`, prerendering and
  GitHub Pages deployment.
- New visual system (palette A, brown and terracotta) and all pages rebuilt
  to it: home with showreel, films, film pages, Visual Stories, press,
  about, contact, legal notice and privacy policy.
- Client and press logos in colour; career list on the About page.
