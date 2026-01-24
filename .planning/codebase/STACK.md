# Technology Stack

**Analysis Date:** 2026-01-23

## Languages

**Primary:**
- TypeScript 5.3.3 - Core application and CLI implementation

**Secondary:**
- Node.js - Runtime environment and scripting

## Runtime

**Environment:**
- Node.js 20 (specified in CI and GitHub Actions)
- CommonJS module format (compiled from TypeScript)

**Package Manager:**
- npm - Root package manager
- Lockfile: Not detected (project structure suggests monorepo without committed lockfile)

## Frameworks

**Core:**
- Commander 11.1.0 - CLI argument parsing and command definition

**Build/Dev:**
- TypeScript 5.3.3 - Language and compilation
- ts-jest 29.1.1 - Jest testing with TypeScript support
- ESLint 8.56.0 with @typescript-eslint plugins 6.17.0 - Code linting

**Testing:**
- Jest 29.7.0 - Test runner and assertion library

## Key Dependencies

**Critical:**
- @github/copilot-sdk 0.1.16 - GitHub Copilot LLM runtime integration (used in `packages/runtimes/copilot/src/index.ts`)
- commander 11.1.0 - CLI framework for groundkeeper command-line tool
- js-yaml 4.1.0 - YAML configuration file parsing (used in `packages/core/src/config.ts`)

**Utilities:**
- @types/node 20.10.6 - TypeScript definitions for Node.js APIs
- @types/js-yaml 4.0.9 - TypeScript definitions for js-yaml

**Development:**
- @typescript-eslint/eslint-plugin 6.17.0 - TypeScript-specific ESLint rules
- @typescript-eslint/parser 6.17.0 - TypeScript parser for ESLint
- @types/jest 29.5.11 - Jest TypeScript definitions

## Configuration

**Environment:**
TypeScript compilation target ES2020 with CommonJS modules. Configuration through YAML files loaded via `loadAgentConfig()` in `packages/core/src/config.ts`.

**Build:**
- `tsconfig.json` - Root TypeScript configuration
  - Target: ES2020
  - Module: commonjs
  - OutDir: ./dist
  - RootDir: ./src
  - Strict mode enabled
  - Source maps and declaration maps enabled

**Scripts:**
- `npm run build` - Compile TypeScript via `tsc`
- `npm start` - Run CLI from compiled dist
- `npm test` - Run Jest test suite
- `npm run lint` - Run ESLint on src/**/*.ts

## Platform Requirements

**Development:**
- Node.js 20+
- npm with CommonJS support
- TypeScript compiler
- ESLint and ts-jest for local development

**Production:**
- Node.js 20+ runtime
- GitHub Actions execution environment (Ubuntu latest)
- CLI deployment as:
  - NPM global package (`npm install -g groundkeeper`)
  - GitHub Action composite step (runs in Ubuntu with Node.js 20)
  - Local binary from `dist/cli.js`

## Entry Points

**CLI:**
- `packages/cli/src/index.ts` - Main CLI entry point
- Compiled to: `dist/cli.js` (with shebang `#!/usr/bin/env node`)
- Executable name: `groundkeeper` (configured in package.json bin field)

**Core Library:**
- `packages/core/src/index.ts` - Barrel export of core utilities
- Used internally by CLI and runtimes

**LLM Runtimes:**
- `packages/runtimes/openai/src/index.ts` - OpenAI API integration
- `packages/runtimes/copilot/src/index.ts` - GitHub Copilot integration

---

*Stack analysis: 2026-01-23*
