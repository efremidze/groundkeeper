# Groundkeeper

## What This Is

An engine-agnostic, deterministic repository maintenance agent. It runs a fixed 6-stage pipeline (preflight → analysis → plan → patch → verify → publish) with YAML-driven configuration, schema validation at every boundary, and pluggable LLM runtimes. Designed for safety and reviewability over automation.

## Core Value

**Determinism and safety first.** Every LLM output is structured JSON validated by schemas. No arbitrary network access. No surprise PRs. Report-only by default.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

- ✓ 6-stage pipeline (preflight, analysis, plan, patch, verify, publish) — existing
- ✓ YAML configuration as source of truth (`.github/agent.yml`) — existing
- ✓ Schema validation at stage input/output boundaries — existing
- ✓ Pluggable LLM runtimes (OpenAI, Copilot) — existing
- ✓ Budget enforcement (max files, diff lines, tokens) — existing
- ✓ Scope enforcement (include/exclude file patterns) — existing
- ✓ Report generation to `.groundkeeper/` — existing
- ✓ GitHub Action wrapper — existing
- ✓ CLI entry point (`groundkeeper run`) — existing

### Active

<!-- Current scope. Building toward these. -->

- [ ] Remove legacy phase system (`src/phases/`, `src/groundkeeper.ts`, `src/cli.ts`, `src/types.ts`, `src/config.ts`)
- [ ] Remove legacy tests (`src/__tests__/`)
- [ ] Update `package.json` bin entry to point only to new CLI
- [ ] Remove stale npm scripts referencing legacy code
- [ ] Update README to document actual architecture
- [ ] Update CONCEPT.md if it diverges from implementation
- [ ] Verify `action.yml` uses only new stage system

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- SaaS backend — this is a runner, not a service
- UI/dashboard — CLI and GitHub Actions are the interfaces
- Cross-repo memory — each run is stateless by design
- Dependency auto-upgrades — not in v1 scope per CONCEPT.md
- Auto-merge — requires explicit config, not default behavior
- Background services — runs on-demand only
- Autofix mode — report-only in v1

## Context

This is a brownfield cleanup project. The codebase has two parallel implementations:

1. **Legacy phase system** (`src/`): 5 phases (Scan, Analyze, Plan, Propose, Act) with context-passing pattern
2. **New stage system** (`packages/cli/`): 6 stages matching CONCEPT.md with schema validation

The new stage system is complete and aligns with CONCEPT.md. The goal is to remove the legacy system and consolidate around the new architecture.

**Key files to preserve:**
- `packages/cli/src/index.ts` — main CLI
- `packages/core/src/` — stage runner, schema validation, config loading
- `packages/runtimes/` — OpenAI and Copilot adapters
- `packages/schemas/` — JSON schemas for each stage
- `prompts/` — stage prompt templates
- `action.yml` — GitHub Action definition

**Key files to remove:**
- `src/phases/` — legacy phase implementations
- `src/groundkeeper.ts` — legacy orchestrator
- `src/cli.ts` — legacy CLI commands
- `src/types.ts` — legacy type definitions
- `src/config.ts` — legacy config loader
- `src/__tests__/` — legacy tests

## Constraints

- **Tech stack**: Node.js 20+, TypeScript, npm — existing infrastructure
- **Compatibility**: Must not break `action.yml` consumers
- **Philosophy**: Safety over automation, determinism over magic

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Keep new stage system, remove legacy phases | New system aligns with CONCEPT.md, has schema validation | — Pending |
| Preserve packages/ structure | Clean separation of concerns (cli, core, runtimes, schemas) | — Pending |

---
*Last updated: 2026-01-23 after initialization*
