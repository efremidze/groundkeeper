# Contributing to groundkeeper

Thank you for your interest in contributing to groundkeeper!

## Development Setup

1. Clone the repository:
```bash
git clone https://github.com/efremidze/groundkeeper2.git
cd groundkeeper2
```

2. Install dependencies:
```bash
npm install
```

3. Build all packages:
```bash
npm run build
```

## Project Structure

- `packages/cli/` - Command-line interface
- `packages/core/` - Core orchestration and validation logic
- `packages/schemas/` - JSON schemas for stage validation
- `packages/runtimes/openai/` - OpenAI LLM runtime adapter
- `packages/runtimes/copilot/` - GitHub Copilot SDK runtime adapter
- `prompts/` - Prompt templates for each stage
- `examples/` - Example configurations

## Architecture Principles

1. **Safety First**: All changes must be deterministic and reviewable
2. **Schema Validation**: All LLM outputs must be validated against JSON schemas
3. **No Magic**: Explicit is better than implicit
4. **Budget Enforcement**: Hard limits on files, diffs, and tokens
5. **Scope Restrictions**: Only work on files within configured scope

## Making Changes

1. Create a new branch for your feature/fix
2. Make your changes in the appropriate package
3. Build and test your changes
4. Submit a pull request with a clear description

## Code Style

- Use TypeScript for all new code
- Follow existing conventions in the codebase
- Add comments for complex logic
- Keep functions small and focused
- Write clear commit messages

## Testing

Before submitting a PR:
- Ensure all packages build successfully
- Test the CLI with example configurations
- Verify schema validation works correctly
- Check that the README is up to date

## Pull Request Guidelines

- Keep PRs focused on a single change
- Update documentation as needed
- Add tests for new functionality
- Ensure CI passes

## Questions?

Open an issue for discussion before starting major changes.
