# Groundkeeper

An open-source GitHub Actions repository maintenance tool that helps keep your repositories healthy and up-to-date.

## Features

- **YAML-driven configuration** - Define maintenance rules in a simple `groundkeeper.yml` file
- **Read-only by default** - Safe to run without worrying about accidental changes
- **Deterministic output** - Predictable and reviewable results
- **Phase-based execution** - Clear separation: scan → analyze → plan → propose → act
- **No auto-merge** - All changes require manual review and approval
- **CLI and GitHub Action** - Use locally or as part of your CI/CD pipeline

## Installation

### As a CLI tool

```bash
npm install -g @efremidze/groundkeeper
```

### As a GitHub Action

Add to your workflow file (e.g., `.github/workflows/groundkeeper.yml`):

```yaml
name: Repository Maintenance
on:
  schedule:
    - cron: '0 0 * * 0'  # Weekly on Sunday
  workflow_dispatch:

jobs:
  maintenance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Run Groundkeeper
        uses: efremidze/groundkeeper@v1
        with:
          config: groundkeeper.yml
          github-token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Upload Report
        uses: actions/upload-artifact@v4
        with:
          name: groundkeeper-report
          path: .groundkeeper/
```

## Quick Start

1. **Initialize configuration**:

```bash
groundkeeper init
```

This creates a `groundkeeper.yml` file in your repository.

2. **Edit configuration** to define your maintenance tasks:

```yaml
version: '1.0'

repository:
  defaultBranch: main

tasks:
  - id: check-docs
    type: check-documentation
    description: Check for missing documentation
    enabled: true

  - id: check-github
    type: check-github-setup
    description: Check GitHub Actions setup
    enabled: true

actions:
  createPullRequests: false
  createIssues: false
  generateReports: true

output:
  directory: .groundkeeper
  format: markdown
```

3. **Run Groundkeeper**:

```bash
groundkeeper run
```

## Usage

### CLI Commands

#### `groundkeeper run`

Run all phases (scan → analyze → plan → propose → act):

```bash
groundkeeper run [options]

Options:
  -c, --config <path>      Path to configuration file (default: "groundkeeper.yml")
  -d, --directory <path>   Working directory (default: current directory)
```

#### `groundkeeper scan`

Run only the scan phase:

```bash
groundkeeper scan [options]
```

#### `groundkeeper analyze`

Run scan and analyze phases:

```bash
groundkeeper analyze [options]
```

#### `groundkeeper init`

Initialize a new configuration file:

```bash
groundkeeper init [options]

Options:
  -d, --directory <path>   Directory to create config in (default: current directory)
```

## Configuration

### Schema

```yaml
version: string           # Configuration version (required)

repository:
  defaultBranch: string   # Default branch name (default: "main")

tasks:                    # List of maintenance tasks
  - id: string           # Unique task identifier
    type: string         # Task type
    description: string  # Task description
    enabled: boolean     # Whether task is enabled (default: true)
    config: object       # Task-specific configuration

actions:                  # Actions to perform
  createPullRequests: boolean    # Create PRs for changes (default: false)
  createIssues: boolean          # Create issues for findings (default: false)
  generateReports: boolean       # Generate reports (default: true)

output:                   # Output settings
  directory: string      # Output directory (default: ".groundkeeper")
  format: string         # Output format: json, markdown, html (default: "markdown")
```

### Task Types

- `check-documentation` - Check for missing or outdated documentation
- `check-github-setup` - Check GitHub Actions and repository setup
- `check-dependencies` - Analyze project dependencies
- `check-security` - Check for security issues

## Phases

Groundkeeper runs in strict phases to ensure predictable and safe operation:

1. **Scan** - Collects information about the repository
   - Files, directories, metadata
   - Package information
   - Git configuration

2. **Analyze** - Analyzes collected data and generates findings
   - Documentation completeness
   - Security issues
   - Best practices

3. **Plan** - Creates a plan for addressing findings
   - Proposes actions
   - Estimates impact

4. **Propose** - Creates concrete proposals for changes
   - Generates descriptions
   - Requires approval by default

5. **Act** - Executes approved actions (only if explicitly allowed)
   - Generates reports
   - Creates PRs/issues (if enabled)
   - Never auto-merges

## Core Principles

### YAML is the Contract

All maintenance rules are defined in `groundkeeper.yml`. This makes the tool's behavior explicit and version-controlled.

### Read-only by Default

Groundkeeper won't make changes unless explicitly configured to do so. By default, it only generates reports.

### Deterministic Output

Given the same repository state and configuration, Groundkeeper produces the same results.

### No Direct Commits

Groundkeeper never commits directly to your repository. All changes go through PRs that require manual review.

### No Auto-merge

Even when creating PRs, Groundkeeper never auto-merges. All changes require human approval.

## Examples

### Generate a maintenance report

```bash
groundkeeper run
cat .groundkeeper/report.md
```

### Check only documentation

```yaml
# groundkeeper.yml
version: '1.0'
tasks:
  - id: docs-only
    type: check-documentation
    enabled: true
```

### Run in CI/CD

```yaml
# .github/workflows/maintenance.yml
name: Weekly Maintenance
on:
  schedule:
    - cron: '0 0 * * 0'

jobs:
  groundkeeper:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: efremidze/groundkeeper@v1
```

## Development

### Setup

```bash
git clone https://github.com/efremidze/Groundkeeper.git
cd Groundkeeper
npm install
```

### Build

```bash
npm run build
```

### Run locally

```bash
npm start
```

### Test

```bash
npm test
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Author

Lasha Efremidze

---

**Note:** Groundkeeper is designed to be safe and non-intrusive. It won't make changes to your repository without explicit permission.