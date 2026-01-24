# Phase 1: Remove Legacy Code - Research

**Researched:** 2026-01-23
**Domain:** Legacy Code Removal / Brownfield Cleanup
**Confidence:** HIGH

## Summary

This research investigated the safe removal of the legacy phase system in `src/` to complete the migration to the new stage-based system in `packages/`. The legacy system is completely isolated - no imports from `packages/` reference it, making it safe to delete. However, several configuration files and documentation still reference the old structure and will need updates.

The legacy system consists of 7 main files/directories in `src/`: phases/, groundkeeper.ts, cli.ts, types.ts, config.ts, __tests__/, and index.ts. All internal dependencies flow within src/ only. The root-level configuration files (package.json, tsconfig.json, jest.config.js) currently point to src/ and will need updating to point to the new packages/ structure.

Critical files that reference the legacy system include: package.json (main, bin, scripts, lint), tsconfig.json (rootDir, include), jest.config.js (roots, testMatch), action.yml (dist/cli.js references), .github/agent.yml (scope includes), .github/workflows/ci.yml (testing), CONTRIBUTING.md (documentation), and README.md (examples).

**Primary recommendation:** Delete src/ directory and dist/ directory in a single operation, then update all configuration files to point to packages/cli as the new entry point.

## Standard Stack

The established approach for legacy code removal in TypeScript/Node.js projects:

### Core
| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| Git | any | Version control & safety | Enables safe rollback if issues occur |
| grep/ripgrep | any | Cross-reference checking | Find all references to deleted code |
| TypeScript compiler | 5.3.3 | Compile-time validation | Catches broken imports immediately |
| Jest | 29.7.0 | Test validation | Ensures no test dependencies broken |

### Supporting
| Tool | Version | Purpose | When to Use |
|------|---------|---------|-------------|
| eslint | 8.56.0 | Lint validation | Check for broken lint configs |
| git grep | any | Historical analysis | Understand code usage patterns |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Direct deletion | Gradual deprecation | Gradual adds complexity; direct deletion is safe when no external dependencies exist |
| Manual search | Automated tooling | Manual is sufficient for small codebases; automated better for large ones |

**Installation:**
No additional tools needed - all tools already in project dependencies.

## Architecture Patterns

### Recommended Deletion Order
```
Phase 1: Verify isolation (grep for imports)
Phase 2: Delete source code (src/ directory)
Phase 3: Delete compiled code (dist/ directory)
Phase 4: Update root configs (package.json, tsconfig.json, jest.config.js)
Phase 5: Update GitHub configs (.github/, action.yml)
Phase 6: Update documentation (README.md, CONTRIBUTING.md)
Phase 7: Verify compilation & tests
```

### Pattern 1: Verify Before Delete
**What:** Always verify no external dependencies before deletion
**When to use:** Any time removing code that might be imported elsewhere
**Example:**
```bash
# Check for imports from packages/ to src/
grep -r "from ['\"].*\/src\/" packages/
grep -r "require(.*\/src\/)" packages/

# Check for type imports
grep -r "from ['\"].*\/types" packages/
```

### Pattern 2: Atomic Deletion
**What:** Delete all related code in a single commit
**When to use:** When code is tightly coupled and won't work partially
**Example:**
```bash
# Delete all legacy code at once
rm -rf src/
rm -rf dist/

# Then update all references in a single commit
git add -A
git commit -m "Remove legacy phase system"
```

### Pattern 3: Configuration Updates After Deletion
**What:** Update configs after deletion, not before
**When to use:** Prevents intermediate broken states
**Example:**
```bash
# Delete first
rm -rf src/ dist/

# Then update package.json to point to new location
# Then update tsconfig.json
# Then verify with tsc --noEmit
```

### Anti-Patterns to Avoid
- **Partial deletion:** Leaving some files creates confusion about what's active
- **Config update before deletion:** Creates broken intermediate state
- **Skipping verification:** Deleting without checking dependencies risks breaking builds
- **Not updating documentation:** Users follow outdated instructions

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Finding all references | Custom regex scripts | `grep -r` or `ripgrep` | Already available, well-tested, handles edge cases |
| Verifying imports | Manual inspection | TypeScript compiler (`tsc --noEmit`) | Compiler catches all broken imports |
| Finding file dependencies | Custom AST parser | `git log` + grep | Version control knows what changed together |
| Validating package structure | Custom scripts | `npm pack --dry-run` | npm knows package structure rules |

**Key insight:** The TypeScript compiler and existing Unix tools handle dependency checking better than custom scripts.

## Common Pitfalls

### Pitfall 1: Orphaned Configuration References
**What goes wrong:** Config files still reference deleted src/ directory, causing build failures
**Why it happens:** Many configs scatter throughout project (package.json, tsconfig.json, jest.config.js, .github/, action.yml, .eslintrc)
**How to avoid:** Create checklist of all configs before deletion; update all in same commit
**Warning signs:** Build fails with "cannot find module" or "no files match pattern"

