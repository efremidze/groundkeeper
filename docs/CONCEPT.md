# Groundkeeper Concept

Groundkeeper is a deterministic, YAML-driven repository maintenance agent designed for safe, reviewable runs in GitHub workflows.

## Core Ideas

- **YAML is the source of truth**: `.github/agent.yml` defines scope, budgets, runtime, and publish behavior.
- **Schema-validated boundaries**: Inputs and outputs are JSON validated by `packages/schemas/agent.schema.json` and stage schemas.
- **Runner, not a service**: The CLI drives execution; the workflow wraps the CLI.
- **No hidden access**: The runner only talks to configured LLM runtimes.

## Execution Model

- CLI-first: `groundkeeper run --config .github/agent.yml`.
- Workflow wrapper: GitHub workflow calls the CLI with the same config file.
- Stage runner: fixed order with per-stage prompts from `prompts/` and JSON schemas.

## Stages (Fixed Order)

1. **Preflight** — gathers repo metadata and validates scope and budgets.
2. **Analysis** — read-only review of repo context.
3. **Plan** — outlines the plan only, no code output.
4. **Patch** — produces unified diffs only.
5. **Verify** — runs checks and interprets results.
6. **Publish** — drafts PR or issue content when publish is enabled.

## Repository Layout

- `packages/cli` — CLI entrypoint and command handling
- `packages/core` — stage runner, config loading, scope, budgets
- `packages/runtimes` — OpenAI and Copilot adapters
- `packages/schemas` — agent config schema and stage I/O schemas
- `prompts/` — stage prompt templates

## Safety Defaults

- Default mode is report-only.
- Publish requires explicit opt-in in `.github/agent.yml`.
- Scope and budget checks happen before any LLM call.

## Out of Scope

- SaaS backend
- Background services
- Auto-merge or direct commits
