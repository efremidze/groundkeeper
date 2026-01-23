#!/usr/bin/env node

import { Command } from 'commander';
import * as path from 'path';
import { loadAgentConfig } from '../../core/src/config';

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
    const configPath = path.resolve(options.directory, options.config);
    const config = loadAgentConfig(configPath);

    console.log('✅ Loaded configuration');
    console.log(JSON.stringify(config, null, 2));
  });

program.parse();
