# Security policy

## What this project is

A static website: HTML, CSS, JavaScript, JSON and images served by GitHub
Pages. There is no server code, database, login or form, and the site sets
no cookies of its own. The only third-party content is the showreel player
embedded on the home page, served by Vimeo; film pages only link out to
other sites.

## Supported version

Only the version currently deployed from the `main` branch is supported.

## Reporting a vulnerability

Please report privately, not in a public issue or pull request:

1. Open the repository on GitHub:
   https://github.com/ReliefApplications/sara-grimaldi
2. Go to the **Security** tab and click **Report a vulnerability**.
3. Describe the problem, the affected page or file, and how to reproduce it.

This opens a private advisory visible only to the maintainers, who will
reply there and keep you informed of the fix.

Examples of what we want to hear about: private or unpublished content
reaching the public site (`dist/`), a way to inject script or markup through
the site, a vulnerable dependency that affects the published pages, or a
problem in the deployment workflow.

## For maintainers

- Private vulnerability reporting must be enabled in the repository:
  **Settings → Code security → Private vulnerability reporting**.
- `tools/check-dist.mjs` blocks the deployment when anything marked private
  in `content/` is found in the build. Keep it that way.
- Never commit secrets; the site needs none.
