# Testing Patterns

**Analysis Date:** 2026-02-09

## Test Framework

**Runner:**
- Jest 29.7.0 with ts-jest 29.1.1 from `package.json`
- Config: `jest.config.js`

**Assertion Library:**
- Jest `expect` (documented example in `CONTRIBUTING.md`)

**Run Commands:**
```bash
npm test              # Run all tests (`package.json`)
Not configured        # Watch mode script not present in `package.json`
Not configured        # Coverage script not present in `package.json`
```

## Test File Organization

**Location:**
- Jest roots set to `src` and testMatch targets `**/__tests__/**/*.ts` plus `**/?(*.)+(spec|test).ts` in `jest.config.js`; no matching test files detected under `packages/**/*.ts`

**Naming:**
- Use `*.test.ts` or `*.spec.ts` or `__tests__` directory per `jest.config.js`

**Structure:**
```
src/__tests__/**/*.ts
src/**/?(*.)+(spec|test).ts
```

## Test Structure

**Suite Organization:**
```typescript
describe('MyFeature', () => {
  it('should do something specific', () => {
    // Arrange
    const input = 'test';

    // Act
    const result = myFunction(input);

    // Assert
    expect(result).toBe('expected');
  });
});
```

**Patterns:**
- Setup pattern: Not detected beyond the documented example in `CONTRIBUTING.md`
- Teardown pattern: Not detected beyond the documented example in `CONTRIBUTING.md`
- Assertion pattern: Jest `expect` as shown in `CONTRIBUTING.md`

## Mocking

**Framework:** Jest (no mocks detected in `packages/**/*.ts` and only a basic example in `CONTRIBUTING.md`)

**Patterns:**
```typescript
// Not detected in repository source or tests (`packages/**/*.ts`).
```

**What to Mock:**
- Not specified in code; no guidance beyond general testing notes in `CONTRIBUTING.md`

**What NOT to Mock:**
- Not specified in code; no guidance beyond general testing notes in `CONTRIBUTING.md`

## Fixtures and Factories

**Test Data:**
```typescript
// Not detected in repository source or tests (`packages/**/*.ts`).
```

**Location:**
- Not detected in repository; no fixture directories referenced outside `CONTRIBUTING.md`

## Coverage

**Requirements:**
- None enforced; only collection targets configured in `jest.config.js`

**View Coverage:**
```bash
Not configured        # No coverage script in `package.json`
```

## Test Types

**Unit Tests:**
- Not detected in repository source; test patterns only defined in `jest.config.js`

**Integration Tests:**
- Not detected in repository source; no integration test files under `packages/**/*.ts`

**E2E Tests:**
- Not used; no E2E framework or config found in `package.json` or repo files

## Common Patterns

**Async Testing:**
```typescript
// Not detected in repository source or tests (`packages/**/*.ts`).
```

**Error Testing:**
```typescript
// Not detected in repository source or tests (`packages/**/*.ts`).
```

---

*Testing analysis: 2026-02-09*
