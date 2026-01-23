#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import {
  checkBudgets,
  checkScope,
  collectRepoFacts,
  loadAgentConfig,
  runStages,
  StageDefinition,
  StageResult,
  RepoFacts,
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

const ensureOutputDirectory = (workingDirectory: string): string => {
  const outputDir = path.join(workingDirectory, '.groundkeeper');
  fs.mkdirSync(outputDir, { recursive: true });
  return outputDir;
};

const writeReport = (
  outputDir: string,
  configPath: string,
  config: Record<string, unknown>,
  repoFacts: Record<string, unknown>,
  stageResults: Array<StageResult<unknown>>,
): string => {
  const reportLines = [
    '# Groundkeeper Report',
    '',
    `Generated: ${new Date().toISOString()}`,
    `Config: ${configPath}`,
    '',
    '## Configuration',
    '```json',
    JSON.stringify(config, null, 2),
    '```',
    '',
    '## Repository Facts',
    '```json',
    JSON.stringify(repoFacts, null, 2),
    '```',
    '',
    '## Stage Results',
    '```json',
    JSON.stringify(stageResults, null, 2),
    '```',
    '',
  ];

  const reportPath = path.join(outputDir, 'report.md');
  fs.writeFileSync(reportPath, reportLines.join('\n'));
  return reportPath;
};

const writePublishPayload = (
  outputDir: string,
  publishTarget: string,
  title: string,
  body: string,
): void => {
  const payload = {
    enabled: true,
    target: publishTarget,
    title,
    body,
  };
  const publishPath = path.join(outputDir, 'publish.json');
  fs.writeFileSync(publishPath, JSON.stringify(payload, null, 2));
};

const program = new Command();

const resolveStageSchemaPath = (schemaFile: string): string => {
  return path.resolve(__dirname, '..', '..', 'schemas', 'stages', schemaFile);
};

const buildStages = (
  workingDirectory: string,
  repoFacts: RepoFacts,
): Array<StageDefinition<unknown, unknown>> => {
  return [
    {
      name: 'preflight',
      inputSchemaPath: resolveStageSchemaPath('preflight.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('preflight.output.schema.json'),
      run: async () => ({
        ok: true,
        notes: [
          `Repo: ${repoFacts.packageName ?? path.basename(workingDirectory)}`,
          `Node: ${repoFacts.nodeVersion ?? 'unknown'}`,
        ],
      }),
    },
    {
      name: 'analysis',
      inputSchemaPath: resolveStageSchemaPath('analysis.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('analysis.output.schema.json'),
      run: async () => ({
        summary: 'Analysis skipped (LLM runtime not configured in CLI).',
        findings: [],
      }),
    },
    {
      name: 'plan',
      inputSchemaPath: resolveStageSchemaPath('plan.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('plan.output.schema.json'),
      run: async () => ({
        steps: ['No planned changes.'],
      }),
    },
    {
      name: 'patch',
      inputSchemaPath: resolveStageSchemaPath('patch.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('patch.output.schema.json'),
      run: async () => ({
        diff: '',
      }),
    },
    {
      name: 'verify',
      inputSchemaPath: resolveStageSchemaPath('verify.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('verify.output.schema.json'),
      run: async () => ({
        checks: [{ name: 'verification', status: 'skipped' }],
      }),
    },
    {
      name: 'publish',
      inputSchemaPath: resolveStageSchemaPath('publish.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('publish.output.schema.json'),
      run: async () => ({
        title: 'Groundkeeper report',
        body: 'Publishing skipped (LLM runtime not configured in CLI).',
      }),
    },
  ];
};

program
  .name('groundkeeper')
  .description('Deterministic repository maintenance agent')
  .version('0.1.0');

program
  .command('run')
  .description('Run the groundkeeper workflow')
  .option('-c, --config <path>', 'Path to agent.yml', '.github/agent.yml')
  .option('-d, --directory <path>', 'Working directory', process.cwd())
  .action(async (options: { config: string; directory: string }) => {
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

    const outputDir = ensureOutputDirectory(workingDirectory);
    const stages = buildStages(workingDirectory, repoFacts);
    const stageResults = await runStages(
      stages,
      {
        workingDirectory,
        config,
        logger: {
          log: (message) => console.log(message),
        },
      },
      {},
    );

    const reportPath = writeReport(outputDir, configPath, config, repoFacts, stageResults);
    if (config.publish?.enabled) {
      const publishTarget = config.publish.target ?? 'issue';
      const title = `Groundkeeper report for ${repoFacts.packageName ?? path.basename(workingDirectory)}`;
      const body = fs.readFileSync(reportPath, 'utf8');
      writePublishPayload(outputDir, publishTarget, title, body);
    }

    console.log('✅ Loaded configuration');
    console.log(JSON.stringify(config, null, 2));
    console.log('✅ Repository facts');
    console.log(JSON.stringify(repoFacts, null, 2));
    console.log(`✅ Report written to ${reportPath}`);
  });

program.parse();
