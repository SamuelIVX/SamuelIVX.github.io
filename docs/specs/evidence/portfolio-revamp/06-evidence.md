# Phase 06 Evidence: Final Integration & Release

## Release outcome

The revamp was implemented and merged through PR #286 (`4046df5`), followed by PR #287 (`2a4018ce`) for preview
images/favicon and legacy cleanup and PR #309 (`d265a7ff`) for design-engineering audit improvements. Production is
served from the verified GitHub Pages artifact at <https://samuelivx.github.io/>. See the
[production closeout](README.md#production-closeout-2026-12-22) for current verification.

The `.github/workflows/build.yml` contract:

- removed the unused `VITE_EMAILJS_PUBLIC_KEY` environment variable;
- requires the deploy job to use the exact `site-dist` artifact from the passing build job;
- verifies the live domain returns HTTP 200 after publishing.

## Closeout checks (2026-12-22)

Verified on Node `v26.15.1` / npm `11.21.3`:

- clean `npm ci`: passed with no engine warnings;
- `npm run lint`: passed;
- `npm test`: 6 test files, 20 tests passed (including jsdom axe accessibility);
- `npm run build`: passed — index JS `318.43 kB` (`108.61 kB` gzip), lazy DotGrid JS `13.24 kB` (`5.48 kB` gzip),
  CSS `65.64 kB` (`25.79 kB` gzip).

## CSS budget (unmet — blocks release clearance)

Requirement 1 of the performance spec caps shipped CSS at 15 KiB gzip. The production build emits
CSS at `25.79 kB` gzip, so the CSS budget is not met. No approved budget change or spec amendment
exists for this overage; per the spec an unmet budget blocks release. This closeout is therefore
incomplete on the CSS-budget criterion until an approved disposition is recorded.

Phase-time notes from the original Node 24 closeout: CodeRabbit review findings were addressed locally before merge
(unused CSS removed, Manrope weights made explicit, WebGL shader error disposal and context-loss handling added).
Those phase-time counts are superseded by the closeout results above. Rollback remains restoring the previous
deployed artifact or reverting the default branch to pre-revamp history.
