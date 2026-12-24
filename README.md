# Samuel Hernandez Balderas

This is the repository for my personal portfolio website, where I present my
software engineering projects, experience, and background.

If you find this project interesting, feel free to leave a star on the
repository.

## Stack

- React 18, Vite 7, JSX
- Tailwind 4 (CSS)
- Motion (animation)
- Vitest 5 + Testing Library + jest-axe (unit tests)
- Playwright (end-to-end tests)
- ESLint 9 flat config (lint)
- GitHub Pages (deployment)

## Development

Install dependencies:

```sh
npm ci
```

Run the dev server, tests, linter, and production build:

```sh
npm run preview     # serve the built site locally
npm run test        # unit tests (vitest)
npm run lint        # eslint
npm run build       # vite build
```

Run the Playwright end-to-end suite. Playwright browsers must be installed
first (a one-time step per machine):

```sh
npx playwright install --with-deps chromium webkit
npm run test:e2e
```

## Structure

```text
src/
  components/   UI components (Hero, Works, Navbar, Experience, Honors, About, Contact, Footer, canvas/DotGrid)
  content/      portfolio.js — single source of truth for projects, experience, honors, contact
  components/canvas/   DotGrid WebGL2 background renderer
  components/ui/   Shared UI primitives (Icon, External, etc.)
public/
  resume.pdf    Canonical resume PDF
  projects/     Project thumbnail images
docs/specs/     Archived revamp specs and evidence
```

## Specs & Evidence

Completed revamp specs are archived at
`docs/specs/archive/portfolio-revamp/`. Phase A release correctness gates
(PR #345–#347) are merged. Phase B remediation merged through PR #348.
Remaining remediation work (Phases C–D) is tracked in the repo's remediation plan.

## Deployment

Deploys to GitHub Pages via the `build.yml` workflow on pushes to `main`. The
build job runs ESLint, Vitest, and Vite build before publishing. A deployed
revision smoke check verifies the published `revision.txt` matches the source
commit SHA.

## Known Limitations

- CSS bundle is ~25.8 kB gzip, above the 15 KiB budget target (no approved amendment yet).
- DotGrid WebGL2 canvas falls back gracefully if WebGL context is lost or unavailable.

## Performance

Baseline (production build, gzip):
- CSS: ~25.8 kB (target: 15 KiB — over budget, no approved amendment yet)
- JS: ~109 kB
- Images: project thumbnails served with responsive `sizes` attribute

Performance is measurement-driven; no premature optimization. Budgets are set only after a trustworthy baseline is established.

## Fonts

All 5 imported Manrope weights (400, 500, 600, 700, 800) are used in `src/index.css`. No unused weights to remove.

## Operational Quality (Phase D)

- **Browser/AT matrix:** Chromium/Firefox/Safari desktop, iOS Safari, Android Chrome; AT: NVDA/VoiceOver/TalkBack. Rerun per release.
- **Dependency/security health:** Renovate/Dependabot as configured; OSV alerts, gitleaks, CodeQL, dependency-review, SBOS; triage by reachability/severity.
- **Content accuracy:** Review dates, links, resume, claims before each update (owner: Sam).
- **Evidence tied to SHAs:** Regenerate spec/evidence per change; record commit SHA/URLs; keep archive current.
- **Reassessment:** Reassess optional SEO/PWA/static fallback items against traffic/discoverability needs; annual/quarterly review.

## Copyright and distribution

Copyright (c) 2026 Samuel Hernandez Balderas.

The original code and content written for this website are distributed under the
[MIT License](LICENSE). Certain UI elements incorporate third-party open-source components,
including canvas background routines adapted from React Bits under the MIT +
Commons Clause License. For complete terms and third-party notices, refer to
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
