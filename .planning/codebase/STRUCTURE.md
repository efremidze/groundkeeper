# Codebase Structure

**Analysis Date:** 2026-01-23

## Directory Layout

```
groundkeeper/
├── src/                          # Legacy Groundkeeper phases (old workflow)
│   ├── index.ts                  # Public exports
│   ├── cli.ts                    # CLI commands (scan, analyze, init, run)
│   ├── groundkeeper.ts           # Main orchestrator
│   ├── types.ts                  # Type definitions
│   ├── config.ts                 # Configuration loader
│   ├── phases/                   # Workflow phases
│   │   ├── Phase.ts              # Base class
│   │   ├── ScanPhase.ts          # Repository scanning
│   │   ├── AnalyzePhase.ts       # Finding generation
│   │   ├── PlanPhase.ts          # Action planning
│   │   ├── ProposePhase.ts       # Proposal generation
│   │   ├── ActPhase.ts           # Execution/reporting
│   │   └── index.ts              # Phase exports
│   └── __tests__/                # Phase and CLI tests
├── packages/
│   ├── cli/                      # Main CLI entry point (new workflow)
│   │   └── src/
│   │       └── index.ts          # CLI runner with stage orchestration
│   ├── core/                     # Core domain logic (shared)
│   │   └── src/
│   │       ├── index.ts          # Public exports
│   │       ├── stage.ts          # Stage type definitions
│   │       ├── runner.ts         # Stage pipeline executor
│   │       ├── schema.ts         # JSON schema validator
│   │       ├── config.ts         # Agent config loader
│   │       ├── repo.ts           # Repository fact collection
│   │       ├── scope.ts          # Scope enforcement
│   │       ├── budgets.ts        # Budget tracking
│   │       └── prompt.ts         # Prompt template loading/building
│   ├── runtimes/                 # LLM provider implementations
│   │   ├── openai/
│   │   │   └── src/
│   │   │       └── index.ts      # OpenAI API runtime
│   │   └── copilot/
│   │       └── src/
│   │           └── index.ts      # GitHub Copilot runtime
│   └── schemas/                  # JSON schemas for stage I/O
│       ├── agent.schema.json     # Agent configuration schema
│       └── stages/
│           ├── preflight.input.schema.json
│           ├── preflight.output.schema.json
│           ├── analysis.input.schema.json
│           ├── analysis.output.schema.json
│           ├── plan.input.schema.json
│           ├── plan.output.schema.json
│           ├── patch.input.schema.json
│           ├── patch.output.schema.json
│           ├── verify.input.schema.json
│           ├── verify.output.schema.json
│           ├── publish.input.schema.json
│           └── publish.output.schema.json
├── prompts/                      # LLM prompt templates
│   ├── system.md                 # System prompt
│   ├── analysis.md               # Analysis stage prompt
│   ├── plan.md                   # Planning stage prompt
│   ├── patch.md                  # Patch generation prompt
│   ├── verify.md                 # Verification stage prompt
│   └── publish.md                # Publishing stage prompt
├── docs/                         # Documentation
├── examples/                     # Example configurations
├── .github/                      # GitHub Actions workflows
├── .groundkeeper/                # Output directory (generated)
├── .planning/                    # Planning docs
│   └── codebase/                 # Codebase analysis
├── package.json                  # Root dependencies
├── tsconfig.json                 # TypeScript configuration
├── groundkeeper.yml              # Groundkeeper config (legacy)
├── jest.config.js                # Jest testing config
└── action.yml                    # GitHub Actions definition
```

## Directory Purposes

**`src/`:**
- Purpose: Legacy Groundkeeper workflow implementation (phases-based)
- Contains: Phase implementations, CLI commands, type definitions, configuration
- Key files: `groundkeeper.ts` (orchestrator), `cli.ts` (commands)
- Status: Active but less preferred; new workflows use `packages/cli`

**`packages/cli/`:**
- Purpose: Main CLI entry point for deterministic agent workflow
- Contains: Stage orchestration, runtime creation, report generation
- Key files: `src/index.ts` (all CLI logic)
- Status: Primary implementation path

**`packages/core/`:**
- Purpose: Shared domain logic and stage infrastructure
- Contains: Stage definitions, schema validation, configuration, repository analysis
- Key files: `stage.ts` (types), `runner.ts` (executor), `schema.ts` (validator)
- Status: Core shared library

**`packages/runtimes/`:**
- Purpose: LLM provider adapters
- Contains: OpenAI and Copilot SDK integrations
- Files: `openai/src/index.ts`, `copilot/src/index.ts`
- Status: Pluggable; new providers added here

**`packages/schemas/`:**
- Purpose: JSON Schema definitions for stage validation
- Contains: Input/output schemas for all 6 stages
- Files: Named `{stage-name}.{input|output}.schema.json`
- Status: Source of truth for stage I/O contracts

**`prompts/`:**
- Purpose: LLM prompt templates
- Contains: Markdown-formatted prompts for each stage
- Files: `system.md`, `{stage-name}.md`
- Usage: Loaded by `packages/core/src/prompt.ts`

**`tests/`:**
- Purpose: Test suites for phases and CLI
- Location: `src/__tests__/`
- Files: `*.test.ts`, `*.spec.ts`
- Config: `jest.config.js`

