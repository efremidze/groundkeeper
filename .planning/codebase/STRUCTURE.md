# Codebase Structure

**Analysis Date:** 2026-02-09

## Directory Layout

```
[project-root]/
├── action.yml              # GitHub Action entrypoint
├── dist/                   # Compiled build output
├── docs/                   # Architecture/concept docs
├── examples/               # Sample configs
├── packages/               # Monorepo packages
│   ├── cli/                # CLI package
│   ├── core/               # Core library
│   ├── runtimes/            # LLM provider adapters
│   └── schemas/            # JSON schemas
├── prompts/                # Stage prompt templates
├── .github/                # Workflow and config defaults
├── .planning/              # Planning artifacts
├── package.json            # Workspace manifest
├── tsconfig.json           # TypeScript build config
└── jest.config.js          # Test config
```

## Directory Purposes

**packages/cli:**
- Purpose: CLI entrypoint and orchestration.
- Contains: `packages/cli/src/index.ts`.
- Key files: `packages/cli/src/index.ts`.

**packages/core:**
- Purpose: Shared stage/config/scope/budget/schema logic.
- Contains: Core primitives and helpers.
- Key files: `packages/core/src/runner.ts`, `packages/core/src/stage.ts`, `packages/core/src/config.ts`.

**packages/runtimes:**
- Purpose: Provider-specific LLM runtimes.
- Contains: OpenAI and Copilot adapters.
- Key files: `packages/runtimes/openai/src/index.ts`, `packages/runtimes/copilot/src/index.ts`.

**packages/schemas:**
- Purpose: JSON schema contracts for config and stage I/O.
- Contains: `agent.schema.json`, stage schemas in `packages/schemas/stages/*.json`.
- Key files: `packages/schemas/agent.schema.json`, `packages/schemas/stages/*.json`.

**prompts:**
- Purpose: Prompt templates used by stages.
- Contains: Markdown prompt files per stage.
- Key files: `prompts/system.md`, `prompts/analysis.md`, `prompts/plan.md`, `prompts/patch.md`, `prompts/verify.md`, `prompts/publish.md`.

**docs:**
- Purpose: Project documentation.
- Contains: Architecture and concept docs.
- Key files: `docs/ARCHITECTURE.md`, `docs/CONCEPT.md`.

**examples:**
- Purpose: Sample configuration files.
- Contains: `examples/node/agent.yml`.
- Key files: `examples/node/agent.yml`.

## Key File Locations

**Entry Points:**
- `packages/cli/src/index.ts`: CLI executable and stage orchestration.
- `action.yml`: GitHub Action wrapper for running the CLI.

**Configuration:**
- `.github/agent.yml`: Default agent configuration (repo-local).
- `packages/schemas/agent.schema.json`: JSON schema for config validation.
- `tsconfig.json`: TypeScript build configuration.
- `package.json`: NPM scripts and CLI bin mapping.

**Core Logic:**
- `packages/core/src/runner.ts`: Stage execution and schema validation.
- `packages/core/src/stage.ts`: Stage contracts and context types.
- `packages/core/src/config.ts`: Config loading and validation.
- `packages/core/src/scope.ts`: Scope enforcement.
- `packages/core/src/budgets.ts`: Budget enforcement.

**Testing:**
- `jest.config.js`: Test patterns and coverage configuration.
- `packages/**/__tests__/**/*.ts`: Primary test location (per `jest.config.js`).
- `packages/**/*.test.ts`: Alternate test naming (per `jest.config.js`).

## Naming Conventions

**Files:**
- Lowercase TypeScript modules (e.g., `packages/core/src/runner.ts`).
- Stage schema files use `<stage>.<input|output>.schema.json` (e.g., `packages/schemas/stages/analysis.input.schema.json`).
- Prompt templates use `<stage>.md` (e.g., `prompts/plan.md`).

**Directories:**
- Lowercase package directories (e.g., `packages/cli`, `packages/core`).

## Where to Add New Code

**New Feature:**
- Primary code: `packages/core/src/` for shared logic or `packages/cli/src/` for CLI behavior.
- Tests: `packages/**/__tests__/**/*.ts` or `packages/**/*.test.ts` (per `jest.config.js`).

**New Component/Module:**
- Implementation: `packages/<package>/src/<module>.ts`.

**Utilities:**
- Shared helpers: `packages/core/src/`.

## Special Directories

**dist:**
- Purpose: Build artifacts produced by `tsc`.
- Generated: Yes.
- Committed: Yes.

**.groundkeeper:**
- Purpose: Runtime outputs (logs, report, publish payload).
- Generated: Yes (created by `packages/cli/src/index.ts`).
- Committed: No.

---

*Structure analysis: 2026-02-09*
