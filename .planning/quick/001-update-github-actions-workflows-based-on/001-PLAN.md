---
phase: 001-update-github-actions-workflows-based-on
plan: 001
type: execute
wave: 1
depends_on: []
files_modified:
  - .github/workflows/ci.yml
  - .github/workflows/groundkeeper.yml
  - .github/workflows/agent.yml
  - .github/workflows/example-advanced.yml
  - docs/examples/groundkeeper-advanced.yml
autonomous: true

must_haves:
  truths:
    - "CI workflow builds the repo and exercises the current CLI output path"
    - "Only one scheduled Groundkeeper workflow runs with the current config path and permissions"
    - "Example workflow no longer runs automatically from .github/workflows"
  artifacts:
    - path: ".github/workflows/ci.yml"
      provides: "CI build and CLI smoke check"
    - path: ".github/workflows/groundkeeper.yml"
      provides: "Scheduled Groundkeeper run using the local action"
    - path: "docs/examples/groundkeeper-advanced.yml"
      provides: "Archived advanced workflow example"
  key_links:
    - from: ".github/workflows/ci.yml"
      to: "dist/cli/src/index.js"
      via: "node invocation"
      pattern: "dist/cli/src/index\\.js"
    - from: ".github/workflows/groundkeeper.yml"
      to: "action.yml"
      via: "uses: ./"
      pattern: "uses: \\./"
    - from: ".github/workflows/groundkeeper.yml"
      to: ".github/agent.yml"
      via: "action input config"
      pattern: "config: \\.github/agent\\.yml"
---

<objective>
Refresh GitHub Actions workflows to match the current packages/ architecture and keep only necessary workflows active.

Purpose: Ensure CI and scheduled maintenance align with the new stage system and avoid running outdated or example workflows.
Output: Updated workflows plus a preserved example outside the active workflows folder.
</objective>

<execution_context>
@~/.config/opencode/get-shit-done/workflows/execute-plan.md
@~/.config/opencode/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@package.json
@action.yml
@.github/agent.yml
@groundkeeper.yml
@.github/workflows/ci.yml
@.github/workflows/agent.yml
@.github/workflows/groundkeeper.yml
@.github/workflows/example-advanced.yml
</context>

<tasks>

<task type="auto">
  <name>Task 1: Align CI workflow with current CLI output</name>
  <files>.github/workflows/ci.yml</files>
  <action>
Update the CI workflow to validate the current build output and CLI entry point from package.json. Keep Node 20 + npm ci, ensure the build step remains npm run build, and keep the CLI smoke test using the dist/cli/src/index.js path with --version and --help. Remove any legacy references or steps not needed for the packages/ build.
  </action>
  <verify>rg "dist/cli/src/index\\.js" .github/workflows/ci.yml</verify>
  <done>CI workflow builds the repo and runs the CLI from dist/cli/src/index.js without legacy path references.</done>
</task>

<task type="auto">
  <name>Task 2: Consolidate maintenance workflows and archive examples</name>
  <files>.github/workflows/groundkeeper.yml, .github/workflows/agent.yml, .github/workflows/example-advanced.yml, docs/examples/groundkeeper-advanced.yml</files>
  <action>
Keep a single scheduled Groundkeeper workflow based on the local action. Update .github/workflows/groundkeeper.yml to use config: .github/agent.yml (matching action.yml defaults), adjust the pull_request paths to watch .github/agent.yml, and add permissions for pull-requests: write and issues: write to support the report comment step. Remove .github/workflows/agent.yml since it duplicates scheduled maintenance via npm install. Move .github/workflows/example-advanced.yml to docs/examples/groundkeeper-advanced.yml to keep it as documentation without running it as a workflow.
  </action>
  <verify>rg "groundkeeper" .github/workflows/groundkeeper.yml</verify>
  <done>Only .github/workflows/groundkeeper.yml remains scheduled, it targets .github/agent.yml with correct permissions, and the advanced example no longer executes as a workflow.</done>
</task>

</tasks>

<verification>
Ensure .github/workflows/ lists only ci.yml and groundkeeper.yml after updates.</verification>

<success_criteria>
- CI workflow validates the current CLI build output path
- Scheduled Groundkeeper workflow uses .github/agent.yml and has permissions for reporting
- Example advanced workflow is preserved outside .github/workflows
</success_criteria>

<output>
After completion, create `.planning/quick/001-update-github-actions-workflows-based-on/001-SUMMARY.md`
</output>
