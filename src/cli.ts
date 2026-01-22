#!/usr/bin/env node

import { Command } from 'commander';
import * as path from 'path';
import * as fs from 'fs';
import { Groundkeeper } from './groundkeeper';

const program = new Command();

program
  .name('groundkeeper')
  .description('GitHub Actions repository maintenance tool')
  .version('1.0.0');

program
  .command('run')
  .description('Run Groundkeeper with all phases')
  .option('-c, --config <path>', 'Path to configuration file', 'groundkeeper.yml')
  .option('-d, --directory <path>', 'Working directory', process.cwd())
  .action(async (options) => {
    try {
      const groundkeeper = new Groundkeeper(options.directory, options.config);
      await groundkeeper.run();
      process.exit(0);
    } catch (error) {
      console.error('Error:', error);
      process.exit(1);
    }
  });

program
  .command('scan')
  .description('Run only the scan phase')
  .option('-c, --config <path>', 'Path to configuration file', 'groundkeeper.yml')
  .option('-d, --directory <path>', 'Working directory', process.cwd())
  .action(async (options) => {
    try {
      const groundkeeper = new Groundkeeper(options.directory, options.config);
      await groundkeeper.runPhases(['scan']);
      process.exit(0);
    } catch (error) {
      console.error('Error:', error);
      process.exit(1);
    }
  });

program
  .command('analyze')
  .description('Run scan and analyze phases')
  .option('-c, --config <path>', 'Path to configuration file', 'groundkeeper.yml')
  .option('-d, --directory <path>', 'Working directory', process.cwd())
  .action(async (options) => {
    try {
      const groundkeeper = new Groundkeeper(options.directory, options.config);
      await groundkeeper.runPhases(['scan', 'analyze']);
      process.exit(0);
    } catch (error) {
      console.error('Error:', error);
      process.exit(1);
    }
  });

program
  .command('init')
  .description('Initialize a new groundkeeper.yml configuration file')
  .option('-d, --directory <path>', 'Directory to create config in', process.cwd())
  .action((options) => {
    const configPath = path.join(options.directory, 'groundkeeper.yml');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(options.directory)) {
      fs.mkdirSync(options.directory, { recursive: true });
    }
    
    if (fs.existsSync(configPath)) {
      console.error('Error: groundkeeper.yml already exists');
      process.exit(1);
    }

    const defaultConfig = `version: '1.0'

# Repository settings
repository:
  defaultBranch: main

# Maintenance tasks
tasks:
  - id: check-docs
    type: check-documentation
    description: Check for missing documentation
    enabled: true

  - id: check-github
    type: check-github-setup
    description: Check GitHub Actions setup
    enabled: true

# Actions to perform
actions:
  createPullRequests: false
  createIssues: false
  generateReports: true

# Output settings
output:
  directory: .groundkeeper
  format: markdown
`;

    fs.writeFileSync(configPath, defaultConfig, 'utf8');
    console.log(`✅ Created ${configPath}`);
    console.log('\nEdit this file to configure Groundkeeper for your repository.');
    process.exit(0);
  });

program.parse();
