## What and why

<!-- What does this change, and why? Link the request or issue if there is one. -->

## Checklist

<!-- CI runs the first four on this pull request; the others are checked by hand. -->

- [ ] `npm run typecheck` passes
- [ ] `npm test -- --watch=false` passes
- [ ] `npm run format:check` passes
- [ ] `SITE_URL=http://localhost:4300 npm run build` passes (`check-dist: ok`)
- [ ] Works in both languages (French and English)
- [ ] Checked at 360, 768 and 1280 px wide
- [ ] No hard-coded copy; no new dependency (or it was approved first)
- [ ] README / CHANGELOG updated if needed
