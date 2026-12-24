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
