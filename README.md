# Samuel Hernandez Balderas

This is the repository for my personal portfolio website, where I present my
software engineering projects, experience, and background.

If you find this project interesting, feel free to leave a star on the
repository.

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

## Copyright and distribution

Copyright (c) 2026 Samuel Hernandez Balderas.

The original code and content written for this website are distributed under the
[MIT License](LICENSE). Certain UI elements incorporate third-party open-source components,
including canvas background routines adapted from React Bits under the MIT +
Commons Clause License. For complete terms and third-party notices, refer to
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
