# groundkeeper

A deterministic, YAML-driven repository maintenance agent.

## Philosophy

**groundkeeper** prioritizes safety, determinism, and reviewability over automation. It's designed as a runner you control, not a SaaS that controls you.

### Core Principles

- **Deterministic**: No surprises. Every action is predictable and reproducible.
- **YAML-driven**: Configuration is the source of truth (`.github/agent.yml`).
- **Review-first**: Default mode is report-only. PRs require explicit opt-in.
- **Transparent**: All LLM interactions are structured JSON with schema validation.
- **Scoped**: Hard budgets on files, diff size, and tokens prevent runaway behavior.

## Architecture

### Execution Model

groundkeeper runs as a CLI tool (`groundkeeper run`) that can be wrapped by a GitHub Action. The agent orchestrates a fixed multi-stage workflow:

1. **Preflight** (deterministic, no LLM) - Validates config and collects repo facts
2. **Analysis** (LLM, read-only) - Examines codebase state
3. **Plan** (LLM, no code) - Proposes maintenance actions
4. **Patch** (LLM, unified diff only) - Generates code changes
5. **Verify** (runner executes tests/lint; LLM interprets results) - Validates changes
6. **Publish** (LLM generates PR/issue content only) - Prepares output

Each stage is isolated, with input/output logged and validated against JSON schemas.

### Safety Defaults

- **Report-only mode**: Default behavior is to analyze and report, not modify
- **No auto-merge**: Pull request creation requires explicit configuration
- **Scope enforcement**: Changes outside configured scope abort execution
- **Budget limits**: Hard caps on file count, diff size, and API tokens
- **No arbitrary network access**: LLM can only communicate via configured runtimes

### Engine Agnostic

groundkeeper is runtime-agnostic by default:
- **OpenAI runtime**: Default LLM backend (minimal adapter)
- **Copilot SDK runtime**: Optional pluggable runtime (feature-flagged)
- Same input/output contracts across all runtimes
- No runtime-specific logic in core orchestration

## Installation

```bash
npm install -g groundkeeper
```

Or use directly via npx:

```bash
npx groundkeeper run
```

## Configuration

Create a `.github/agent.yml` file in your repository:

```yaml
version: 1
mode: report  # or "pull-request"
scope:
  include:
    - "src/**/*.js"
    - "lib/**/*.js"
  exclude:
    - "**/*.test.js"
budgets:
  maxFiles: 50
  maxDiffLines: 500
  maxTokens: 10000
rules:
  - "Update outdated dependencies in package.json"
  - "Fix ESLint errors"
  - "Add missing JSDoc comments"
runtime:
  type: openai  # or "copilot"
  model: gpt-4
```

See `examples/node/agent.yml` for a complete example.

## Usage

### Local Development

```bash
# Run with default config (.github/agent.yml)
groundkeeper run

# Run with custom config
groundkeeper run --config path/to/agent.yml
```

### GitHub Actions

Add to `.github/workflows/groundkeeper.yml`:

```yaml
name: Repository Maintenance
on:
  schedule:
    - cron: '0 0 * * 0'  # Weekly on Sunday
  workflow_dispatch:

jobs:
  maintain:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: efremidze/groundkeeper@v1
        with:
          config: .github/agent.yml
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
```

## Project Structure

```
groundkeeper/
├─ packages/
│  ├─ cli/              # Node CLI
│  ├─ core/             # Orchestration + validation
│  ├─ runtimes/
│  │  ├─ openai/        # Default LLM runtime
│  │  └─ copilot/       # Optional Copilot SDK runtime
│  └─ schemas/          # JSON schemas per stage
├─ prompts/             # Stage prompt templates
├─ examples/            # Example configurations
└─ .github/workflows/   # GitHub Action workflow
```

## Non-Goals

groundkeeper explicitly does NOT:
- Provide a SaaS backend or UI/dashboard
- Maintain cross-repo memory or state
- Auto-upgrade dependencies
- Auto-merge pull requests
- Run background services

## Development

```bash
# Install dependencies
npm install

# Build all packages
npm run build

# Run tests
npm run test

# Run linter
npm run lint
```

## License

MIT © Lasha Efremidze
