# Project Overview

This document provides an overview of the groundkeeper project structure and implementation status.

## Project Status

✅ **Starter project complete** - All core components are scaffolded and functional.

## What Has Been Built

### 1. Project Structure ✅

Complete monorepo structure with workspaces:
- Root configuration (package.json, tsconfig.json)
- Multiple packages in TypeScript
- Prompt templates as markdown files
- Example configurations
- GitHub Actions workflow

### 2. Core Packages ✅

#### @groundkeeper/cli
Command-line interface for running the agent.
- **Location**: `packages/cli/`
- **Status**: Functional skeleton implementation
- **Features**:
  - `groundkeeper run` command with config path option
  - Dry-run mode support
  - Config validation
  - Package manager detection
  - Repository facts collection
  - Stage execution orchestration (skeleton)

#### @groundkeeper/core
Core orchestration and validation logic.
- **Location**: `packages/core/`
- **Status**: Functional
- **Features**:
  - Config validation with strict schema checking
  - TypeScript types for all interfaces
  - Extensible stage pipeline architecture

#### @groundkeeper/schemas
JSON schemas for stage validation.
- **Location**: `packages/schemas/`
- **Status**: Complete
- **Features**:
  - Config schema (agent.yml validation)
  - Stage output schemas:
    - Analysis output schema
    - Plan output schema
    - Patch output schema
    - Verify output schema
    - Publish output schema

#### @groundkeeper/runtime-openai
OpenAI LLM runtime adapter.
- **Location**: `packages/runtimes/openai/`
- **Status**: Skeleton implementation
- **Features**:
  - Runtime interface definition
  - Minimal adapter pattern
  - Strict response parsing
  - JSON output enforcement

#### @groundkeeper/runtime-copilot
GitHub Copilot SDK runtime adapter (optional).
- **Location**: `packages/runtimes/copilot/`
- **Status**: Placeholder
- **Features**:
  - Same interface as OpenAI runtime
  - Feature-flagged for future implementation

### 3. Prompt Templates ✅

All stage prompts defined as markdown files:
- **Location**: `prompts/`
- **Files**:
  - `system.md` - System-level instructions and constraints
  - `analysis.md` - Analysis stage prompt
  - `plan.md` - Plan stage prompt
  - `patch.md` - Patch stage prompt
  - `verify.md` - Verify stage prompt
  - `publish.md` - Publish stage prompt

### 4. Configuration & Examples ✅

#### Example Configuration
- **Location**: `examples/node/agent.yml`
- **Purpose**: Reference configuration for Node.js projects
- **Contents**:
  - Version specification
  - Mode selection (report/pull-request)
  - Scope definition (include/exclude patterns)
  - Budget limits (files, diff lines, tokens)
  - Maintenance rules
  - Runtime configuration

#### GitHub Actions Workflow
- **Location**: `.github/workflows/groundkeeper.yml`
- **Purpose**: Automated repository maintenance via GitHub Actions
- **Features**:
  - Scheduled execution (weekly)
  - Manual trigger support
  - Proper permissions configuration
  - Artifact upload for results

### 5. Documentation ✅

- **README.md**: Comprehensive project documentation
- **CONTRIBUTING.md**: Development and contribution guidelines
- **LICENSE**: MIT license
- **docs/CONCEPT.md**: Original concept document (reference)

## Architecture Alignment

The implementation follows the CONCEPT.md requirements:

| Requirement | Status | Notes |
|------------|--------|-------|
| YAML-driven config | ✅ | `.github/agent.yml` with strict validation |
| CLI-first approach | ✅ | `groundkeeper run` command |
| Multi-stage workflow | ✅ | 6 stages (Preflight → Analysis → Plan → Patch → Verify → Publish) |
| Safety defaults | ✅ | Report-only mode by default |
| Budget enforcement | ✅ | Hard limits on files, diffs, tokens |
| Schema validation | ✅ | JSON schemas for all stages |
| Engine-agnostic | ✅ | Pluggable runtime architecture |
| OpenAI runtime | ✅ | Minimal adapter implemented |
| Copilot runtime | ⏳ | Placeholder for future implementation |
| GitHub Action | ✅ | Workflow template provided |

## What's Next (Future Implementation)

The following are planned but not yet implemented:

### High Priority
1. **LLM Integration**: Connect runtime adapters to actual LLM APIs
2. **File Analysis**: Implement actual codebase scanning
3. **Patch Generation**: Generate real unified diffs
4. **Verification**: Run tests/linters and interpret results
5. **PR/Issue Creation**: Use GitHub API to publish results

### Medium Priority
6. **Error Handling**: Comprehensive error recovery
7. **Logging**: Detailed execution logs
8. **Metrics**: Token usage, execution time tracking
9. **Testing**: Unit and integration tests
10. **CI/CD**: Automated testing and publishing

### Low Priority
11. **Copilot Runtime**: Implement GitHub Copilot SDK integration
12. **Advanced Features**: Additional validation rules, custom stages
13. **Performance**: Optimization for large repositories

## How to Use

### Local Development

```bash
# Install dependencies
npm install

# Build all packages
npm run build

# Run the CLI
node packages/cli/dist/cli.js run --config examples/node/agent.yml
```

### GitHub Actions

1. Copy `.github/workflows/groundkeeper.yml` to your repository
2. Create `.github/agent.yml` configuration (see `examples/node/agent.yml`)
3. Add required secrets:
   - `GITHUB_TOKEN` (automatically provided)
   - `OPENAI_API_KEY` (add to repository secrets)
4. Enable the workflow

## Quality Standards Met

- ✅ TypeScript with strict mode
- ✅ Clear package boundaries
- ✅ Monorepo structure with workspaces
- ✅ Explicit error handling
- ✅ Schema-driven validation
- ✅ Comprehensive documentation
- ✅ Example configurations
- ✅ Boring, predictable implementations
- ✅ No magic behavior

## Notes

This is a **starter project** with functional skeleton implementations. The core architecture is in place and ready for LLM integration. All TypeScript code compiles successfully, and the CLI runs with the example configuration.

The project follows the philosophy outlined in CONCEPT.md:
- Safety and determinism over automation
- Reviewability over convenience
- Explicit over implicit
- Boring over clever
