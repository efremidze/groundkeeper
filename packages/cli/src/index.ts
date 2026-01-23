#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import {
  checkBudgets,
  checkScope,
  collectRepoFacts,
  buildPromptPayload,
  loadPromptTemplate,
  loadAgentConfig,
  runStages,
  serializePromptPayload,
  StageDefinition,
  StageResult,
  RepoFacts,
} from '../../core/src/index';
import { createOpenAiRuntime } from '../../runtimes/openai/src/index';
import { createCopilotRuntime } from '../../runtimes/copilot/src/index';

type LlmMessage = {
  role: 'system' | 'user';
  content: string;
};

type LlmRuntime = {
  generateJson: (messages: LlmMessage[]) => Promise<unknown>;
};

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

const resolveProjectRoot = (): string => {
  // Start from this file's directory and walk up until we find a package.json.
  let currentDir = __dirname;

  // Limit the number of iterations to avoid infinite loops in unexpected environments.
  for (let i = 0; i < 10; i += 1) {
    const candidate = path.join(currentDir, 'package.json');
    if (fs.existsSync(candidate)) {
      return currentDir;
    }
    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) {
      break;
    }
    currentDir = parentDir;
  }

  // Fallback to the original directory if no package.json is found.
  return __dirname;
};

const resolveStageSchemaPath = (schemaFile: string): string => {
  const projectRoot = resolveProjectRoot();
  return path.join(projectRoot, 'schemas', 'stages', schemaFile);
};

const resolvePromptPath = (promptFile: string): string => {
  return path.resolve(__dirname, '..', '..', '..', 'prompts', promptFile);
};

const resolveSchemaContent = (schemaPath: string): string => {
  return fs.readFileSync(schemaPath, 'utf8');
};

const createRuntime = (provider?: string): LlmRuntime | null => {
  if (!provider) {
    return null;
  }

  if (provider === 'openai') {
    const apiKey = process.env.OPENAI_API_KEY ?? '';
    const model = process.env.OPENAI_MODEL ?? '';
    const endpoint = process.env.OPENAI_ENDPOINT;

    if (!apiKey || !model) {
      return null;
    }

    return createOpenAiRuntime({ apiKey, model, endpoint });
  }

  if (provider === 'copilot') {
    const model = process.env.COPILOT_MODEL ?? '';

    if (!model) {
      return null;
    }

    return createCopilotRuntime({ model });
  }

  return null;
};

const runLlmStage = async (options: {
  runtime: LlmRuntime;
  systemPrompt: string;
  stagePrompt: string;
  schema: string;
  context: unknown;
}): Promise<unknown> => {
  const payload = buildPromptPayload({
    systemPrompt: options.systemPrompt,
    stagePrompt: options.stagePrompt,
    schema: options.schema,
    context: options.context,
  });
  const messages: LlmMessage[] = [
    { role: 'system', content: options.systemPrompt },
    { role: 'user', content: serializePromptPayload(payload) },
  ];

  return options.runtime.generateJson(messages);
};

const buildStages = (
  workingDirectory: string,
  repoFacts: RepoFacts,
  runtimeProvider?: string,
): Array<StageDefinition<unknown, unknown>> => {
  const stageRuntime = createRuntime(runtimeProvider);
  const systemPrompt = loadPromptTemplate(resolvePromptPath('system.md'));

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
      run: async (_context, input) => {
        if (!stageRuntime) {
          return {
            summary: 'Analysis skipped (LLM runtime not configured in CLI).',
            findings: [],
          };
        }

        return runLlmStage({
          runtime: stageRuntime,
          systemPrompt,
          stagePrompt: loadPromptTemplate(resolvePromptPath('analysis.md')),
          schema: resolveSchemaContent(resolveStageSchemaPath('analysis.output.schema.json')),
          context: input,
        });
      },
    },
    {
      name: 'plan',
      inputSchemaPath: resolveStageSchemaPath('plan.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('plan.output.schema.json'),
      run: async (_context, input) => {
        if (!stageRuntime) {
          return { steps: ['No planned changes.'] };
        }

        return runLlmStage({
          runtime: stageRuntime,
          systemPrompt,
          stagePrompt: loadPromptTemplate(resolvePromptPath('plan.md')),
          schema: resolveSchemaContent(resolveStageSchemaPath('plan.output.schema.json')),
          context: input,
        });
      },
    },
    {
      name: 'patch',
      inputSchemaPath: resolveStageSchemaPath('patch.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('patch.output.schema.json'),
      run: async (_context, input) => {
        if (!stageRuntime) {
          return { diff: '' };
        }

        return runLlmStage({
          runtime: stageRuntime,
          systemPrompt,
          stagePrompt: loadPromptTemplate(resolvePromptPath('patch.md')),
          schema: resolveSchemaContent(resolveStageSchemaPath('patch.output.schema.json')),
          context: input,
        });
      },
    },
    {
      name: 'verify',
      inputSchemaPath: resolveStageSchemaPath('verify.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('verify.output.schema.json'),
      run: async (_context, input) => {
        if (!stageRuntime) {
          return { checks: [{ name: 'verification', status: 'skipped' }] };
        }

        return runLlmStage({
          runtime: stageRuntime,
          systemPrompt,
          stagePrompt: loadPromptTemplate(resolvePromptPath('verify.md')),
          schema: resolveSchemaContent(resolveStageSchemaPath('verify.output.schema.json')),
          context: input,
        });
      },
    },
    {
      name: 'publish',
      inputSchemaPath: resolveStageSchemaPath('publish.input.schema.json'),
      outputSchemaPath: resolveStageSchemaPath('publish.output.schema.json'),
      run: async (_context, input) => {
        if (!stageRuntime) {
          return {
            title: 'Groundkeeper report',
            body: 'Publishing skipped (LLM runtime not configured in CLI).',
          };
        }

        return runLlmStage({
          runtime: stageRuntime,
          systemPrompt,
          stagePrompt: loadPromptTemplate(resolvePromptPath('publish.md')),
          schema: resolveSchemaContent(resolveStageSchemaPath('publish.output.schema.json')),
          context: input,
        });
      },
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
    const stages = buildStages(workingDirectory, repoFacts, config.runtime?.provider);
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
