# Architecture

**Analysis Date:** 2026-01-23

## Pattern Overview

**Overall:** Layered pipeline architecture with stage-based processing and LLM integration.

**Key Characteristics:**
- Sequential phase/stage execution with context passing
- Schema-driven validation at stage boundaries
- Pluggable LLM runtime providers (OpenAI, Copilot)
- Configuration-driven task scheduling and action execution
- Repository analysis and automated maintenance workflows

## Layers

**CLI Layer:**
- Purpose: Command-line interface and entry point for all workflows
- Location: `packages/cli/src/index.ts`, `src/cli.ts`
- Contains: Command definitions, stage orchestration, runtime initialization
- Depends on: Core layer, Runtime providers
- Used by: End users via CLI commands

**Core Layer:**
- Purpose: Core domain logic for repository analysis and workflow execution
- Location: `packages/core/src/`
- Contains: Stage definitions, schema validation, config loading, repository fact collection, prompt management
- Depends on: None (no external dependencies)
- Used by: CLI layer, phase implementations

**Phase Layer:**
- Purpose: Specific maintenance workflow steps
- Location: `src/phases/`
- Contains: Scan, Analyze, Plan, Propose, Act phases
- Depends on: Core types, configuration
- Used by: Groundkeeper orchestrator

**Runtime Layer:**
- Purpose: LLM provider abstraction
- Location: `packages/runtimes/openai/src/`, `packages/runtimes/copilot/src/`
- Contains: OpenAI and Copilot SDK integrations
- Depends on: External APIs (OpenAI, Copilot)
- Used by: CLI stage builders

**Configuration Layer:**
- Purpose: Configuration loading and validation
- Location: `src/config.ts`, `packages/core/src/config.ts`
- Contains: YAML parsing, schema validation, defaults merging
- Depends on: js-yaml library
- Used by: Groundkeeper, CLI runner

## Data Flow

**Main Workflow (CLI):**

1. Load agent configuration (`packages/core/src/config.ts`)
2. Collect repository facts (`packages/core/src/repo.ts`)
3. Validate scope and budgets (`packages/core/src/scope.ts`, `packages/core/src/budgets.ts`)
4. Build stage pipeline (`packages/cli/src/index.ts` - `buildStages()`)
5. Execute stages sequentially with:
   - Input validation via schema (`packages/core/src/schema.ts`)
   - Stage-specific logic (preflight, analysis, plan, patch, verify, publish)
   - Output validation via schema
   - Log persistence to `.groundkeeper/logs/`
6. Generate report and optional publish payload

**Phase Workflow (Legacy/Alternative):**

1. Load Groundkeeper config (`src/config.ts`)
2. Initialize Groundkeeper context (`src/groundkeeper.ts`)
3. Execute phases sequentially:
   - **Scan**: Repository structure and metadata collection (`src/phases/ScanPhase.ts`)
   - **Analyze**: Finding generation from scan results (`src/phases/AnalyzePhase.ts`)
   - **Plan**: Action planning from findings (`src/phases/PlanPhase.ts`)
   - **Propose**: Concrete proposal generation (`src/phases/ProposePhase.ts`)
   - **Act**: Output generation and optional execution (`src/phases/ActPhase.ts`)
4. Stop on first failure; continue on success

**State Management:**

- Context object passed through all phases/stages: `GroundkeeperContext` (`src/types.ts`)
- Each phase adds results to `context.results` dictionary
- Stage results accumulated in array and logged
- No global state; all data flows through parameters

## Key Abstractions

**Phase:**
- Purpose: Base class for workflow steps
- Examples: `src/phases/ScanPhase.ts`, `src/phases/AnalyzePhase.ts`, `src/phases/PlanPhase.ts`
- Pattern: Template method with `execute()` (logging/timing) and abstract `run()` (logic)

**StageDefinition:**
- Purpose: Typed stage with input/output schemas
- Location: `packages/core/src/stage.ts`
- Pattern: Generic type with `name`, schema paths, async `run()` function

**Finding:**
- Purpose: Represents a discovery from analysis
- Location: `src/types.ts`
- Fields: id, type, severity, message, file, suggestion
- Used in: Analysis and planning phases

**ProposedChange:**
- Purpose: Represents actionable change (create, update, delete)
- Location: `src/types.ts`
- Fields: type, target, content, reason
- Used in: Propose and Act phases

**LlmRuntime:**
- Purpose: Abstract LLM provider interface
- Pattern: `{ generateJson(messages: LlmMessage[]): Promise<unknown> }`
- Implementations: `packages/runtimes/openai/src/index.ts`, `packages/runtimes/copilot/src/index.ts`

## Entry Points

**CLI Command: `groundkeeper run`:**
- Location: `packages/cli/src/index.ts` (main), `src/cli.ts` (legacy)
- Triggers: User executes `npm start` or `groundkeeper run` command
- Responsibilities:
  - Parse command-line options (config, directory)
  - Load configuration and validate
  - Collect repository facts
  - Build and execute stage pipeline
  - Generate report output
  - Write publish payload if configured

**CLI Command: `groundkeeper init`:**
- Location: `src/cli.ts`
- Triggers: User runs `groundkeeper init`
- Responsibilities: Generate default `groundkeeper.yml` config template

**CLI Command: `groundkeeper scan`:**
- Location: `src/cli.ts`
- Triggers: User runs `groundkeeper scan`
- Responsibilities: Execute only scan phase

**CLI Command: `groundkeeper analyze`:**
- Location: `src/cli.ts`
- Triggers: User runs `groundkeeper analyze`
- Responsibilities: Execute scan and analyze phases

**Groundkeeper.run():**
- Location: `src/groundkeeper.ts`
- Entry for programmatic use
- Executes all phases in sequence

## Error Handling

**Strategy:** Fail-fast on validation or phase failure; continue on info-level findings.

**Patterns:**

- **Schema Validation**: `validateSchema()` in `packages/core/src/schema.ts` returns error array; stage stops if errors present
- **Phase Execution**: `Phase.execute()` wraps `run()` with try-catch; logs error and returns failed result
- **Config Validation**: `ConfigLoader.validateConfig()` throws on invalid format or missing required fields
- **Pipeline Stopping**: `Groundkeeper.executePhases()` breaks loop on first failed phase result
- **Stage Dependency**: `runStages()` breaks loop on validation failure or execution error

## Cross-Cutting Concerns

**Logging:**
- Approach: Console-based logging with phase/stage prefixes
- Pattern: `console.log()` with `[${phaseName}]` or `[${stageName}]` prefix
- Timing: Phase base class logs start/completion with duration
- Files: Stage logs written to `.groundkeeper/logs/{stageName}.input.json` and `.groundkeeper/logs/{stageName}.output.json`

**Validation:**
- Approach: JSON schema validation at stage boundaries
- Location: `packages/core/src/schema.ts` - `validateSchema()` recursive validator
- Applied to: Stage input/output before/after execution
- Configuration: YAML schema validation via regex patterns

**Authentication:**
- Approach: Environment variable-based token management
- Tokens used: `GITHUB_TOKEN`, `OPENAI_API_KEY` (OpenAI runtime), Copilot SDK tokens
- Read at: CLI initialization in `packages/cli/src/index.ts`
- Scope checking: `packages/core/src/scope.ts` enforces allowed file patterns

---

*Architecture analysis: 2026-01-23*
