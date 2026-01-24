# Roadmap: Groundkeeper

## Overview

Consolidate codebase by removing legacy phase system (src/) and unifying around new stage architecture (packages/). Remove obsolete code, update configuration files to reflect new structure, and update documentation to match implementation. This is a cleanup project with clear delivery boundaries.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Remove Legacy Code** - Delete all legacy phase system files
- [x] **Phase 2: Update Configuration** - Align config files with new architecture
- [x] **Phase 3: Update Documentation** - Document actual architecture

## Phase Details

### Phase 1: Remove Legacy Code
**Goal**: Legacy phase system no longer exists in the codebase
**Depends on**: Nothing (first phase)
**Requirements**: REM-01, REM-02, REM-03, REM-04, REM-05, REM-06, REM-07
**Success Criteria** (what must be TRUE):
  1. src/phases/ directory no longer exists
  2. src/groundkeeper.ts no longer exists
  3. src/cli.ts no longer exists
  4. src/types.ts no longer exists
  5. src/config.ts no longer exists
  6. src/__tests__/ directory no longer exists
  7. src/index.ts no longer exists
**Plans**: 1 plan

Plans:
- [x] 01-01-PLAN.md — Delete legacy src/ directory (all 7 requirements)

### Phase 2: Update Configuration
**Goal**: Configuration files reference only new stage architecture
**Depends on**: Phase 1
**Requirements**: CFG-01, CFG-02, CFG-03, CFG-04
**Success Criteria** (what must be TRUE):
  1. package.json bin entry points to packages/cli/dist/index.js
  2. package.json scripts reference only packages/ code
  3. tsconfig.json excludes src/ and targets packages/ only
  4. action.yml uses only new stage system (verify no legacy references)
**Plans**: 1 plan

Plans:
- [x] 02-01-PLAN.md — Update package.json, tsconfig.json, and action.yml for packages/ architecture

### Phase 3: Update Documentation
**Goal**: Documentation accurately describes current architecture
**Depends on**: Phase 2
**Requirements**: DOC-01, DOC-02, DOC-03
**Success Criteria** (what must be TRUE):
  1. README documents 6-stage pipeline and packages/ structure
  2. CONCEPT.md aligns with implementation (or divergences documented)
  3. No docs/ references to legacy phase system remain
**Plans**: 1 plan

Plans:
- [x] 03-01-PLAN.md — Align README and docs with stage architecture

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Remove Legacy Code | 1/1 | Complete | 2026-01-23 |
| 2. Update Configuration | 1/1 | Complete | 2026-01-23 |
| 3. Update Documentation | 1/1 | Complete | 2026-01-24 |
