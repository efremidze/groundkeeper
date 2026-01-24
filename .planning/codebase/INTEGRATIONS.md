# External Integrations

**Analysis Date:** 2026-01-23

## APIs & External Services

**LLM Providers:**
- OpenAI API - LLM-powered analysis and code generation
  - SDK/Client: Native fetch-based HTTP client in `packages/runtimes/openai/src/index.ts`
  - Auth: `OPENAI_API_KEY` environment variable
  - Endpoint: `https://api.openai.com/v1/chat/completions` (default, configurable)
  - Model selection: `OPENAI_MODEL` environment variable
  - Configuration: Optional custom endpoint via `OPENAI_ENDPOINT` env var

- GitHub Copilot - Alternative LLM runtime for analysis and generation
  - SDK/Client: `@github/copilot-sdk` npm package (v0.1.16)
  - Auth: GitHub authentication (handled by SDK)
  - Model selection: `COPILOT_MODEL` environment variable
  - Configuration: Session-based with configurable timeout via `CopilotRuntimeOptions.timeoutMs`

**GitHub:**
- GitHub Actions - CI/CD execution and workflow triggers
  - Read/write permissions for repository operations
  - Token-based auth via `GITHUB_TOKEN` (from secrets)
  - API access via `actions/github-script@v7`
- GitHub Issues API - Report publishing and comments
  - Used in `action.yml` lines 91-96 for creating issues
  - Used in `.github/workflows/groundkeeper.yml` for PR comments

## Data Storage

**Databases:**
- None detected - This is a stateless repository maintenance tool

**File Storage:**
- Local filesystem only - Reports written to `.groundkeeper/` directory
  - Report output: `.groundkeeper/report.md`
  - Publish payload: `.groundkeeper/publish.json`

**Configuration Storage:**
- YAML files - Agent configuration loaded from `agent.yml` or custom path
  - Config loader: `loadAgentConfig()` in `packages/core/src/config.ts`
  - Schema validation: Custom schema validation in same module

**Caching:**
- None detected

## Authentication & Identity

**Auth Provider:**
- GitHub Token - Primary authentication mechanism
  - Default: `github.token` from GitHub Actions context
  - Override: `github-token` input in `action.yml` (line 18-20)
  - Usage: Passed as `GITHUB_TOKEN` environment variable to runtime
  - Implementation: GitHub API access for issue creation and PR comments

**OpenAI Authentication:**
- API Key based
  - Variable: `OPENAI_API_KEY`
  - Bearer token in Authorization header (line 34 in `packages/runtimes/openai/src/index.ts`)

**Copilot Authentication:**
- SDK-managed via `@github/copilot-sdk`
  - Automatic authentication through GitHub session
  - No explicit token management required

## Monitoring & Observability

**Error Tracking:**
- None detected - Errors logged to console/stderr

**Logs:**
- Console logging approach:
  - `console.log()` for info messages in `packages/cli/src/index.ts`
  - Error messages thrown as Error objects with descriptive text
  - GitHub Actions logs captured automatically

**Report Generation:**
- Report written to `.groundkeeper/report.md` with:
  - Configuration dump (JSON)
  - Repository facts (JSON)
  - Stage results (JSON)
  - Execution timestamp

## CI/CD & Deployment

**Hosting:**
- GitHub Actions - Primary deployment and execution platform
  - Runs on: `ubuntu-latest`
  - Node.js: 20 (installed via `actions/setup-node@v4`)

**CI Pipeline:**
- GitHub Actions workflows in `.github/workflows/`:
  - `ci.yml` - Build and test on push/PR
  - `groundkeeper.yml` - Repository maintenance workflow (weekly schedule + manual trigger)
  - `agent.yml` - Agent execution workflow
  - `example-advanced.yml` - Example workflow

**Build Process:**
1. Checkout repository (`actions/checkout@v4`)
2. Setup Node.js 20 with npm cache (`actions/setup-node@v4`)
3. Install dependencies (`npm ci`)
4. Build TypeScript (`npm run build`)
5. Optional: Test CLI execution

**Deployment:**
- NPM package distribution:
  - Published to npm registry
  - Installed globally as `npm install -g groundkeeper`
  - Binary: `dist/cli.js` with Node.js shebang

- GitHub Action distribution:
  - Composite action in `action.yml`
  - Deployed via GitHub Actions marketplace
  - Can run from local action path or global npm install

## Environment Configuration

**Required env vars:**
- `GITHUB_TOKEN` - GitHub API authentication (from actions context or secrets)

**Optional env vars (for LLM runtimes):**
- `OPENAI_API_KEY` - OpenAI API key (required if using OpenAI runtime)
- `OPENAI_MODEL` - OpenAI model name, e.g., "gpt-4" (required if using OpenAI)
- `OPENAI_ENDPOINT` - Custom OpenAI endpoint (optional, defaults to https://api.openai.com/v1/chat/completions)
- `COPILOT_MODEL` - GitHub Copilot model selection (required if using Copilot runtime)

**Secrets location:**
- GitHub Actions secrets (via `${{ secrets.GITHUB_TOKEN }}` or custom secrets)
- Environment variables passed to action via inputs or runner environment

## Configuration Schema

**YAML Configuration File:**
- Location: `.github/agent.yml` (default, configurable via CLI `--config` flag)
- Validation: Comprehensive schema validation in `packages/core/src/config.ts`

**Configuration Structure:**
- `version` - Configuration format version (X.Y format)
- `mode` - Execution mode (currently only "report-only" supported)
- `scope.include[]` - Glob patterns of files to include
- `scope.exclude[]` - Glob patterns of files to exclude
- `budgets.maxFiles` - Maximum files to process
- `budgets.maxDiffLines` - Maximum diff lines per operation
- `budgets.maxTokens` - Maximum tokens for LLM requests
- `rules.allow[]` - Allowed actions
- `rules.deny[]` - Blocked actions
- `runtime.provider` - LLM provider: "openai" or "copilot"
- `publish.enabled` - Enable publishing results
- `publish.target` - Publish destination: "pr" or "issue"

## Webhooks & Callbacks

**Incoming:**
- GitHub Actions webhook triggers (automatic):
  - Push to main branch
  - Pull requests
  - Scheduled cron (0 0 * * 0 - weekly)
  - Workflow dispatch (manual trigger)
  - Path filters for config file changes

**Outgoing:**
- GitHub Issues API calls to create issues
  - Triggered when `publish.enabled=true` and `publish.target="issue"`
- GitHub PR comment creation
  - Triggered on pull_request events

**LLM API Calls:**
- OpenAI Chat Completions endpoint (POST)
  - Response: JSON with choices array containing generated message
  - Error handling: Throws on non-200 status or missing content

- GitHub Copilot session-based requests
  - Session creation: `client.createSession({ model })`
  - Prompt submission: `session.sendAndWait({ prompt })`
  - Session cleanup: `session.destroy()` + `client.stop()`

---

*Integration audit: 2026-01-23*
