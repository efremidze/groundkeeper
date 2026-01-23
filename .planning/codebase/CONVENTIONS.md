# Coding Conventions

**Analysis Date:** 2026-01-23

## Naming Patterns

**Files:**
- Class files use PascalCase (e.g., `ScanPhase.ts`, `ConfigLoader.ts`, `Groundkeeper.ts`)
- Utility/module files use camelCase or descriptive names (e.g., `types.ts`, `config.ts`, `cli.ts`)
- Test files follow pattern: `[name].test.ts` or `[name].spec.ts` (stored in `__tests__` directories)

**Functions:**
- Methods use camelCase (e.g., `executePhases`, `validateConfig`, `scanFiles`)
- Private methods prefixed with underscore (e.g., `_getRepositoryInfo`, `_scanFiles`, `_collectMetadata`)
- Abstract methods marked with `abstract` keyword in base classes

**Variables:**
- Local variables and parameters use camelCase (e.g., `workingDirectory`, `configPath`, `findings`)
- Constants use UPPER_SNAKE_CASE (e.g., `GIT_REMOTE_URL_PATTERN`, `DEFAULT_CONFIG`)
- Configuration object names use camelCase (e.g., `context`, `results`, `metadata`)

**Types:**
- Interfaces use PascalCase with descriptive names (e.g., `GroundkeeperConfig`, `PhaseResult`, `ScanResult`)
- All interfaces properly documented with JSDoc
- Literal types used in union types (e.g., `'create' | 'update' | 'delete'` for Change type)

## Code Style

**Formatting:**
- TypeScript is compiled to ES2020 target
- Module system: CommonJS
- Strict mode enabled: All TypeScript strict checks enforced
- Line length: No explicit limit configured, follows readable code practices
- Indentation: Standard JavaScript conventions observed (2-space indent in config files, standard editor defaults in code)

**Linting:**
- ESLint configured with `@typescript-eslint/parser` and `@typescript-eslint/eslint-plugin`
- ESLint configuration not committed to repo (no `.eslintrc` file)
- Run linting: `npm run lint` (targets `src/**/*.ts`)
- No Prettier configuration found; formatting handled by editor defaults or developer preference

## Import Organization

**Order:**
1. Node.js built-in modules (e.g., `import * as fs from 'fs'`, `import * as path from 'path'`)
2. External dependencies (e.g., `import { Command } from 'commander'`, `import * as yaml from 'js-yaml'`)
3. Internal project modules (e.g., `import { Phase } from './Phase'`, `import { GroundkeeperContext } from '../types'`)

**Path Aliases:**
- No path aliases configured; uses relative paths throughout
- Relative paths use dot notation (e.g., `'./phases'`, `'../types'`, `'../../dist/cli.js'`)

## Error Handling

**Patterns:**
- Try-catch blocks used for file I/O and configuration loading (see `config.ts`, lines 36-54)
- Phase execution wrapped in try-catch to capture and report errors (see `Phase.ts`, lines 21-43)
- Errors converted to strings using: `error instanceof Error ? error.message : String(error)`
- Error messages logged to console.error with context prefix (e.g., `[phase-name] Phase failed...`)
- Functions throw errors for validation failures (see `ConfigLoader.validateConfig`)
- Warning logs used for non-fatal issues (e.g., `console.warn('Could not read git information:', error)`)

## Logging

**Framework:** Native `console` object (no logging library)

**Patterns:**
- Informational logs: `console.log()` with context prefix in brackets (e.g., `[scan] Starting phase...`)
- Phase progress: Logged with duration timing (milliseconds)
- Warnings: `console.warn()` for recoverable issues (e.g., missing configuration file, parse errors)
- Errors: `console.error()` for failures and exceptions
- Visual indicators used: checkmark (✅), error cross (❌), wrench (🔧) for status
- Logs include timing information: `Date.now() - startTime` for performance tracking

Example from `Phase.ts` (lines 18-25):
```typescript
console.log(`[${this.name}] Starting phase...`);
const startTime = Date.now();
// ... execution ...
const duration = Date.now() - startTime;
console.log(`[${this.name}] Phase completed in ${duration}ms`);
```

## Comments

**When to Comment:**
- File-level comments use JSDoc format for public classes and modules
- Regex patterns require inline comments explaining the pattern (see `ScanPhase.ts`, line 6-7)
- Complex logic receives explanatory comments (e.g., git URL parsing explanation)
- Validation rules documented in comments (e.g., version format requirements)

**JSDoc/TSDoc:**
- All public classes documented with JSDoc blocks
- All public methods include JSDoc with `@param` and `@returns` annotations
- All interfaces include JSDoc descriptions for properties
- Example from `Phase.ts`:
```typescript
/**
 * Base class for all phases
 */
export abstract class Phase {
  /**
   * Phase name
   */
  abstract name: string;

  /**
   * Execute the phase
   * @param context Groundkeeper context
   * @returns Phase result
   */
  async execute(context: GroundkeeperContext): Promise<PhaseResult>
```

## Function Design

**Size:** Generally kept between 20-50 lines; complex phases use private helper methods

**Parameters:**
- Single context object passed to phase methods for consistency (see phase `run()` signature)
- Helper methods may take specific typed parameters (e.g., `private analyzeTask(task: any, context: GroundkeeperContext)`)
- Optional parameters use TypeScript optional operator (`?`)

**Return Values:**
- Async functions return typed Promises (e.g., `Promise<PhaseResult>`)
- Functions return descriptive objects with multiple properties rather than primitives
- Null returns used sparingly; prefer empty arrays or default values

Examples from phases:
- `ScanPhase.run()` returns `Promise<ScanResult>` with nested structure
- `AnalyzePhase.run()` returns `Promise<AnalysisResult>` with findings and summary
- Config methods return merged configuration objects or validation booleans

## Module Design

**Exports:**
- Barrel files used in `/phases` and root `index.ts`
- Named exports for classes and types: `export { Phase }`, `export * from './types'`
- All phases exported from `phases/index.ts` for convenience

**Barrel Files:**
- `src/index.ts`: Exports main class, config loader, types, and all phases
- `src/phases/index.ts`: Exports all phase classes and base Phase class

Example from `src/index.ts`:
```typescript
export { Groundkeeper } from './groundkeeper';
export { ConfigLoader } from './config';
export * from './types';
export * from './phases';
```

---

*Convention analysis: 2026-01-23*
