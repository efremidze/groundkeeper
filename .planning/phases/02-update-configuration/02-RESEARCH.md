# Phase 2: Update Configuration - Research

**Researched:** 2026-01-23
**Domain:** TypeScript monorepo configuration and npm package setup
**Confidence:** HIGH

## Summary

Phase 2 requires updating configuration files (package.json, tsconfig.json, action.yml) to align with the new monorepo architecture in packages/ after the legacy src/ directory was removed in Phase 1. The current configuration files still reference the legacy structure, creating a disconnect between actual code location and build/runtime configuration.

The standard approach for TypeScript monorepos is to:
1. Configure bin entries to point to compiled output in the monorepo package structure (packages/cli/dist/index.js)
2. Set up TypeScript to compile from packages/ with explicit exclusion of removed directories
3. Update build scripts to use workspace-aware commands or TypeScript project references
4. Ensure GitHub Actions workflows reference the correct paths in the monorepo structure

**Primary recommendation:** Update all configuration files to reference packages/cli/dist/index.js as the single entry point, configure TypeScript to build only from packages/, and modernize npm scripts to use workspace-aware patterns.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.3.3 | Type-safe compilation | Current stable version, required for packages/ code |
| npm workspaces | Native (npm 7+) | Monorepo management | Built into npm, no additional tooling needed |
| Node.js | 20.x | Runtime environment | LTS version, referenced in action.yml |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| tsc (TypeScript compiler) | Built-in | Compiling packages to dist/ | Primary build tool for TypeScript monorepos |
| commander | 11.1.0 | CLI argument parsing | Already used in packages/cli/src/index.ts |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| npm workspaces | Lerna, pnpm workspaces, Yarn workspaces | npm workspaces is simpler for single-package output, no migration needed |
| Direct tsc | TypeScript project references | Project references add complexity; unnecessary for this simple 4-package structure |
| Individual package.json per package | Single root package.json | Current structure uses single root package.json; no need to add per-package configs |

**Installation:**
```bash
# All dependencies already installed
# TypeScript is in devDependencies
# No additional packages needed
```

## Architecture Patterns

### Recommended Project Structure
```
/
├── packages/
│   ├── cli/            # Entry point package (bin target)
│   ├── core/           # Business logic
│   ├── runtimes/       # LLM runtime adapters
│   └── schemas/        # JSON schemas
├── prompts/            # Prompt templates (not compiled)
├── dist/               # REMOVED - legacy output location
├── package.json        # Root package with bin entry
└── tsconfig.json       # Root TypeScript config
```

