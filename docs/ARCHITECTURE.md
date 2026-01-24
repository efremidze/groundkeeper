# Groundkeeper Architecture

This document describes the stage-based architecture and data flow for Groundkeeper.

## Overview

Groundkeeper runs a fixed six-stage pipeline with schema-validated inputs and outputs. The stage registry lives in `packages/core/src/stage.ts`.

## Stage Registry

Stages are executed in this order (see `packages/core/src/stage.ts`):

1. **Preflight**
2. **Analysis**
3. **Plan**
4. **Patch**
5. **Verify**
6. **Publish**

Each stage uses a prompt template from `prompts/` and a JSON schema from `packages/schemas/stages`.

## Configuration and Schemas

- Configuration lives in `.github/agent.yml`.
- The config file is validated against `packages/schemas/agent.schema.json`.
- Stage I/O uses per-stage schemas in `packages/schemas/stages`.

## Core Components

- `packages/cli` — CLI entrypoint and command parsing
- `packages/core` — stage runner, config load, scope, budgets
- `packages/runtimes` — OpenAI and Copilot adapters
- `packages/schemas` — agent config schema and stage I/O schemas
- `prompts/` — stage prompt templates

## Data Flow

```
.github/agent.yml
  ↓
Config load + schema validation
  ↓
Preflight → Analysis → Plan → Patch → Verify → Publish
  ↓
.groundkeeper/report.md
```

## Safety Principles

- Report-only is the default mode.
- Scope and budget checks happen before LLM calls.
- LLM output is parsed and validated before use.
- Publish runs only when enabled in config.
