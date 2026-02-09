# External Integrations

**Analysis Date:** 2026-02-09

## APIs & External Services

**LLM Providers:**
- OpenAI API - chat completions for analysis/plan stages in `packages/runtimes/openai/src/index.ts`
  - SDK/Client: direct HTTP via `fetch` in `packages/runtimes/openai/src/index.ts`
  - Auth: `OPENAI_API_KEY` env var in `packages/cli/src/index.ts`
- GitHub Copilot - Copilot runtime for JSON generation in `packages/runtimes/copilot/src/index.ts`
  - SDK/Client: `@github/copilot-sdk` in `packages/runtimes/copilot/src/index.ts`
  - Auth: Copilot SDK session auth handled by SDK in `packages/runtimes/copilot/src/index.ts` (no explicit env var)

**GitHub Platform:**
- GitHub Issues API - publish report as issue in `action.yml`
  - SDK/Client: `actions/github-script@v7` in `action.yml`
  - Auth: `GITHUB_TOKEN` env var in `action.yml`

## Data Storage

**Databases:**
- Not detected (no DB clients in `package.json` and no DB usage in `packages/**/src/*.ts`)

**File Storage:**
- Local filesystem only - writes reports/logs to `.groundkeeper/` in `packages/cli/src/index.ts`, `packages/core/src/runner.ts`

**Caching:**
- None (no cache clients in `package.json` and no cache usage in `packages/**/src/*.ts`)

## Authentication & Identity

**Auth Provider:**
- GitHub Actions token - used to call GitHub APIs via `actions/github-script` in `action.yml`
- OpenAI API key - used for runtime provider in `packages/cli/src/index.ts`

## Monitoring & Observability

**Error Tracking:**
- None (no tracking SDKs in `package.json` and no error tracking usage in `packages/**/src/*.ts`)

**Logs:**
- Console logs in CLI runtime in `packages/cli/src/index.ts`
- JSON stage logs written to `.groundkeeper/logs/` in `packages/core/src/runner.ts`

## CI/CD & Deployment

**Hosting:**
- GitHub Actions composite action in `action.yml`

**CI Pipeline:**
- GitHub Actions steps defined in `action.yml`

## Environment Configuration

**Required env vars:**
- `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_ENDPOINT` (optional) for OpenAI runtime in `packages/cli/src/index.ts`
- `COPILOT_MODEL` for Copilot runtime in `packages/cli/src/index.ts`
- `GITHUB_TOKEN` for GitHub API calls in `action.yml`

**Secrets location:**
- GitHub Actions secrets/input values resolved in `action.yml`

## Webhooks & Callbacks

**Incoming:**
- None (no webhook handlers in `packages/**/src/*.ts`)

**Outgoing:**
- OpenAI chat completions endpoint `https://api.openai.com/v1/chat/completions` in `packages/runtimes/openai/src/index.ts`
- Copilot service calls via `@github/copilot-sdk` in `packages/runtimes/copilot/src/index.ts`

---

*Integration audit: 2026-02-09*
