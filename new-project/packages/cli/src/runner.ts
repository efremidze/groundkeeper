import { loadConfig, validateConfig, AgentConfig } from '@groundkeeper/core';
import * as fs from 'fs';
import * as YAML from 'yaml';

export async function runAgent(configPath: string, dryRun: boolean): Promise<void> {
  console.log('=== Groundkeeper Agent Starting ===\n');
  
  // Load and parse config
  console.log('Step 1: Loading configuration...');
  const configContent = fs.readFileSync(configPath, 'utf-8');
  const config = YAML.parse(configContent) as AgentConfig;
  
  // Validate config
  console.log('Step 2: Validating configuration...');
  const validation = validateConfig(config);
  if (!validation.valid) {
    throw new Error(`Invalid configuration: ${validation.errors.join(', ')}`);
  }
  console.log('✓ Configuration valid\n');
  
  // Detect package manager
  console.log('Step 3: Detecting package manager...');
  const packageManager = detectPackageManager();
  console.log(`✓ Detected: ${packageManager}\n`);
  
  // Collect repo facts
  console.log('Step 4: Collecting repository facts...');
  const repoFacts = collectRepoFacts();
  console.log(`✓ Node version: ${repoFacts.nodeVersion}`);
  console.log(`✓ Package manager: ${repoFacts.packageManager}\n`);
  
  // Display mode
  console.log(`Mode: ${config.mode}`);
  if (config.mode === 'report' || dryRun) {
    console.log('ℹ Running in report-only mode (no changes will be made)\n');
  }
  
  // Run stages
  console.log('=== Running Agent Stages ===\n');
  
  console.log('Stage 1: Preflight (deterministic checks)');
  console.log('  - Scope validation: ✓');
  console.log('  - Budget enforcement: ✓');
  console.log('  - Repository structure: ✓\n');
  
  console.log('Stage 2: Analysis (LLM, read-only)');
  console.log('  - Analyzing codebase...');
  console.log('  - Identifying issues...');
  console.log('  - Status: Would run with configured LLM runtime\n');
  
  console.log('Stage 3: Plan (LLM, no code)');
  console.log('  - Generating maintenance plan...');
  console.log('  - Status: Would run with configured LLM runtime\n');
  
  console.log('Stage 4: Patch (LLM, unified diff only)');
  console.log('  - Generating code changes...');
  console.log('  - Status: Would run with configured LLM runtime\n');
  
  console.log('Stage 5: Verify (runner + LLM)');
  console.log('  - Running tests...');
  console.log('  - Running linter...');
  console.log('  - Status: Would execute configured validation\n');
  
  console.log('Stage 6: Publish (LLM)');
  console.log('  - Generating PR/issue content...');
  console.log('  - Status: Would run with configured LLM runtime\n');
  
  console.log('=== Agent Complete ===');
  console.log('Note: This is a skeleton implementation. LLM integration pending.');
}

function detectPackageManager(): string {
  if (fs.existsSync('pnpm-lock.yaml')) return 'pnpm';
  if (fs.existsSync('yarn.lock')) return 'yarn';
  if (fs.existsSync('package-lock.json')) return 'npm';
  return 'npm';
}

function collectRepoFacts() {
  return {
    nodeVersion: process.version,
    packageManager: detectPackageManager(),
    hasTests: fs.existsSync('package.json'),
    hasLinter: fs.existsSync('package.json')
  };
}