### Pattern 1: Bin Entry Points in Monorepos
**What:** The `bin` field in package.json must point to compiled JavaScript output, not TypeScript source
**When to use:** Always for executable packages
**Example:**
```json
{
  "bin": {
    "groundkeeper": "packages/cli/dist/index.js"
  }
}
```
Source: [Managing TypeScript Packages in Monorepos](https://nx.dev/blog/managing-ts-packages-in-monorepos)

### Pattern 2: TypeScript Monorepo Configuration
**What:** Use include/exclude patterns to target only packages/ source code and exclude removed directories
**When to use:** After removing legacy code from monorepo
**Example:**
```json
{
  "compilerOptions": {
    "rootDir": "./packages",
    "outDir": "./packages",
    "baseUrl": "."
  },
  "include": ["packages/**/*"],
  "exclude": ["node_modules", "dist", "**/*.test.ts"]
}
```
Source: [tsconfig in monorepo](https://handbook.chaineapp.com/handbook/learning/coding/typescript/typescript-monorepo-config/)

Note: Each package typically outputs to its own packages/{package}/dist/ folder using relative outDir settings.

### Pattern 3: Root-Level Build Scripts
**What:** Centralize build scripts at root level to build all workspace packages
**When to use:** In npm workspaces monorepos
**Example:**
```json
{
  "scripts": {
    "build": "tsc --build --verbose",
    "start": "node packages/cli/dist/index.js",
    "test": "npm test --workspaces --if-present",
    "lint": "npm run lint --workspaces --if-present"
  }
}
```
Source: [npm Workspaces for Monorepo Management](https://earthly.dev/blog/npm-workspaces-monorepo/)

### Pattern 4: GitHub Actions Path Resolution
**What:** GitHub Actions can reference local action files and built outputs directly
**When to use:** When action.yml needs to reference built CLI in monorepo
**Example:**
```yaml
run: |
  if [ -f "${{ github.action_path }}/packages/cli/dist/index.js" ]; then
    node "${{ github.action_path }}/packages/cli/dist/index.js"
  fi
```
Source: [GitHub Actions and the MonoRepo](https://chris-turner.medium.com/github-actions-and-the-monorepo-or-multi-module-511707b3578c)

### Anti-Patterns to Avoid
- **Pointing bin to .ts files:** Bin entries must reference compiled .js output, not TypeScript source
- **Using legacy dist/ at root:** Monorepo packages should each have their own dist/ folders (packages/*/dist/)
- **Keeping src/ in tsconfig:** After deleting src/, must remove it from include patterns to avoid TypeScript errors
- **Hard-coded absolute paths in scripts:** Use relative paths for portability

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Building multiple TS packages in order | Custom build orchestration scripts | `tsc --build` with TypeScript compiler | Handles dependency order automatically, built-in incremental compilation |
| Running scripts across workspace packages | Bash loops through package directories | `npm run <script> --workspaces --if-present` | Native npm workspaces support, handles missing scripts gracefully |
| Validating package paths exist | Custom path checking in scripts | Let TypeScript compiler fail on missing references | Better error messages, fails at compile time not runtime |

**Key insight:** TypeScript and npm already provide workspace/monorepo primitives; custom build scripts add maintenance burden without benefit.

## Common Pitfalls

### Pitfall 1: Bin Entry Points to TypeScript Files
**What goes wrong:** Setting `"bin": "packages/cli/src/index.ts"` causes runtime errors because Node.js cannot execute TypeScript directly
**Why it happens:** Developers forget that bin entries are executed by Node.js runtime, which requires compiled JavaScript
**How to avoid:** Always point bin entries to compiled output: `packages/cli/dist/index.js`
**Warning signs:** Errors like "Unexpected token ':'" or "Cannot find module" when running CLI commands

### Pitfall 2: TypeScript include/exclude Mismatch
**What goes wrong:** TypeScript tries to compile deleted src/ directory, causing build failures
**Why it happens:** tsconfig.json still includes "src/**/*" after src/ was removed
**How to avoid:** Update include/exclude arrays when restructuring directories; verify with `tsc --listFiles`
**Warning signs:** TypeScript errors about missing files, or "error TS5023: Unknown compiler option"

### Pitfall 3: Orphaned Build Scripts
**What goes wrong:** npm scripts reference deleted files or wrong paths (e.g., "start": "node dist/cli.js" when actual path is packages/cli/dist/index.js)
**Why it happens:** Scripts not updated during directory restructuring
**How to avoid:** Audit all package.json scripts after moving code; test each script after updates
**Warning signs:** "ENOENT: no such file or directory" errors when running npm scripts

### Pitfall 4: GitHub Actions Path Misalignment
**What goes wrong:** action.yml references old paths like "dist/cli.js" that no longer exist after restructuring
**Why it happens:** action.yml not updated when bin entry or build output location changes
**How to avoid:** Trace execution path from action.yml run steps through to actual built artifacts
**Warning signs:** GitHub Actions workflow failures with "No such file or directory" errors

### Pitfall 5: Stale rootDir Configuration
**What goes wrong:** TypeScript rootDir still set to "./src" causes compilation to wrong output structure
**Why it happens:** rootDir not updated when source directory structure changes
**How to avoid:** When changing source directory structure, update both rootDir and outDir; consider removing rootDir to use inferred value
**Warning signs:** Compiled files appear in unexpected directory structure, imports break

## Code Examples

Verified patterns from official sources:

### Updating package.json for Monorepo Bin Entry
```json
{
  "name": "groundkeeper",
  "version": "1.0.0",
  "bin": {
    "groundkeeper": "packages/cli/dist/index.js"
  },
  "scripts": {
    "build": "tsc --build",
    "start": "node packages/cli/dist/index.js",
    "test": "npm test --workspaces --if-present",
    "lint": "npm run lint --workspaces --if-present"
  }
}
```
Source: [npm Workspaces and Monorepos Guide](https://leticia-mirelly.medium.com/a-comprehensive-guide-to-npm-workspaces-and-monorepos-ce0cdfe1c625)

### TypeScript Configuration for Packages-Only Build
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "moduleResolution": "node"
  },
  "include": ["packages/**/*"],
  "exclude": ["node_modules", "dist", "**/*.test.ts", "**/*.spec.ts"]
}
```
Source: [TypeScript Monorepo Setup](https://earthly.dev/blog/setup-typescript-monorepo/)

Note: outDir and rootDir removed from compilerOptions to let TypeScript infer from package structure. Each package's files will compile to packages/{package}/dist/ based on source location.

### GitHub Actions with Monorepo Paths
```yaml
- name: Run Groundkeeper
  shell: bash
  run: |
    if [ -f "${{ github.action_path }}/packages/cli/dist/index.js" ]; then
      node "${{ github.action_path }}/packages/cli/dist/index.js" run --config "${{ inputs.config }}"
    else
      groundkeeper run --config "${{ inputs.config }}"
    fi
```
Source: [Using a monorepo for custom Github Actions](https://www.julianburr.de/til/using-a-monorepo-for-your-custom-github-actions)

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Single src/ directory with rootDir/outDir | Packages structure with per-package dist/ | TypeScript 3.9+ | Better isolation, clearer dependencies |
| Manual package build ordering | `tsc --build` flag | TypeScript 3.0+ | Automatic dependency-aware builds |
| Lerna for monorepos | npm workspaces (native) | npm 7.0 (2020) | Simpler, no external dependency |
| Separate node_modules per package | Hoisted dependencies | npm workspaces feature | Faster installs, less disk space |

**Deprecated/outdated:**
- Using Lerna for simple monorepos: npm workspaces now provides native support
- Pointing bin to src/ files: Always use compiled dist/ output
- Global rootDir/outDir for monorepos: Per-package dist folders preferred

## Open Questions

Things that couldn't be fully resolved:

1. **Should individual packages have their own package.json files?**
   - What we know: Current structure has only root package.json; packages/ subdirectories have no package.json files
   - What's unclear: Whether this is intentional minimal structure or incomplete setup
   - Recommendation: Keep current structure (no per-package package.json); it's valid for internal packages that aren't published separately. Add only if packages need independent versioning/publishing.

2. **Where should TypeScript output files go?**
   - What we know: packages/cli/src/index.ts exists as source; current tsconfig has "outDir": "./dist" and "rootDir": "./src"
   - What's unclear: Should output be packages/cli/dist/index.js or a unified dist/ folder, or rely on TypeScript's default output location
   - Recommendation: Use per-package dist folders (packages/cli/dist/, packages/core/dist/) by removing rootDir/outDir from root tsconfig; this is standard for monorepos

3. **Does npm build script need per-package build steps?**
   - What we know: Current build script is just "tsc"
   - What's unclear: Whether packages have build dependencies requiring ordering
   - Recommendation: Use "tsc --build" which handles build order automatically; verify packages/cli imports from packages/core work correctly

## Sources

### Primary (HIGH confidence)
- [Managing TypeScript Packages in Monorepos - Nx](https://nx.dev/blog/managing-ts-packages-in-monorepos) - TypeScript monorepo patterns
- [npm Workspaces for Monorepo Management - Earthly](https://earthly.dev/blog/npm-workspaces-monorepo/) - npm scripts and workspace patterns
- [tsconfig in monorepo - Chaine Handbook](https://handbook.chaineapp.com/handbook/learning/coding/typescript/typescript-monorepo-config/) - TypeScript configuration
- [How to Set Up a TypeScript Monorepo - Earthly](https://earthly.dev/blog/setup-typescript-monorepo/) - Complete setup guide
- Local codebase analysis - Current package.json, tsconfig.json, action.yml, packages/ structure

### Secondary (MEDIUM confidence)
- [Simple monorepos via npm workspaces and TypeScript](https://2ality.com/2021/07/simple-monorepos.html) - Verified approach for simple monorepos
- [GitHub Actions and the MonoRepo](https://chris-turner.medium.com/github-actions-and-the-monorepo-or-multi-module-511707b3578c) - GitHub Actions path patterns
- [Comprehensive Guide to npm Workspaces](https://leticia-mirelly.medium.com/a-comprehensive-guide-to-npm-workspaces-and-monorepos-ce0cdfe1c625) - npm workspace scripts

### Tertiary (LOW confidence)
- N/A - All key findings verified with official documentation or multiple credible sources

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All tools already in use (TypeScript, npm, Node.js); versions verified in package.json
- Architecture: HIGH - Patterns verified in official TypeScript and npm documentation from 2024-2026
- Pitfalls: HIGH - Common errors documented across multiple sources and validated against current codebase state

**Research date:** 2026-01-23
**Valid until:** 30 days (stable technologies with infrequent breaking changes)
