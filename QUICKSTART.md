# Groundkeeper - Quick Reference

## What is Groundkeeper?

Groundkeeper is a deterministic repository maintenance agent that executes a six-stage pipeline to produce structured reports:

1. Preflight
2. Analysis
3. Plan
4. Patch
5. Verify
6. Publish

## Quick Start (30 seconds)

```bash
# Install globally
npm install -g groundkeeper

# Run with a config file
groundkeeper run --config .github/agent.yml

# Check the report
cat .groundkeeper/report.md
```

## CLI Commands

| Command | Description |
|---------|-------------|
| `groundkeeper run` | Run the full stage pipeline and generate a report |

Common options:

```bash
groundkeeper run --config .github/agent.yml --directory .
```

## Configuration File

Create `.github/agent.yml` in your repository root and validate it against `packages/schemas/agent.schema.json`. This file is the source of truth for the CLI and Action by default; the root `groundkeeper.yml` is an example config and only used if you pass it explicitly with `--config`:

```yaml
$schema: ../packages/schemas/agent.schema.json
version: '1.0'
mode: report-only

scope:
  include:
    - src/**
    - docs/**
    - README.md
  exclude:
    - node_modules/**
    - dist/**

budgets:
  maxFiles: 100
  maxDiffLines: 800
  maxTokens: 10000

rules:
  allow:
    - documentation
    - formatting
  deny:
    - dependency-upgrades

runtime:
  provider: openai

publish:
  enabled: false
```

## GitHub Action Usage

Add to `.github/workflows/groundkeeper.yml` (the filename is flexible; this is the convention used in this repo):

```yaml
name: Repository Maintenance

on:
  schedule:
    - cron: '0 0 * * 0'  # Weekly
  workflow_dispatch:

jobs:
  maintenance:
    runs-on: ubuntu-latest
    steps:
      - uses: efremidze/groundkeeper@v1
        with:
          config: .github/agent.yml
```

## Output

Reports are saved to `.groundkeeper/` directory:

- `report.md` - Markdown format (default)
- `report.json` - JSON format (if enabled)

## Safety Features

✅ **Read-only by default** - Won't modify your repo
✅ **No auto-merge** - All changes require review
✅ **Deterministic** - Same input = same output
✅ **YAML spec** - All behavior is explicit
✅ **Stage-based** - Clear execution flow

## Need Help?

- **Documentation**: See [README.md](README.md)
- **Contributing**: See [CONTRIBUTING.md](CONTRIBUTING.md)
- **Issues**: [GitHub Issues](https://github.com/groundkeeper/issues)

## License

MIT License - see [LICENSE](LICENSE)
