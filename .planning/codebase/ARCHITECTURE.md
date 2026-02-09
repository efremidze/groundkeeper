# Architecture

**Analysis Date:** 2026-02-09

## Pattern Overview

**Overall:** Deterministic, schema-validated stage pipeline orchestrated by a CLI with pluggable LLM runtimes.

**Key Characteristics:**
- Fixed stage sequence with typed I/O enforced by JSON schema (`packages/core/src/stage.ts`, `packages/core/src/runner.ts`, `packages/schemas/stages/*.json`)
- CLI-driven orchestration with report/output generation (`packages/cli/src/index.ts`)
- Runtime adapters for LLM providers separated from orchestration (`packages/runtimes/openai/src/index.ts`, `packages/runtimes/copilot/src/index.ts`)

## Layers

**CLI Orchestration:**
- Purpose: Load config, enforce scope/budgets, build stages, run pipeline, write reports/publish payloads.
- Location: `packages/cli/src/index.ts`
- Contains: Command parsing, stage assembly, prompt/schema loading, output writing.
- Depends on: Core library, runtimes, prompt files, schema files.
- Used by: CLI executable (`package.json` -> `dist/cli/src/index.js`) and GitHub Action (`action.yml`).

**Core Library:**
- Purpose: Provide shared primitives for config, scope, budgets, schema validation, and stage execution.
- Location: `packages/core/src/`
- Contains: `config.ts`, `scope.ts`, `budgets.ts`, `schema.ts`, `runner.ts`, `stage.ts`, `repo.ts`, `prompt.ts`.
- Depends on: Node FS/path and JSON/YAML parsing (`packages/core/src/config.ts`, `packages/core/src/schema.ts`).
- Used by: CLI (`packages/cli/src/index.ts`).

**Runtime Adapters:**
- Purpose: Implement provider-specific `generateJson` behavior for LLM calls.
- Location: `packages/runtimes/*/src/index.ts`
- Contains: OpenAI fetch-based adapter and Copilot SDK adapter.
- Depends on: Provider SDKs or APIs (`packages/runtimes/openai/src/index.ts`, `packages/runtimes/copilot/src/index.ts`).
- Used by: CLI runtime selection (`packages/cli/src/index.ts`).

**Schemas:**
- Purpose: Define and validate stage input/output contracts and agent config schema.
- Location: `packages/schemas/`
- Contains: `agent.schema.json`, `stages/*.schema.json`.
- Depends on: JSON schema validation in `packages/core/src/schema.ts`.
- Used by: CLI stage setup and validation in `packages/cli/src/index.ts` and `packages/core/src/runner.ts`.

**Prompts:**
- Purpose: Stage-specific prompt templates for LLM interaction.
- Location: `prompts/`
- Contains: `system.md`, `analysis.md`, `plan.md`, `patch.md`, `verify.md`, `publish.md`.
- Depends on: Prompt loader in `packages/core/src/prompt.ts`.
- Used by: CLI stage execution in `packages/cli/src/index.ts`.

**GitHub Action Wrapper:**
- Purpose: Provide a composite action that runs the CLI and publishes reports.
- Location: `action.yml`
- Contains: Setup, install/build, CLI invocation, optional issue publishing.
- Depends on: Built CLI (`dist/cli/src/index.js`) or global `groundkeeper` binary.
- Used by: GitHub Actions workflows (e.g., `action.yml`).

## Data Flow

**CLI Run Pipeline:**

1. Load and validate agent config (`packages/core/src/config.ts`) from `.github/agent.yml`.
2. Collect repo facts (`packages/core/src/repo.ts`) and file list (`packages/cli/src/index.ts`).
3. Enforce scope and budgets (`packages/core/src/scope.ts`, `packages/core/src/budgets.ts`).
4. Build stage definitions with prompt/templates and schemas (`packages/cli/src/index.ts`, `prompts/*.md`, `packages/schemas/stages/*.json`).
5. Run stages sequentially with schema validation and logging (`packages/core/src/runner.ts`).
6. Write report and optional publish payload to `.groundkeeper/` (`packages/cli/src/index.ts`).

**State Management:**
- Stage data is passed via `StageContext` and stage outputs chained as the next input (`packages/core/src/stage.ts`, `packages/core/src/runner.ts`).

## Key Abstractions

**StageDefinition/StageContext/StageResult:**
- Purpose: Standardize stage execution contract.
- Examples: `packages/core/src/stage.ts`, `packages/core/src/runner.ts`, `packages/cli/src/index.ts`.
- Pattern: Stage pipeline with validated I/O and fail-fast behavior.

**AgentConfig:**
- Purpose: Configuration contract for scope, budgets, runtime, publish settings.
- Examples: `packages/core/src/config.ts`, `.github/agent.yml`.
- Pattern: Load/validate YAML then enforce constraints before running stages.

**PromptPayload:**
- Purpose: Normalize system/stage/schema/context payload passed to LLM.
- Examples: `packages/core/src/prompt.ts`, `packages/cli/src/index.ts`.
- Pattern: Build + serialize JSON payload for provider runtimes.

**Runtime Adapters:**
- Purpose: Provider-specific JSON generation from prompts.
- Examples: `packages/runtimes/openai/src/index.ts`, `packages/runtimes/copilot/src/index.ts`.
- Pattern: `generateJson(messages)` returns parsed JSON or throws errors.

## Entry Points

**CLI Binary:**
- Location: `packages/cli/src/index.ts`
- Triggers: `groundkeeper run` via `package.json` bin (`dist/cli/src/index.js`).
- Responsibilities: Parse args, load config, run stage pipeline, write outputs.

**GitHub Action:**
- Location: `action.yml`
- Triggers: GitHub Actions workflows.
- Responsibilities: Install/build CLI, run it, publish issue payload, upload artifacts.

## Error Handling

**Strategy:** Fail fast on schema or runtime errors, return structured stage results.

**Patterns:**
- Input/output validation errors stop the pipeline with `success: false` (`packages/core/src/runner.ts`).
- Config validation throws with aggregated error list (`packages/core/src/config.ts`).

## Cross-Cutting Concerns

**Logging:** Stage start logs and JSON input/output logs in `.groundkeeper/logs` (`packages/core/src/runner.ts`).
**Validation:** JSON schema validation for stages (`packages/core/src/schema.ts`) and manual config validation (`packages/core/src/config.ts`).
**Authentication:** Provider credentials via env vars (`packages/cli/src/index.ts`) and GitHub token injection in action runtime (`action.yml`).

---

*Architecture analysis: 2026-02-09*
