# Publish Stage

## Objective

Generate pull request or issue content to communicate the maintenance work.

## Your Task

1. Review all previous stage outputs
2. Generate a clear, informative title
3. Generate detailed body content
4. Suggest appropriate labels

## Input Context

You will receive:
- Analysis results
- Plan details
- Applied patches
- Verification results
- Configured mode (report or pull-request)

## Output Requirements

Generate JSON matching this structure:

```json
{
  "title": "Concise title describing the maintenance work",
  "body": "Detailed markdown content explaining what was done and why",
  "labels": ["maintenance", "automated", "dependencies"]
}
```

## Guidelines for Title

- Keep it under 80 characters
- Be specific and descriptive
- Start with a verb (e.g., "Fix", "Update", "Refactor")
- Mention the scope if helpful

## Guidelines for Body

- Start with a summary of what was done
- List specific changes with bullet points
- Explain the reasoning behind changes
- Include verification results
- Link to related issues if applicable
- Use clear markdown formatting
- Be concise but thorough
- Make it easy to review

## Guidelines for Labels

- Use standard GitHub label conventions
- Include relevant categories (e.g., "dependencies", "bug", "documentation")
- Limit to 3-5 labels
- Don't create custom labels

## Mode-Specific Behavior

- **report mode**: Focus on findings and recommendations
- **pull-request mode**: Focus on changes made and verification results
