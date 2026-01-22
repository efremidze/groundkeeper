# Groundkeeper - Quick Reference

## What is Groundkeeper?

Groundkeeper is an automated repository maintenance tool that helps keep your GitHub repositories healthy by:
- Scanning your repository for common issues
- Analyzing files and metadata
- Generating actionable reports
- Optionally creating pull requests for fixes

## Quick Start (30 seconds)

```bash
# Install globally
npm install -g @efremidze/groundkeeper

# Initialize configuration
groundkeeper init

# Run analysis
groundkeeper run

# Check the report
cat .groundkeeper/report.md
```

## CLI Commands

| Command | Description |
|---------|-------------|
| `groundkeeper run` | Run all phases and generate reports |
| `groundkeeper scan` | Only scan the repository |
| `groundkeeper analyze` | Scan and analyze |
| `groundkeeper init` | Create a groundkeeper.yml config file |

## Configuration File

Create `groundkeeper.yml` in your repository root:

```yaml
version: '1.0'

tasks:
  - id: check-docs
    type: check-documentation
    enabled: true
  
  - id: check-github
    type: check-github-setup
    enabled: true

actions:
  generateReports: true
  createPullRequests: false  # Set to true to create PRs
  createIssues: false

output:
  directory: .groundkeeper
  format: markdown  # or json, html
```

## GitHub Action Usage

Add to `.github/workflows/groundkeeper.yml`:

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
      - uses: actions/checkout@v4
      - uses: efremidze/groundkeeper@v1
        with:
          config: groundkeeper.yml
```

## Task Types

| Task Type | Description |
|-----------|-------------|
| `check-documentation` | Checks for README, LICENSE, etc. |
| `check-github-setup` | Analyzes GitHub Actions setup |
| `check-dependencies` | Reviews dependencies |
| `check-security` | Checks for security issues |

## Phases

Groundkeeper runs in 5 phases:

1. **Scan** - Collects repository information
2. **Analyze** - Identifies issues and generates findings
3. **Plan** - Creates action plan for fixes
4. **Propose** - Generates detailed proposals
5. **Act** - Executes actions (reports only by default)

## Output

Reports are saved to `.groundkeeper/` directory:
- `report.md` - Markdown format (default)
- `report.json` - JSON format (if enabled)

## Safety Features

✅ **Read-only by default** - Won't modify your repo  
✅ **No auto-merge** - All changes require review  
✅ **Deterministic** - Same input = same output  
✅ **YAML contract** - All behavior is explicit  
✅ **Phase-based** - Clear execution flow  

## Common Use Cases

### Weekly Repository Health Check

```yaml
# .github/workflows/weekly-maintenance.yml
on:
  schedule:
    - cron: '0 9 * * 1'  # Monday 9 AM
```

### PR Comment with Analysis

```yaml
on:
  pull_request:

jobs:
  analyze:
    steps:
      - uses: efremidze/groundkeeper@v1
      - uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const report = fs.readFileSync('.groundkeeper/report.md', 'utf8');
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: report
            });
```

### Custom Task Configuration

```yaml
# groundkeeper.yml
tasks:
  - id: docs-check
    type: check-documentation
    enabled: true
  
  - id: security-scan
    type: check-security
    enabled: true
    config:
      checkEnvFiles: true
```

## Extending Groundkeeper

### Adding Custom Analyzers

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to:
- Add new task types
- Create custom phases
- Extend the analyzer

### Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for:
- Design principles
- Phase system details
- Extension points

## Statistics

- **14** TypeScript source files
- **~1,850** lines of code
- **15** unit tests (100% passing)
- **5** execution phases
- **4** built-in task types
- **0** security vulnerabilities

## Need Help?

- **Documentation**: See [README.md](README.md)
- **Contributing**: See [CONTRIBUTING.md](CONTRIBUTING.md)
- **Issues**: [GitHub Issues](https://github.com/efremidze/groundkeeper/issues)

## License

MIT License - see [LICENSE](LICENSE)
