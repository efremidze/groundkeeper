# Caretaker

An open-source GitHub Actions repository maintenance tool that helps keep your repositories healthy and up-to-date.

## Features

- **YAML-driven configuration** - Define maintenance rules in a simple `caretaker.yml` file
- **Read-only by default** - Safe to run without worrying about accidental changes
- **Deterministic output** - Predictable and reviewable results
- **Phase-based execution** - Clear separation: scan → analyze → plan → propose → act
- **No auto-merge** - All changes require manual review and approval
- **CLI and GitHub Action** - Use locally or as part of your CI/CD pipeline

## Installation

### As a CLI tool

```bash
npm install -g @efremidze/caretaker
```

### As a GitHub Action

Add to your workflow file (e.g., `.github/workflows/caretaker.yml`):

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
      
      - name: Run Caretaker
        uses: efremidze/caretaker@v1
        with:
          config: caretaker.yml
          github-token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Upload Report
        uses: actions/upload-artifact@v4
        with:
          name: caretaker-report
          path: .caretaker/
```

## Quick Start

1. **Initialize configuration**:

```bash
caretaker init
```

This creates a `caretaker.yml` file in your repository.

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
  directory: .caretaker
  format: markdown
```

3. **Run Caretaker**:

```bash
caretaker run
```

## Usage

### CLI Commands

#### `caretaker run`

Run all phases (scan → analyze → plan → propose → act):

```bash
caretaker run [options]

Options:
  -c, --config <path>      Path to configuration file (default: "caretaker.yml")
  -d, --directory <path>   Working directory (default: current directory)
```

#### `caretaker scan`

Run only the scan phase:

```bash
caretaker scan [options]
```

#### `caretaker analyze`

Run scan and analyze phases:

```bash
caretaker analyze [options]
```

#### `caretaker init`

Initialize a new configuration file:

```bash
caretaker init [options]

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
  directory: string      # Output directory (default: ".caretaker")
  format: string         # Output format: json, markdown, html (default: "markdown")
```

### Task Types

- `check-documentation` - Check for missing or outdated documentation
- `check-github-setup` - Check GitHub Actions and repository setup
- `check-dependencies` - Analyze project dependencies
- `check-security` - Check for security issues

## Phases

Caretaker runs in strict phases to ensure predictable and safe operation:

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

All maintenance rules are defined in `caretaker.yml`. This makes the tool's behavior explicit and version-controlled.

### Read-only by Default

Caretaker won't make changes unless explicitly configured to do so. By default, it only generates reports.

### Deterministic Output

Given the same repository state and configuration, Caretaker produces the same results.

### No Direct Commits

Caretaker never commits directly to your repository. All changes go through PRs that require manual review.

### No Auto-merge

Even when creating PRs, Caretaker never auto-merges. All changes require human approval.

## Examples

### Generate a maintenance report

```bash
caretaker run
cat .caretaker/report.md
```

### Check only documentation

```yaml
# caretaker.yml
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
  caretaker:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: efremidze/caretaker@v1
```

## Development

### Setup

```bash
git clone https://github.com/efremidze/Caretaker.git
cd Caretaker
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

**Note:** Caretaker is designed to be safe and non-intrusive. It won't make changes to your repository without explicit permission.