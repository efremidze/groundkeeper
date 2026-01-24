You are implementing an open-source Node.js project called `groundkeeper`.

The project goal:
- Provide a deterministic, YAML-driven repository maintenance agent
- Run primarily via GitHub Actions
- Follow a multi-stage agent workflow (analysis → plan → patch → verify → publish)
- Be engine-agnostic by default
- Optionally support GitHub Copilot SDK as a pluggable runtime

You MUST prioritize safety, determinism, and reviewability over automation.

---

ARCHITECTURE REQUIREMENTS

1. Core concepts
- The YAML config (`.github/agent.yml`) is the source of truth
- The agent is a runner, not a SaaS
- No arbitrary network access. The agent may only communicate with explicitly configured LLM runtimes via the runner.
- No direct GitHub API calls from the LLM
- LLM outputs MUST be structured JSON validated by schemas

2. Execution model
- CLI-first (`groundkeeper run`)
- GitHub Action wraps the CLI
- Runner orchestrates stages deterministically
- Each stage has its own prompt template and JSON schema

3. Stages (fixed order)
- Preflight (deterministic, no LLM)
- Analysis (LLM, read-only)
- Plan (LLM, no code)
- Patch (LLM, unified diff only)
- Verify (runner executes tests/lint; LLM interprets results)
- Publish (LLM generates PR/issue content only)

4. Safety defaults
- Default mode: report-only
- PR creation requires explicit config
- Autofix is NOT supported in v1
- Hard budgets on files, diff size, tokens
- Out-of-scope changes abort execution

---

REPO STRUCTURE (CREATE THIS)

groundkeeper/
├─ packages/
│  ├─ cli/                # Node CLI
│  ├─ core/               # orchestration + validation
│  ├─ runtimes/
│  │  ├─ openai/          # default LLM runtime
│  │  └─ copilot/         # optional Copilot SDK runtime
│  └─ schemas/            # JSON schemas per stage
├─ prompts/
│  ├─ system.md
│  ├─ analysis.md
│  ├─ plan.md
│  ├─ patch.md
│  ├─ verify.md
│  └─ publish.md
├─ examples/
│  └─ node/
│     └─ agent.yml
├─ .github/
│  └─ workflows/
│     └─ agent.yml
├─ README.md
└─ package.json

---

IMPLEMENTATION TASKS (DO IN ORDER)

1. Define the `agent.yml` schema
- versioned
- explicit scope, budgets, rules, mode
- validated at runtime
- reject unknown fields

2. Implement the CLI
- `groundkeeper run --config <path>`
- detect npm / pnpm / yarn
- collect repo facts (Node version, scripts, tooling)
- enforce scope + budgets BEFORE LLM calls

3. Implement the stage runner
- each stage is isolated
- input/output logged
- JSON schema validation required at every boundary
- failures halt downstream stages

4. Implement prompt composition
- system prompt is always injected
- stage prompt + schema + scoped context
- never concatenate free-form text

5. Implement OpenAI runtime
- minimal adapter
- no agent autonomy
- strict response parsing

6. Implement Copilot SDK runtime (optional backend)
- feature-flagged
- same input/output contracts as OpenAI runtime
- no Copilot-specific logic in core

7. Implement GitHub Action
- installs CLI
- runs `groundkeeper run`
- publishes PR or issue via CLI (not LLM)

---

NON-GOALS (DO NOT IMPLEMENT)

- SaaS backend
- UI/dashboard
- cross-repo memory
- dependency auto-upgrades
- auto-merge
- background services

---

DELIVERABLES

- Working CLI
- Validated schemas
- Prompt templates committed as files
- Example Node repo config
- GitHub Action workflow
- Clear README explaining philosophy, safety, and usage

---

QUALITY BAR

- Code should look like a serious OSS project
- Prefer boring, explicit implementations
- No magic behavior
- Assume skeptical senior engineers will read this

Begin by scaffolding the repo and implementing the YAML schema + CLI skeleton.
