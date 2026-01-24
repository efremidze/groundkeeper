# Requirements: Groundkeeper

**Defined:** 2026-01-23
**Core Value:** Determinism and safety first — consolidate to single architecture

## v1 Requirements

Requirements for codebase consolidation. Remove legacy phase system, unify around new stage architecture.

### Code Removal

- [x] **REM-01**: Remove `src/phases/` directory (ScanPhase, AnalyzePhase, PlanPhase, ProposePhase, ActPhase, Phase base class, index.ts)
- [x] **REM-02**: Remove `src/groundkeeper.ts` (legacy orchestrator)
- [x] **REM-03**: Remove `src/cli.ts` (legacy CLI commands: init, scan, analyze, run)
- [x] **REM-04**: Remove `src/types.ts` (legacy type definitions)
- [x] **REM-05**: Remove `src/config.ts` (legacy config loader)
- [x] **REM-06**: Remove `src/__tests__/` (legacy tests: cli.test.ts, config.test.ts, groundkeeper.test.ts)
- [x] **REM-07**: Remove `src/index.ts` (legacy barrel export)

### Configuration

- [ ] **CFG-01**: Update `package.json` bin entry to use only `packages/cli/dist/index.js`
- [ ] **CFG-02**: Remove stale npm scripts referencing legacy code (update build, start, test, lint)
- [ ] **CFG-03**: Update `tsconfig.json` to exclude src/ and target packages/ only
- [ ] **CFG-04**: Verify `action.yml` uses only new stage system (already does)

### Documentation

- [x] **DOC-01**: Update README to document actual architecture (6-stage pipeline, packages structure)
- [x] **DOC-02**: Update CONCEPT.md if it diverges from implementation
- [x] **DOC-03**: Remove or update any references to legacy phases in docs/

## v2 Requirements

Deferred to future release. Not in current scope.

### Testing

- **TST-01**: Add tests for packages/cli stage pipeline
- **TST-02**: Add tests for packages/core utilities
- **TST-03**: Add integration tests for full workflow

### Features

- **FTR-01**: Add `groundkeeper init` command to new CLI
- **FTR-02**: Add dry-run mode

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| SaaS backend | This is a runner, not a service |
| UI/dashboard | CLI and GitHub Actions are the interfaces |
| Cross-repo memory | Each run is stateless by design |
| Dependency auto-upgrades | Not in v1 scope per CONCEPT.md |
| Auto-merge | Requires explicit config, not default behavior |
| Autofix mode | Report-only in v1 |
| New LLM runtimes | OpenAI and Copilot sufficient for v1 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| REM-01 | Phase 1 | Complete |
| REM-02 | Phase 1 | Complete |
| REM-03 | Phase 1 | Complete |
| REM-04 | Phase 1 | Complete |
| REM-05 | Phase 1 | Complete |
| REM-06 | Phase 1 | Complete |
| REM-07 | Phase 1 | Complete |
| CFG-01 | Phase 2 | Pending |
| CFG-02 | Phase 2 | Pending |
| CFG-03 | Phase 2 | Pending |
| CFG-04 | Phase 2 | Pending |
| DOC-01 | Phase 3 | Complete |
| DOC-02 | Phase 3 | Complete |
| DOC-03 | Phase 3 | Complete |

**Coverage:**
- v1 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0 ✓

---
*Requirements defined: 2026-01-23*
*Last updated: 2026-01-23 after roadmap creation*
