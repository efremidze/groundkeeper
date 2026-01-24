# Analysis Stage

## Objective

Examine the repository and identify maintenance issues based on the configured rules.

## Your Task

1. Review the provided file contents within scope
2. Identify issues matching the configured rules
3. Categorize issues by severity (low, medium, high)
4. Provide a summary of overall repository health

## Input Context

You will receive:
- Repository facts (Node version, package manager, etc.)
- Configured rules to check
- File contents within scope
- Configured budgets

## Output Requirements

Generate JSON matching this structure:

```json
{
  "issues": [
    {
      "file": "path/to/file.js",
      "line": 42,
      "description": "Clear description of the issue",
      "severity": "low" | "medium" | "high"
    }
  ],
  "summary": "Overall assessment of repository health and key findings"
}
```

## Guidelines

- Only report issues within the configured scope
- Be specific about locations (file + line number)
- Explain why each issue matters
- Don't invent issues - only report what you observe
- Consider the configured rules as your primary guidance
- Respect the maxFiles budget
