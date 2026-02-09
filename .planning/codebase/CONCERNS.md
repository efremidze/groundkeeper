# Codebase Concerns

**Analysis Date:** 2026-02-09

## Tech Debt

**Rules configuration unused:**
- Issue: `rules.allow` and `rules.deny` are validated but never enforced in runtime logic.
- Files: `packages/core/src/config.ts`, `packages/cli/src/index.ts`
- Impact: Config-driven policy intent is ignored, so reports may violate stated allow/deny rules.
- Fix approach: Enforce rule checks before or after LLM stages and fail or annotate output when violated.

**Budget enforcement incomplete:**
- Issue: `diffLines` and `tokens` are always passed as `0`, so budgets never enforce changes or token usage.
- Files: `packages/cli/src/index.ts`, `packages/core/src/budgets.ts`
- Impact: Budget checks are effectively limited to file count, defeating the purpose of diff/token limits.
- Fix approach: Compute diff line counts and token usage per stage, then re-run `checkBudgets` with real values.

**Schema validation partial:**
- Issue: JSON schema validation only checks `type`, `required`, `properties`, and `items`, ignoring `enum`, `pattern`, `additionalProperties`, and numeric constraints.
- Files: `packages/core/src/schema.ts`, `packages/schemas/stages/analysis.output.schema.json`
- Impact: Stage outputs can pass validation while violating schema constraints, reducing determinism.
- Fix approach: Use a full JSON Schema validator or extend `validateSchema` to enforce the missing constraints.

## Known Bugs

**Scope glob patterns never match:**
- Symptoms: Running `groundkeeper run` fails with “Out of scope” even when files are intended to be included.
- Files: `packages/core/src/scope.ts`, `.github/agent.yml`
- Trigger: `scope.include` uses glob patterns like `src/**`, but `checkScope` only uses `startsWith` on literal strings.
- Workaround: Use literal prefixes (e.g., `src/`) or implement real glob matching.

**Action build step fails in repo context:**
- Symptoms: GitHub Action fails on `npm run build` because `typescript` is not installed.
- Files: `action.yml`, `package.json`
- Trigger: `npm install --production` skips devDependencies required for `tsc`.
- Workaround: Install devDependencies for build or skip build when `dist/` is already present.

**Jest config points to a non-existent root:**
- Symptoms: `npm test` runs zero tests despite project code existing.
- Files: `jest.config.js`, `packages/core/src/index.ts`
- Trigger: `roots` is set to `<rootDir>/src` while code lives under `packages/`.
- Workaround: Update Jest roots to `packages/` or add tests under `src/`.

## Security Considerations

**Report and publish payload expose internal context:**
- Risk: Generated reports include configuration and stage results and may be published to issues or uploaded as artifacts without redaction.
- Files: `packages/cli/src/index.ts`, `action.yml`
- Current mitigation: None detected.
- Recommendations: Add redaction for sensitive fields and allow disabling report content publication.

**Stage logs written without redaction:**
- Risk: Raw stage input/output is persisted to `.groundkeeper/logs`, which can include sensitive content.
- Files: `packages/core/src/runner.ts`, `action.yml`
- Current mitigation: Excludes `.groundkeeper` from scope checks but still uploads it as an artifact.
- Recommendations: Add configurable log redaction or disable log writing by default.

## Performance Bottlenecks

**Full repository scan is synchronous and unfiltered:**
- Problem: `collectRepoFileList` recursively reads every file except `.git`, `node_modules`, and `.groundkeeper`.
- Files: `packages/cli/src/index.ts`
- Cause: No `.gitignore` integration and no early exit on budget overages.
- Improvement path: Respect `.gitignore` and short-circuit scanning once budgets are exceeded.

## Fragile Areas

**Scope enforcement relies on prefix matching:**
- Files: `packages/core/src/scope.ts`, `.github/agent.yml`
- Why fragile: Using literal prefixes makes config sensitive to minor path changes and glob usage.
- Safe modification: Replace prefix checks with a glob matcher and add tests for include/exclude behavior.
- Test coverage: No tests for scope matching logic.

**Publish target mismatch between schema and action:**
- Files: `packages/schemas/agent.schema.json`, `packages/core/src/config.ts`, `action.yml`
- Why fragile: Schema allows `publish.target: pr`, but the action fails for any non-`issue` target.
- Safe modification: Update action to support `pr` or restrict schema to `issue` only.
- Test coverage: No tests for publish target handling.

## Scaling Limits

**Budget checks do not scale with repo size or changes:**
- Current capacity: Only file count is enforced at runtime.
- Limit: Large repos can exceed time/memory limits before budgets are enforced.
- Files: `packages/cli/src/index.ts`, `packages/core/src/budgets.ts`
- Scaling path: Track file count during scan, and compute diff/token budgets after each stage.

**Log accumulation without cleanup:**
- Current capacity: Logs accumulate under `.groundkeeper/logs` across runs.
- Limit: Repeated runs can bloat repository artifacts and slow down artifact upload.
- Files: `packages/core/src/runner.ts`, `action.yml`
- Scaling path: Add log rotation or cleanup at the start of each run.

## Dependencies at Risk

Not detected.

## Missing Critical Features

**Verify stage does not run real checks:**
- Problem: The verify stage only delegates to the LLM runtime and never executes tests or linters.
- Files: `packages/cli/src/index.ts`
- Blocks: Automated verification of patches before publishing.

## Test Coverage Gaps

**No automated tests cover runtime behavior:**
- What's not tested: Scope matching, budget enforcement, runtime JSON parsing, and stage runner error handling.
- Files: `packages/core/src/scope.ts`, `packages/core/src/budgets.ts`, `packages/runtimes/openai/src/index.ts`, `packages/core/src/runner.ts`
- Risk: Regressions in core safety logic can ship unnoticed.
- Priority: High

**Jest configured but no tests detected:**
- What's not tested: CLI command flow and GitHub Action integration paths.
- Files: `jest.config.js`, `packages/cli/src/index.ts`, `action.yml`
- Risk: Breaking CLI behavior or action runtime steps without noticing.
- Priority: High

---

*Concerns audit: 2026-02-09*
