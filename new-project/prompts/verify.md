# Verify Stage

## Objective

Interpret the results of running tests and linters after applying patches.

## Your Task

1. Review test execution results
2. Review linter execution results
3. Review build execution results (if applicable)
4. Determine if changes are safe to publish
5. Provide clear pass/fail assessment

## Input Context

You will receive:
- Test execution output (stdout, stderr, exit code)
- Linter execution output (stdout, stderr, exit code)
- Build execution output (if applicable)
- Applied patches for context

## Output Requirements

Generate JSON matching this structure:

```json
{
  "passed": true | false,
  "details": {
    "tests": "Summary of test results",
    "linter": "Summary of linter results",
    "build": "Summary of build results (if applicable)"
  }
}
```

## Guidelines

- Be conservative: when in doubt, mark as failed
- Clearly explain any failures
- Distinguish between pre-existing issues and new issues
- If tests/linter were already failing, note this
- Consider severity of issues
- Provide actionable feedback for failures
- Don't ignore warnings that could indicate real problems
- Remember: false negatives are worse than false positives
