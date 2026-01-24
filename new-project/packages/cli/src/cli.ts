#!/usr/bin/env node

import { Command } from 'commander';
import { runAgent } from './runner';
import * as fs from 'fs';
import * as path from 'path';

const program = new Command();

program
  .name('groundkeeper')
  .description('A deterministic, YAML-driven repository maintenance agent')
  .version('0.1.0');

program
  .command('run')
  .description('Run the maintenance agent')
  .option('-c, --config <path>', 'Path to agent.yml config file', '.github/agent.yml')
  .option('--dry-run', 'Run in dry-run mode (no changes)', false)
  .action(async (options) => {
    try {
      const configPath = path.resolve(process.cwd(), options.config);
      
      if (!fs.existsSync(configPath)) {
        console.error(`Error: Config file not found at ${configPath}`);
        process.exit(1);
      }

      console.log(`Running groundkeeper with config: ${configPath}`);
      console.log(`Dry-run mode: ${options.dryRun ? 'enabled' : 'disabled'}`);
      
      await runAgent(configPath, options.dryRun);
      
      console.log('Groundkeeper completed successfully');
    } catch (error) {
      console.error('Error running groundkeeper:', error);
      process.exit(1);
    }
  });

program.parse();
