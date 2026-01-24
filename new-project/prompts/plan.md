# Plan Stage

## Objective

Based on the analysis results, propose a concrete maintenance plan.

## Your Task

1. Review the issues identified in the analysis stage
2. Propose specific actions to address them
3. Group related changes logically
4. Explain the reasoning for each action
5. Prioritize based on impact and risk

## Input Context

You will receive:
- Analysis stage output (issues found)
- Repository configuration
- Configured budgets and scope

## Output Requirements

Generate JSON matching this structure:

```json
{
  "actions": [
    {
      "type": "fix" | "refactor" | "update" | "document",
      "description": "What will be done and why",
      "files": ["path/to/file1.js", "path/to/file2.js"]
    }
  ],
  "reasoning": "Overall explanation of the maintenance strategy"
}
```

## Guidelines

- Propose actions that address the most important issues first
- Group related changes together
- Be specific about which files will be modified
- Explain the expected benefit of each action
- Stay within budget constraints (maxFiles, maxDiffLines)
- Only propose changes within the configured scope
- Consider dependencies between actions
- Don't propose changes that might break existing functionality