## Key File Locations

**Entry Points:**
- `packages/cli/src/index.ts`: Main CLI for new workflow (stages-based)
- `src/cli.ts`: Legacy CLI for old workflow (phases-based)
- `src/groundkeeper.ts`: Programmatic entry for phase-based workflow

**Configuration:**
- `packages/core/src/config.ts`: Loads and validates `agent.yml`
- `src/config.ts`: Loads and validates `groundkeeper.yml`
- `packages/core/src/schema.ts`: JSON schema validation engine

**Core Logic:**
- `packages/core/src/stage.ts`: Stage type definitions and contracts
- `packages/core/src/runner.ts`: Stage pipeline executor with logging
- `packages/core/src/repo.ts`: Repository fact collection (Node version, package manager, etc.)
- `src/phases/Phase.ts`: Base class for all phase implementations

**Testing:**
- `src/__tests__/cli.test.ts`: CLI command tests
- `src/__tests__/groundkeeper.test.ts`: Orchestrator tests
- `src/__tests__/config.test.ts`: Configuration tests

**Outputs:**
- `.groundkeeper/logs/`: Stage input/output JSON logs (created at runtime)
- `.groundkeeper/report.md`: Final report
- `.groundkeeper/publish.json`: Publish payload if enabled

## Naming Conventions

**Files:**
- Phase files: `{PhaseName}Phase.ts` (e.g., `ScanPhase.ts`, `AnalyzePhase.ts`)
- Schema files: `{stage-name}.{input|output}.schema.json`
- Prompt files: `{stage-name}.md` or `system.md`
- Test files: `*.test.ts` or `*.spec.ts`
- Config files: `*.yml`, `*.yaml`, or `*schema.json`

**Directories:**
- Phases: lowercase `phases/`
- Sources: lowercase `src/`
- Tests: `__tests__/` or alongside source with `.test.ts` suffix
- Schemas: lowercase `schemas/`

**Classes:**
- PascalCase: `Phase`, `ScanPhase`, `AnalyzePhase`, `Groundkeeper`, `ConfigLoader`

**Functions:**
- camelCase: `collectRepoFacts()`, `validateSchema()`, `runStages()`, `checkBudgets()`

**Types:**
- PascalCase: `ScanResult`, `AnalysisResult`, `PhaseResult`, `StageDefinition`, `Finding`

**Interfaces:**
- PascalCase with I prefix for contracts or no prefix for data: `GroundkeeperContext`, `Finding`, `Change`

## Where to Add New Code

**New Phase (Legacy Workflow):**
- Implementation: `src/phases/{NewName}Phase.ts`
- Extend: `Phase` base class from `src/phases/Phase.ts`
- Export: Add to `src/phases/index.ts`
- Register: Add to phase array in `src/groundkeeper.ts` (createPhases method)
- Test: `src/__tests__/{newname}.test.ts`

**New Stage (New Workflow):**
- Entry point: `packages/cli/src/index.ts` (buildStages function)
- Schema files: `packages/schemas/stages/{stage-name}.input.schema.json` and `.output.schema.json`
- Prompt: `prompts/{stage-name}.md`
- Implementation: Logic in stage `run()` function in `packages/cli/src/index.ts` or extracted to separate module

**New CLI Command:**
- Location: `packages/cli/src/index.ts` (for new workflow) or `src/cli.ts` (for legacy)
- Pattern: Use `program.command()` chain with `.action()` handler
- Options: Add with `.option()` before `.action()`

**New LLM Runtime Provider:**
- Location: `packages/runtimes/{provider-name}/src/index.ts`
- Interface: Implement `{ generateJson(messages: LlmMessage[]): Promise<unknown> }`
- Export: Create factory function `create{Provider}Runtime(options)`
- Register: Add creation logic in `createRuntime()` function in `packages/cli/src/index.ts`

**Utility Functions:**
- Shared helpers in `packages/core/src/`: e.g., `repo.ts`, `budgets.ts`, `scope.ts`
- Phase-specific in `src/phases/`: nested helper methods
- CLI-specific in `packages/cli/src/index.ts`: helper functions at module level

**Type Definitions:**
- Legacy types: `src/types.ts`
- Core types: `packages/core/src/stage.ts`, `packages/core/src/config.ts`
- Runtime types: `packages/runtimes/{provider}/src/index.ts`

## Special Directories

**`.groundkeeper/`:**
- Purpose: Output directory for reports and logs
- Generated: Yes (created at runtime)
- Committed: No (ignored by .gitignore)
- Contents: `report.md`, `publish.json`, `logs/{stage}.input.json`, `logs/{stage}.output.json`

**`.github/`:**
- Purpose: GitHub configuration and workflows
- Generated: No
- Committed: Yes
- Contents: GitHub Actions workflows, issue templates

**`dist/`:**
- Purpose: Compiled JavaScript output
- Generated: Yes (`npm run build`)
- Committed: No (ignored by .gitignore)
- Contents: Compiled `.js` files and `.d.ts` type definitions

**`node_modules/`:**
- Purpose: Installed dependencies
- Generated: Yes (`npm install`)
- Committed: No (ignored by .gitignore)

---

*Structure analysis: 2026-01-23*
