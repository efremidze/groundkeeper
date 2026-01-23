#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import {
  checkBudgets,
  checkScope,
  collectRepoFacts,
  loadAgentConfig,
} from '../../core/src/index';

const collectRepoFileList = (workingDirectory: string): string[] => {
  const entries = fs.readdirSync(workingDirectory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '.groundkeeper') {
      continue;
    }

    const entryPath = path.join(workingDirectory, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectRepoFileList(entryPath));
    } else {
      files.push(entryPath);
    }
  }

  return files;
};

const program = new Command();

program
  .name('groundkeeper')
  .description('Deterministic repository maintenance agent')
  .version('0.1.0');

program
  .command('run')
  .description('Run the groundkeeper workflow')
  .option('-c, --config <path>', 'Path to agent.yml', '.github/agent.yml')
  .option('-d, --directory <path>', 'Working directory', process.cwd())
  .action((options: { config: string; directory: string }) => {
    const workingDirectory = path.resolve(options.directory);
    const configPath = path.resolve(workingDirectory, options.config);
    const config = loadAgentConfig(configPath);

    const repoFacts = collectRepoFacts(workingDirectory);
    const repoFiles = collectRepoFileList(workingDirectory);
    const scopeCheck = checkScope(config, workingDirectory, repoFiles);
    if (!scopeCheck.ok) {
      throw new Error(`Scope enforcement failed:\n${scopeCheck.errors.join('\n')}`);
    }

    const budgetCheck = checkBudgets(config, {
      files: repoFiles.length,
      diffLines: 0,
      tokens: 0,
    });
    if (!budgetCheck.ok) {
      throw new Error(`Budget enforcement failed:\n${budgetCheck.errors.join('\n')}`);
    }

    console.log('✅ Loaded configuration');
    console.log(JSON.stringify(config, null, 2));
    console.log('✅ Repository facts');
    console.log(JSON.stringify(repoFacts, null, 2));
  });

program.parse();
