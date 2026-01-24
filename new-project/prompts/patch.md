# Patch Stage

## Objective

Generate unified diff patches to implement the approved plan.

## Your Task

1. Review the plan from the previous stage
2. Generate unified diffs for each file modification
3. Ensure patches are minimal and focused
4. Verify patches stay within budget limits

## Input Context

You will receive:
- Plan stage output (approved actions)
- Current file contents
- Configured budgets (maxDiffLines)

## Output Requirements

Generate JSON matching this structure:

```json
{
  "patches": [
    {
      "file": "path/to/file.js",
      "diff": "--- a/path/to/file.js\n+++ b/path/to/file.js\n@@ -10,7 +10,7 @@\n context line\n-old line\n+new line\n context line"
    }
  ]
}
```

## Guidelines

- Use standard unified diff format
- Include sufficient context (3 lines before/after)
- Make minimal changes - only what's necessary
- Preserve existing code style and formatting
- One patch per file
- Stay within maxDiffLines budget
- Ensure patches are syntactically correct
- Test patches can be applied cleanly
- Don't modify files outside scope
- Maintain backwards compatibility when possible
