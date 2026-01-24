# Phase 03: Update Documentation - Research

**Researched:** 2026-01-23
**Domain:** Documentation alignment for Groundkeeper architecture
**Confidence:** HIGH

## Summary

This phase is about aligning repository documentation with the current implementation. I reviewed the active README, docs/CONCEPT.md, docs/ARCHITECTURE.md, and the current TypeScript sources that define stages, config schema, and package layout. The codebase now implements a six-stage pipeline (preflight, analysis, plan, patch, verify, publish) with schema-validated inputs/outputs and a packages/ monorepo layout.

The current docs drift in two main places: docs/ARCHITECTURE.md still describes the legacy five-phase model (scan/analyze/plan/propose/act) and references groundkeeper.yml; docs/CONCEPT.md omits the preflight stage and includes an outdated repo structure example. README is mostly correct for stages but does not document the packages/ structure as required.

**Primary recommendation:** Update README, docs/CONCEPT.md, and docs/ARCHITECTURE.md to reflect the six-stage pipeline, packages/ layout, and .github/agent.yml config, using the code and schemas as the source of truth.

## Standard Stack

The established tools for documentation in this repo:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Markdown (GitHub Flavored) | N/A | README and docs/ pages | GitHub renders repo docs directly |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| YAML examples | N/A | Config snippets in README/docs | For illustrating .github/agent.yml usage |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Markdown docs in repo | Doc site generator (e.g., Docusaurus) | Adds build/deploy overhead and is out of scope for this phase |

**Installation:**
```bash
# No additional packages; edit Markdown in-repo.
```

## Architecture Patterns

### Recommended Project Structure
```
packages/
├── cli/          # CLI entry and stage wiring
├── core/         # config validation, stage runner, prompts
├── runtimes/     # openai/ and copilot/ runtime adapters
└── schemas/      # agent + stage JSON schemas
prompts/          # system + stage prompt templates
docs/             # conceptual and architecture docs
```

### Pattern 1: Document stages from the stage registry
**What:** Use the stage list defined in the CLI stage builder as the canonical pipeline definition.
**When to use:** When updating stage descriptions, order, or naming in README/docs.
**Example:**
```typescript
// Source: packages/cli/src/index.ts
return [
  { name: 'preflight', ... },
  { name: 'analysis', ... },
  { name: 'plan', ... },
  { name: 'patch', ... },
  { name: 'verify', ... },
  { name: 'publish', ... },
];
```

### Pattern 2: Document config fields from schema + validator
**What:** Align config documentation with agent.schema.json and AgentConfig validation logic.
**When to use:** When updating README config examples or CONCEPT.md references.
**Example:**
```typescript
// Source: packages/core/src/config.ts
export interface AgentConfig {
  version: string;
  mode: 'report-only';
  scope: { include: string[]; exclude?: string[] };
  budgets: { maxFiles: number; maxDiffLines: number; maxTokens: number };
  rules: { allow?: string[]; deny?: string[] };
  runtime?: { provider?: 'openai' | 'copilot' };
  publish?: { enabled: boolean; target?: 'pr' | 'issue' };
}
```

### Anti-Patterns to Avoid
- **Legacy phase naming:** Avoid scan/analyze/plan/propose/act and update to preflight/analysis/plan/patch/verify/publish.
- **Legacy config naming:** Avoid groundkeeper.yml; the CLI expects .github/agent.yml by default.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Stage descriptions | Invent new pipeline names | Use stage list in packages/cli/src/index.ts | Keeps docs aligned with execution order |
| Config fields | Manual field guessing | Use packages/schemas/agent.schema.json and packages/core/src/config.ts | Prevents doc drift from validation rules |
| Packages layout | Ad-hoc directory listing | Use actual packages/ and prompts/ layout | Avoids missing runtimes or schemas |

**Key insight:** Documentation should reflect the current code and schema boundaries, not historical design notes.

## Common Pitfalls

### Pitfall 1: Leaving legacy phase terminology
**What goes wrong:** docs/ARCHITECTURE.md still references scan/propose/act and five phases.
**Why it happens:** The phase model changed, but documentation was not revised.
**How to avoid:** Replace phase narratives with the six-stage pipeline and update diagrams.
**Warning signs:** Any mention of scan/propose/act or a five-phase diagram.

### Pitfall 2: Documenting groundkeeper.yml instead of agent.yml
**What goes wrong:** Users copy a config name not supported by the CLI default.
**Why it happens:** Legacy docs and Quickstart examples still mention groundkeeper.yml.
**How to avoid:** Ensure README and docs use .github/agent.yml and link to agent.schema.json.
**Warning signs:** groundkeeper.yml appears in docs/ or README snippets.

### Pitfall 3: Missing packages/ structure in README
**What goes wrong:** README does not explain where CLI/core/runtime/schema code lives.
**Why it happens:** README focused on usage, not monorepo layout.
**How to avoid:** Add a packages/ layout section and align it with actual folders.
**Warning signs:** New contributors ask where core/runtime code resides.

## Code Examples

Verified patterns from repository sources:

### Stage name registry
```typescript
// Source: packages/core/src/stage.ts
export type StageName =
  | 'preflight'
  | 'analysis'
  | 'plan'
  | 'patch'
  | 'verify'
  | 'publish';
```

### Agent schema requirements
```json
// Source: packages/schemas/agent.schema.json
"required": ["version", "mode", "scope", "budgets", "rules"]
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| scan/analyze/plan/propose/act phases | preflight/analysis/plan/patch/verify/publish stages | Repo refactor (legacy phases removed) | Docs must describe new pipeline and stage contracts |
| groundkeeper.yml config | .github/agent.yml config | Repo refactor (agent schema added) | README/docs must align with CLI defaults |

**Deprecated/outdated:**
- Legacy phase model (scan/propose/act): replaced by six-stage pipeline in packages/cli/src/index.ts.
- groundkeeper.yml config naming: replaced by .github/agent.yml and agent.schema.json.

## Open Questions

1. **Should QUICKSTART.md be updated in this phase?**
   - What we know: QUICKSTART.md references groundkeeper.yml and legacy init command.
   - What's unclear: Requirements only mention README and docs/, not QUICKSTART.md.
   - Recommendation: Decide whether to update QUICKSTART.md now or defer with a follow-up task.

## Sources

### Primary (HIGH confidence)
- packages/cli/src/index.ts - Stage registry and execution order
- packages/core/src/stage.ts - Stage name definitions
- packages/core/src/config.ts - AgentConfig fields and validation
- packages/schemas/agent.schema.json - Configuration schema requirements
- README.md - Current pipeline description
- docs/CONCEPT.md - Conceptual architecture notes
- docs/ARCHITECTURE.md - Legacy phase system description

### Secondary (MEDIUM confidence)
- Local codebase scan of packages/ and docs/ structure

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM - Based on current repo doc format, no external validation.
- Architecture: HIGH - Derived directly from current code and schemas.
- Pitfalls: MEDIUM - Based on observed doc drift in repo.

**Research date:** 2026-01-23
**Valid until:** 2026-02-22