### Pitfall 2: GitHub Actions Breakage
**What goes wrong:** CI/CD workflows reference deleted dist/cli.js, breaking automation
**Why it happens:** action.yml and .github/workflows/ reference old entry point
**How to avoid:** Check action.yml and all workflow files; update to new entry point
**Warning signs:** GitHub Actions fail with "file not found" errors

### Pitfall 3: Documentation Drift
**What goes wrong:** README and CONTRIBUTING docs show old structure, confusing contributors
**Why it happens:** Documentation updates often forgotten in code deletions
**How to avoid:** Update all .md files that mention src/ in same commit as deletion
**Warning signs:** Contributors open issues about missing files mentioned in docs

### Pitfall 4: Forgetting dist/ Directory
**What goes wrong:** dist/ stays in repo even though src/ is gone, causing confusion
**Why it happens:** dist/ is gitignored by default (but checking git shows it's tracked)
**How to avoid:** Check what's tracked with `git ls-files dist/` before deletion
**Warning signs:** `git status` shows deleted src/ but dist/ remains

### Pitfall 5: Package.json bin Entry Breaking
**What goes wrong:** `npm install -g` or package.json "bin" points to deleted dist/cli.js
**Why it happens:** bin entry not updated to point to new CLI location
**How to avoid:** Update package.json bin entry to packages/cli/dist/index.js
**Warning signs:** `npm link` fails or installed binary not found

### Pitfall 6: Scope Definitions in Config Files
**What goes wrong:** .github/agent.yml scope includes "src/**" which no longer exists
**Why it happens:** Config files define file patterns that reference old structure
**How to avoid:** Update all scope/include/exclude patterns in config files
**Warning signs:** Agent warnings about missing files in scope

## Code Examples

Verified patterns from codebase analysis:

### Verify No External Dependencies
```bash
# Source: Direct codebase analysis
# Check if packages/ imports anything from src/
grep -r "from ['\"].*\.\.\/\.\.\/src" packages/
# Result: No matches (safe to delete)

# Check for @groundkeeper/ scoped imports (might reference old exports)
grep -r "from ['\"]@groundkeeper\/" .
# Result: No matches (safe to delete)
```

### Safe Deletion Sequence
```bash
# Source: Git best practices for large deletions
# 1. Verify current state
git status

# 2. Delete directories
rm -rf src/
rm -rf dist/

# 3. Stage deletions
git add -A

# 4. Verify what will be committed
git status

# 5. Commit with clear message
git commit -m "Remove legacy phase system (src/ and dist/)"
```

### Update Package.json Main Entry
```json
// Source: package.json current state
// OLD (references deleted dist/):
{
  "main": "dist/index.js",
  "bin": {
    "groundkeeper": "dist/cli.js"
  }
}

// NEW (references packages/cli):
{
  "main": "packages/cli/dist/index.js",
  "bin": {
    "groundkeeper": "packages/cli/dist/index.js"
  }
}
```

### Update TypeScript Configuration
```json
// Source: tsconfig.json current state
// OLD (references deleted src/):
{
  "compilerOptions": {
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}

// NEW (references packages/):
{
  "compilerOptions": {
    "rootDir": "./packages"
  },
  "include": ["packages/**/*"]
}
```

### Update Jest Configuration
```javascript
// Source: jest.config.js current state
// OLD (references deleted src/):
module.exports = {
  roots: ['<rootDir>/src'],
  collectCoverageFrom: [
    'src/**/*.ts',
  ],
};

// NEW (references packages/):
module.exports = {
  roots: ['<rootDir>/packages'],
  collectCoverageFrom: [
    'packages/**/*.ts',
  ],
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Monolithic src/ | Monorepo packages/ | Jan 2026 | Better separation of concerns, clearer boundaries |
| Phase-based execution | Stage-based pipeline | Jan 2026 | Deterministic execution, schema-validated I/O |
| Legacy CLI (src/cli.ts) | New CLI (packages/cli/src/index.ts) | Jan 2026 | Integrated LLM runtimes, modern architecture |

**Deprecated/outdated:**
- src/phases/ directory: Replaced by schema-validated stages in packages/
- src/groundkeeper.ts: Orchestrator replaced by runStages in packages/core
- src/types.ts: Type definitions moved to schema validation
- dist/ output from src/: Now built from packages/cli

## Open Questions

No open questions. All investigation complete.

## Sources

### Primary (HIGH confidence)
- Codebase direct analysis: /Users/home/Documents/GitHub/groundkeeper/src/ (verified all files)
- Codebase grep analysis: Verified no imports from packages/ to src/
- Git history: Confirmed legacy system recently updated but isolated
- package.json: Main entry, bin, scripts all reference dist/cli.js
- tsconfig.json: rootDir and include reference src/
- jest.config.js: roots and coverage reference src/
- action.yml: References dist/cli.js in line 54
- .github/agent.yml: Scope includes src/**
- .github/workflows/ci.yml: Tests reference dist/cli.js
- CONTRIBUTING.md: Documents old src/ structure
- README.md: Examples reference old structure

### Secondary (MEDIUM confidence)
- None required - all findings from direct codebase analysis

### Tertiary (LOW confidence)
- None - no external sources needed

## Metadata

**Confidence breakdown:**
- File inventory: HIGH - Direct filesystem analysis
- Dependency analysis: HIGH - Grep verification shows no external imports
- Configuration impact: HIGH - All config files analyzed directly
- Documentation impact: HIGH - All .md files checked
- Deletion safety: HIGH - No external dependencies found

**Research date:** 2026-01-23
**Valid until:** 2026-02-23 (30 days - stable codebase)

## Files Requiring Updates

### Configuration Files (7 files)
1. `/Users/home/Documents/GitHub/groundkeeper/package.json`
   - Update "main" from "dist/index.js" to "packages/cli/dist/index.js"
   - Update "bin.groundkeeper" from "dist/cli.js" to "packages/cli/dist/index.js"
   - Update "scripts.lint" from "eslint src/**/*.ts" to "eslint packages/**/*.ts"
   - Remove "scripts.build" or update to build packages/

2. `/Users/home/Documents/GitHub/groundkeeper/tsconfig.json`
   - Update "compilerOptions.rootDir" from "./src" to "./packages"
   - Update "include" from ["src/**/*"] to ["packages/**/*"]

3. `/Users/home/Documents/GitHub/groundkeeper/jest.config.js`
   - Update "roots" from ['<rootDir>/src'] to ['<rootDir>/packages']
   - Update "collectCoverageFrom" from 'src/**/*.ts' to 'packages/**/*.ts'

4. `/Users/home/Documents/GitHub/groundkeeper/action.yml`
   - Update line 54 from "dist/cli.js" to "packages/cli/dist/index.js"

5. `/Users/home/Documents/GitHub/groundkeeper/.github/agent.yml`
   - Update scope.include from "- src/**" to reference new structure
   - Update scope.exclude from "- dist/**" if needed

6. `/Users/home/Documents/GitHub/groundkeeper/.github/workflows/ci.yml`
   - Update "dist/cli.js" references to "packages/cli/dist/index.js"

7. Create `.eslintrc.*` if needed
   - Currently referenced in package.json but doesn't exist
   - May need to create for packages/ structure

### Documentation Files (2 files)
1. `/Users/home/Documents/GitHub/groundkeeper/README.md`
   - Update development section examples
   - Update scope examples from "src/**" to new structure

2. `/Users/home/Documents/GitHub/groundkeeper/CONTRIBUTING.md`
   - Complete rewrite of "Project Structure" section
   - Update all examples from src/ to packages/
   - Update build and test instructions

### Directories to Delete (2 directories)
1. `/Users/home/Documents/GitHub/groundkeeper/src/` - Legacy source code
2. `/Users/home/Documents/GitHub/groundkeeper/dist/` - Compiled legacy code (if exists and tracked)

## Dependency Graph (Legacy src/ only)

Internal dependencies within src/ (all will be deleted together):

```
src/index.ts
  ├─> src/groundkeeper.ts
  ├─> src/config.ts
  ├─> src/types.ts
  └─> src/phases/index.ts

src/groundkeeper.ts
  ├─> src/types.ts (PhaseResult, GroundkeeperContext)
  ├─> src/config.ts (ConfigLoader)
  └─> src/phases/* (ScanPhase, AnalyzePhase, PlanPhase, ProposePhase, ActPhase, Phase)

src/cli.ts
  └─> src/groundkeeper.ts (Groundkeeper)

src/config.ts
  └─> src/types.ts (GroundkeeperConfig)

src/phases/Phase.ts
  └─> src/types.ts (GroundkeeperContext, PhaseResult)

src/phases/ScanPhase.ts
  ├─> src/phases/Phase.ts (Phase base class)
  └─> src/types.ts (GroundkeeperContext, ScanResult)

src/phases/AnalyzePhase.ts
  ├─> src/phases/Phase.ts (Phase base class)
  └─> src/types.ts (GroundkeeperContext, AnalysisResult, Finding)

src/phases/PlanPhase.ts
  ├─> src/phases/Phase.ts (Phase base class)
  └─> src/types.ts (GroundkeeperContext, Plan, PlannedAction)

src/phases/ProposePhase.ts
  ├─> src/phases/Phase.ts (Phase base class)
  └─> src/types.ts (GroundkeeperContext, Proposal, Change)

src/phases/ActPhase.ts
  ├─> src/phases/Phase.ts (Phase base class)
  └─> src/types.ts (GroundkeeperContext)

src/phases/index.ts
  └─> src/phases/* (exports all phase classes)

src/__tests__/cli.test.ts
  └─> [Uses execSync to test CLI, no imports]

src/__tests__/config.test.ts
  └─> src/config.ts (ConfigLoader)

src/__tests__/groundkeeper.test.ts
  └─> src/groundkeeper.ts (Groundkeeper)
```

**Key insight:** All dependencies are circular within src/. No external code depends on src/. Safe for atomic deletion.
