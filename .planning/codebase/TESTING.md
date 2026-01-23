# Testing Patterns

**Analysis Date:** 2026-01-23

## Test Framework

**Runner:**
- Jest 29.7.0
- TypeScript support via ts-jest 29.1.1
- Config: `jest.config.js`

**Assertion Library:**
- Jest's built-in matchers (expect API)

**Run Commands:**
```bash
npm test              # Run all tests
npm test -- --watch  # Watch mode
npm test -- --coverage  # Coverage report
```

## Test File Organization

**Location:**
- Tests are co-located in `src/__tests__/` directory (separate from implementation)
- Test files match implementation scope:
  - `src/__tests__/groundkeeper.test.ts` for `src/groundkeeper.ts`
  - `src/__tests__/config.test.ts` for `src/config.ts`
  - `src/__tests__/cli.test.ts` for `src/cli.ts`

**Naming:**
- Pattern: `[module-name].test.ts`
- All tests use `.test.ts` suffix (not `.spec.ts`)

**Structure:**
```
src/
├── __tests__/
│   ├── groundkeeper.test.ts   (97 lines)
│   ├── config.test.ts         (133 lines)
│   └── cli.test.ts            (68 lines)
├── groundkeeper.ts
├── config.ts
├── cli.ts
└── ...
```

Jest config targets tests:
```javascript
testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts']
```

## Test Structure

**Suite Organization:**
Tests use Jest's `describe()` blocks organized by class/module and sub-organized by method:

```typescript
describe('Groundkeeper', () => {
  describe('run', () => {
    it('should execute all phases successfully', async () => {
      // Test implementation
    });
  });

  describe('runPhases', () => {
    it('should execute only specified phases', async () => {
      // Test implementation
    });
  });
});
```

**Patterns:**

Setup (beforeEach):
```typescript
beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'groundkeeper-test-'));

  // Create test artifacts
  const configContent = `version: '1.0'...`;
  fs.writeFileSync(path.join(tempDir, 'groundkeeper.yml'), configContent);
  fs.writeFileSync(path.join(tempDir, 'README.md'), '# Test Project');
});
```

Teardown (afterEach):
```typescript
afterEach(() => {
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true });
  }
});
```

Assertion Pattern:
```typescript
expect(results).toHaveLength(5);
expect(results[0].phase).toBe('scan');
expect(results[0].success).toBe(true);
expect(() => ConfigLoader.validateConfig(config)).toThrow('Configuration must have a version');
expect(fs.existsSync(reportPath)).toBe(true);
```

## Mocking

**Framework:** Jest's built-in mocking (no external mocking library)

**Patterns:**

File system operations are not mocked; temporary directories created with `fs.mkdtempSync()`:
```typescript
// From config.test.ts
tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'groundkeeper-test-'));
const configPath = path.join(tempDir, 'groundkeeper.yml');
fs.writeFileSync(configPath, configContent);
```

Command execution not mocked in CLI tests; uses `execSync` for integration testing:
```typescript
// From cli.test.ts
const output = execSync(`node ${cliPath} init -d ${tempDir}`, {
  encoding: 'utf8',
});
```

**What to Mock:**
- External HTTP calls (none currently in codebase; would use `jest.mock()`)
- Timer-based operations (none currently used)
- GitHub API interactions (when implemented)

**What NOT to Mock:**
- File system operations (use real temp directories instead for clarity)
- Phase execution logic (test the actual phases)
- Configuration loading (test with real YAML files)

## Fixtures and Factories

**Test Data:**

Config fixtures created inline in tests:
```typescript
// From config.test.ts, lines 22-30
const configContent = `
version: '1.0'
repository:
  defaultBranch: main
tasks:
  - id: test
    type: test-type
    enabled: true
`;
fs.writeFileSync(configPath, configContent);
```

Standard fixtures:
- Default YAML config for Groundkeeper tests
- README.md file
- LICENSE file
- Minimal package.json if needed

**Location:**
- Test fixtures created dynamically within test files
- No separate fixtures directory; fixtures are YAML strings or created files in temp directories
- All fixtures properly cleaned up in afterEach

## Coverage

**Requirements:** No coverage threshold enforced

**View Coverage:**
```bash
npm test -- --coverage
```

Jest configuration collects coverage from:
```javascript
collectCoverageFrom: [
  'src/**/*.ts',
  '!src/**/*.d.ts',
  '!src/**/*.test.ts',
  '!src/**/*.spec.ts',
]
```

## Test Types

**Unit Tests:**
- Scope: Individual modules (ConfigLoader, Phase classes)
- Approach: Test methods in isolation with mocked/temporary state
- Examples:
  - `config.test.ts`: Tests `loadConfig()`, `validateConfig()`, `findConfigFile()` methods
  - `groundkeeper.test.ts`: Tests context initialization, phase execution, and result collection
- Pattern: Arrange-Act-Assert with setup in beforeEach and cleanup in afterEach

**Integration Tests:**
- Scope: End-to-end phase execution and file system interactions
- Approach: Create temporary repositories with test files, run full execution, verify outputs
- Examples:
  - `groundkeeper.test.ts`: Tests full `run()` execution across all phases
  - CLI tests: Execute compiled CLI commands with real arguments
- Pattern: Real file creation, actual phase execution, verification of generated reports

**E2E Tests:**
- Framework: Not formally used; CLI tests serve as E2E through `execSync` command execution
- Coverage: `cli.test.ts` tests actual CLI behavior with shell commands

## Common Patterns

**Async Testing:**
```typescript
// From groundkeeper.test.ts
it('should execute all phases successfully', async () => {
  const groundkeeper = new Groundkeeper(tempDir);
  const results = await groundkeeper.run();

  expect(results).toHaveLength(5);
});
```

**Error Testing:**
```typescript
// From config.test.ts
it('should throw error if version format is invalid', () => {
  const config = {
    version: 'invalid',
  };

  expect(() => ConfigLoader.validateConfig(config))
    .toThrow('Version must be in format X.Y');
});
```

**File System Testing:**
```typescript
// From cli.test.ts
it('should create groundkeeper.yml in non-existent directory', () => {
  const targetDir = path.join(tempDir, 'new-dir');

  execSync(`node ${cliPath} init -d ${targetDir}`, {
    encoding: 'utf8',
  });

  expect(fs.existsSync(path.join(targetDir, 'groundkeeper.yml')))
    .toBe(true);

  const content = fs.readFileSync(
    path.join(targetDir, 'groundkeeper.yml'),
    'utf8'
  );
  expect(content).toContain("version: '1.0'");
});
```

**Temp Directory Cleanup Pattern:**
Uses Node.js built-in `fs.mkdtempSync()` and `fs.rmSync()`:
```typescript
beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'groundkeeper-test-'));
});

afterEach(() => {
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true });
  }
});
```

## Test Coverage Summary

**Tests written:**
- 3 test files covering core functionality
- Total test lines: 298
- Focus areas: Configuration loading, Groundkeeper orchestration, CLI commands

**Coverage gaps:**
- Phase implementations (ScanPhase, AnalyzePhase, PlanPhase, ProposePhase, ActPhase) have no dedicated tests
- Phase-specific logic (file scanning, analysis rules, report generation) untested
- Error recovery paths not extensively tested
- Edge cases in regex patterns (Git URL parsing) not covered

---

*Testing analysis: 2026-01-23*
