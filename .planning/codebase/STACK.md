# Technology Stack

**Analysis Date:** 2026-02-09

## Languages

**Primary:**
- TypeScript 5.3.3 - CLI/runtime/source code in `packages/cli/src/index.ts`, `packages/core/src/index.ts`, `packages/runtimes/openai/src/index.ts`, `packages/runtimes/copilot/src/index.ts` (version in `package.json`)

**Secondary:**
- JavaScript - tooling config in `jest.config.js`
- YAML - GitHub Action and config files in `action.yml`, `groundkeeper.yml`

## Runtime

**Environment:**
- Node.js 20 - GitHub Action runtime in `action.yml`

**Package Manager:**
- npm - scripts and dependencies in `package.json`
- Lockfile: present (`package-lock.json`)

## Frameworks

**Core:**
- Commander 11.1.0 - CLI command parsing in `packages/cli/src/index.ts` (dependency in `package.json`)

**Testing:**
- Jest 29.7.0 + ts-jest 29.1.1 - test runner and TS preset in `jest.config.js` (dependencies in `package.json`)

**Build/Dev:**
- TypeScript compiler (tsc) 5.3.3 - build pipeline in `package.json` (config in `tsconfig.json`)
- ESLint 8.56.0 + @typescript-eslint/* 6.17.0 - linting entry point in `package.json`

## Key Dependencies

**Critical:**
- @github/copilot-sdk 0.1.16 - Copilot runtime client in `packages/runtimes/copilot/src/index.ts` (dependency in `package.json`)
- commander 11.1.0 - CLI interface in `packages/cli/src/index.ts` (dependency in `package.json`)
- js-yaml 4.1.0 - config parsing in `packages/core/src/config.ts` (dependency in `package.json`)

**Infrastructure:**
- @types/node 20.10.6 - Node type definitions for TS in `package.json`
- typescript 5.3.3 - compilation target in `tsconfig.json` (dependency in `package.json`)

## Configuration

**Environment:**
- LLM runtime env vars: `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_ENDPOINT`, `COPILOT_MODEL` in `packages/cli/src/index.ts`
- GitHub Action inputs mapped to env: `GITHUB_TOKEN` in `action.yml`

**Build:**
- TypeScript config in `tsconfig.json`
- Jest config in `jest.config.js`

## Platform Requirements

**Development:**
- Node.js 20 for local build/run parity with Action in `action.yml`
- npm for install/build scripts in `package.json`

**Production:**
- GitHub Actions composite action using Node.js 20 in `action.yml`

---

*Stack analysis: 2026-02-09*
