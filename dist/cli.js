#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const groundkeeper_1 = require("./groundkeeper");
const program = new commander_1.Command();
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
        const groundkeeper = new groundkeeper_1.Groundkeeper(options.directory, options.config);
        await groundkeeper.run();
        process.exit(0);
    }
    catch (error) {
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
        const groundkeeper = new groundkeeper_1.Groundkeeper(options.directory, options.config);
        await groundkeeper.runPhases(['scan']);
        process.exit(0);
    }
    catch (error) {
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
        const groundkeeper = new groundkeeper_1.Groundkeeper(options.directory, options.config);
        await groundkeeper.runPhases(['scan', 'analyze']);
        process.exit(0);
    }
    catch (error) {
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
//# sourceMappingURL=cli.js.map