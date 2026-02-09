# Coding Conventions

**Analysis Date:** 2026-02-09

## Naming Patterns

**Files:**
- Use lowercase filenames with short nouns/verbs, e.g. `packages/core/src/runner.ts`, `packages/core/src/config.ts`, `packages/runtimes/openai/src/index.ts`

**Functions:**
- camelCase for functions and helpers, e.g. `runStages`, `loadAgentConfig`, `collectRepoFacts` in `packages/core/src/runner.ts`, `packages/core/src/config.ts`, `packages/core/src/repo.ts`

**Variables:**
- camelCase for locals/params and SCREAMING_SNAKE_CASE for constants, e.g. `workingDirectory` in `packages/cli/src/index.ts`, `DEFAULT_ENDPOINT` in `packages/runtimes/openai/src/index.ts`

**Types:**
- PascalCase for types/interfaces, e.g. `AgentConfig` in `packages/core/src/config.ts`, `StageDefinition` in `packages/core/src/stage.ts`, `RepoFacts` in `packages/core/src/repo.ts`

## Code Style

**Formatting:**
- No formatter config detected; code uses 2-space indentation, semicolons, single quotes, and trailing commas in multiline lists/params (see `packages/cli/src/index.ts`, `packages/core/src/runner.ts`, `packages/runtimes/openai/src/index.ts`)

**Linting:**
- ESLint runs via `npm run lint` in `package.json` and relies on `@typescript-eslint/*` deps in `package.json`; no `.eslintrc*` or `eslint.config.*` present

## Import Organization

**Order:**
1. External packages (e.g. `commander`) in `packages/cli/src/index.ts`
2. Node built-ins (`fs`, `path`) in `packages/cli/src/index.ts` and `packages/core/src/runner.ts`
3. Local relative imports in `packages/cli/src/index.ts` and `packages/core/src/runner.ts`

**Path Aliases:**
- None detected; imports are relative and `tsconfig.json` has no `paths` mapping

## Error Handling

**Patterns:**
- Throw `Error` with descriptive messages on invalid config or runtime failures in `packages/core/src/config.ts`, `packages/cli/src/index.ts`, `packages/runtimes/openai/src/index.ts`, `packages/runtimes/copilot/src/index.ts`
- Return structured error arrays with `ok`/`success` flags for validations and stage execution in `packages/core/src/budgets.ts`, `packages/core/src/scope.ts`, `packages/core/src/runner.ts`, `packages/core/src/schema.ts`

## Logging

**Framework:** console

**Patterns:**
- CLI prints progress and outputs using `console.log` in `packages/cli/src/index.ts`
- Stage runner logs via injected logger (`context.logger.log`) in `packages/core/src/runner.ts`

## Comments

**When to Comment:**
- Rare; only used for non-obvious behavior like the dynamic import note in `packages/cli/src/index.ts`

**JSDoc/TSDoc:**
- Not detected in source files such as `packages/core/src/index.ts`; CONTRIBUTING guidance requests JSDoc for public APIs in `CONTRIBUTING.md`

## Function Design

**Size:**
- Functions are small and single-purpose with early returns, e.g. `collectRepoFacts` in `packages/core/src/repo.ts` and `validateSchema` in `packages/core/src/schema.ts`

**Parameters:**
- Explicitly typed parameters and generics are common, e.g. `runStages<Input, Output>` in `packages/core/src/runner.ts` and `loadAgentConfig(configPath: string)` in `packages/core/src/config.ts`

**Return Values:**
- Prefer plain objects or typed result shapes, e.g. `ScopeCheckResult` in `packages/core/src/scope.ts` and `BudgetCheckResult` in `packages/core/src/budgets.ts`

## Module Design

**Exports:**
- Named exports only; no default exports in `packages/core/src/runner.ts`, `packages/core/src/config.ts`, `packages/runtimes/openai/src/index.ts`

**Barrel Files:**
- Centralized exports via `packages/core/src/index.ts`

---

*Convention analysis: 2026-02-09*
