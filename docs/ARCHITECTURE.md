# Groundkeeper Architecture

This document describes the architecture and design principles of Groundkeeper.

## Overview

Groundkeeper is designed around a phase-based execution model that ensures predictable, safe, and reviewable repository maintenance.

## Core Principles

### 1. YAML is the Contract

All behavior is explicitly defined in `groundkeeper.yml`. This makes the tool's actions:
- **Version-controlled**: Changes to maintenance rules are tracked in git
- **Reviewable**: Team members can review and approve rule changes
- **Explicit**: No hidden behavior or magic

### 2. Read-only by Default

Groundkeeper never modifies repositories unless explicitly configured to do so:
- Default mode only generates reports
- Actions require opt-in via configuration
- No surprise commits or changes

### 3. Deterministic Output

Given the same repository state and configuration:
- Groundkeeper produces identical results
- Findings are consistent
- Reports are reproducible

### 4. No Direct Commits

Even when configured to make changes:
- All changes go through pull requests
- Each PR requires manual review
- No direct commits to any branch

### 5. No Auto-merge

Groundkeeper never auto-merges PRs:
- All changes require human approval
- Maintains safety and control
- Encourages review and learning

## Phase-Based Execution

Groundkeeper runs in five strict phases:

```
scan → analyze → plan → propose → act
```

### Phase 1: Scan

**Purpose**: Collect information about the repository

**Activities**:
- Enumerate files and directories
- Read repository metadata (package.json, etc.)
- Extract git information
- Collect structural information

**Output**: `ScanResult` containing:
- Repository info (owner, name, default branch)
- List of files
- Metadata dictionary

**Key Characteristics**:
- Read-only
- Fast execution
- No external API calls
- Deterministic

### Phase 2: Analyze

**Purpose**: Analyze collected data and identify issues

**Activities**:
- Execute configured tasks
- Apply built-in checks
- Generate findings
- Categorize by type and severity

**Output**: `AnalysisResult` containing:
- List of findings
- Summary statistics
- Findings grouped by type

**Key Characteristics**:
- Depends on scan results
- Extensible via tasks
- Produces structured findings
- No side effects

### Phase 3: Plan

**Purpose**: Create an action plan based on findings

**Activities**:
- Convert findings to actionable items
- Prioritize actions
- Estimate impact
- Group related changes

**Output**: `Plan` containing:
- List of planned actions
- Estimated changes (files, lines)

**Key Characteristics**:
- Transformation step
- Intent declaration
- No execution yet

### Phase 4: Propose

**Purpose**: Create concrete, reviewable proposals

**Activities**:
- Generate detailed change descriptions
- Create PR/issue templates
- Format proposals for human review

**Output**: `Proposal` containing:
- Title and description
- List of specific changes
- Approval requirements

**Key Characteristics**:
- Human-readable
- Review-ready
- No side effects

### Phase 5: Act

**Purpose**: Execute approved actions (if allowed)

**Activities**:
- Check permissions
- Generate reports (default)
- Create PRs (if enabled)
- Create issues (if enabled)

**Output**: Execution results including:
- Actions taken
- Generated artifacts
- API responses

**Key Characteristics**:
- Only phase with side effects
- Requires explicit permission
- Generates audit trail
- Always generates reports

## Component Architecture

### Groundkeeper Class

Main orchestrator that:
- Loads configuration
- Initializes context
- Executes phases in order
- Handles errors

### Phase Base Class

Abstract class that:
- Defines phase interface
- Handles execution timing
- Catches and reports errors
- Logs progress

### ConfigLoader

Responsible for:
- Finding configuration files
- Parsing YAML
- Validating structure
- Merging with defaults

### Context

Shared state passed through phases:
- Configuration
- Working directory
- Phase results
- GitHub information

## Extensibility

### Adding New Phases

1. Extend `Phase` base class
2. Implement `run()` method
3. Define input/output types
4. Add to phase chain

### Adding New Task Types

1. Add case in `AnalyzePhase`
2. Implement analysis logic
3. Return `Finding[]`
4. Document in README

### Adding New Actions

1. Add case in `PlanPhase`
2. Define action structure
3. Implement in `ActPhase`
4. Handle in `ProposePhase`

## Data Flow

```
Configuration (YAML)
    ↓
Groundkeeper Context
    ↓
[Scan Phase] → ScanResult
    ↓
[Analyze Phase] → AnalysisResult
    ↓
[Plan Phase] → Plan
    ↓
[Propose Phase] → Proposal
    ↓
[Act Phase] → Reports/PRs/Issues
```

## Error Handling

Each phase:
- Catches its own errors
- Returns success/failure status
- Includes error messages
- Stops execution on failure

Benefits:
- Graceful degradation
- Clear error reporting
- Prevents cascading failures
- Enables retry logic

## Security Considerations

1. **No secrets in config**: Configuration is stored in git
2. **Token handling**: GitHub tokens only used at runtime
3. **Read-only default**: Minimizes risk of accidental changes
4. **Explicit permissions**: Each action requires opt-in
5. **Audit trail**: All actions logged and reportable

## Performance Characteristics

- **Scan Phase**: O(n) where n = number of files
- **Analyze Phase**: O(m) where m = number of findings
- **Plan Phase**: O(m) where m = number of findings
- **Propose Phase**: O(p) where p = number of actions
- **Act Phase**: Depends on I/O (reports, API calls)

Typical execution time: < 5 seconds for small-medium repos

## Future Enhancements

Potential areas for extension:

1. **Custom analyzers**: Plugin system for custom checks
2. **More task types**: Dependency updates, code quality, etc.
3. **Advanced scheduling**: Time-based or event-based triggers
4. **Integration**: Slack, Teams, email notifications
5. **Machine learning**: Pattern recognition in findings
6. **Collaborative**: Multi-user approval workflows
