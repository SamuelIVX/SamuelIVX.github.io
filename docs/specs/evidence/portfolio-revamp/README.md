# Portfolio revamp evidence

## Production closeout (2026-12-22)

Status: **implemented and deployed**. The spec-authoring record below is retained as history.

- Release trail: PR #285 specs (`102e9d3`), PR #286 implementation (`4046df5`), PR #287 preview images/favicon and
  legacy purge (`2a4018c`), and PR #309 design-engineering audit (`d265a7f`). The Build workflow deploys the verified
  `dist` artifact and checks `https://samuelivx.github.io/` for HTTP 200.
- Runtime: `.node-version` pins Node 26 to match CI; `package.json` engines are `^24.15.0 || >=26.0.0`. Closeout
  verification ran on Node `v26.15.1` / npm `11.21.3`; clean `npm ci` emitted no engine warnings.
- Checks on 2026-12-22: `npm run lint` passed; `npm test` passed 6 files / 20 tests (including axe); `npm run build`
  passed with index JS `318.43 kB` (`108.61 kB` gzip), lazy DotGrid JS `13.24 kB` (`5.48 kB` gzip), and CSS
  `65.64 kB` (`25.79 kB` gzip).
- Audit: `npm audit --omit=dev` reports 0 production vulnerabilities. Full `npm audit` reports 4 dev-only advisories
  (`brace-expansion` high, `cross-spawn` critical, `semver` moderate, `zod` high) reachable through lint/build
  tooling, not bundled into the production site; remediation is tracked separately.
- Phase evidence files 00–05 are historical phase-time snapshots (for example 19 tests and six advisories at those
  phases), not current counts. Phase 06 is updated with the release outcome.

## Spec authoring record

This section records spec authoring only, before implementation.

- CodeRabbit 0.8.1: review --agent --uncommitted --include-untracked, branch docs/portfolio-revamp-specs.
- Completion: review_completed, 0 listed findings, reviewed all seven specs, plan/index/root README and reference
  metadata. Outcome: completed_with_warnings; message: Review completed with unverified findings. No ordinary review is
  substituted for CodeRabbit. This is not a clean/security certification claim.
- Full structured result: [spec-review.ndjson](spec-review.ndjson). The binary reference archive was checked locally
  rather than analyzed by CodeRabbit.
- Local assertions: seven standard-format specs with 28 numbered requirements; local Markdown links and 13 primary skill
  paths exist; archived paths/fingerprints match SHA-256 manifest; no node_modules/dist/cache files in archive. git diff
  --check passed.
- Context validation: 0 errors, one pre-existing portability warning in skills/rollout.md.
- npm ci: completed on current repository baseline, reported Node 22.15.0 engine warnings and six high-severity
  advisories. Those are explicit phase-00/05 prerequisites, not triaged findings in this planning task.
- Production lint/tests/build, vulnerability triage, Lighthouse/device/assistive-technology checks and deployment were
  not run for this documentation-only change. No production source/config implementation was edited.

## License correction review

The PR requested precise React Bits license guidance. The corrected spec preserves the restriction on the components
themselves and the permission for normal portfolio use, with required upstream notices. Markdown lint passed across
all 12 Markdown files.

CodeRabbit follow-up: review_completed, one minor finding, outcome completed. Full result:
[license-review.ndjson](license-review.ndjson). The finding proposed replacing the upstream custom restriction with a
standard Commons Clause value-derived-products formulation. It was not applied: direct inspection of the
[pinned upstream license](https://github.com/DavidHDev/react-bits/blob/26cf51f7874aeb31aa9eb463648f3221865dbc11/LICENSE.md)
confirmed the component-specific selling/sublicensing/redistribution wording already recorded in the spec. The
upstream also permits embedding in applications, websites and products; the spec retains normal portfolio use.
This is a source-specific documentation correction, not a legal certification or universal Commons Clause summary.
