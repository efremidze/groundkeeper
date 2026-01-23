import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

export interface AgentConfig {
  $schema?: string;
  version: string;
  mode: 'report-only';
  scope: {
    include: string[];
    exclude?: string[];
  };
  budgets: {
    maxFiles: number;
    maxDiffLines: number;
    maxTokens: number;
  };
  rules: {
    allow?: string[];
    deny?: string[];
  };
  runtime?: {
    provider?: 'openai' | 'copilot';
  };
  publish?: {
    enabled: boolean;
    target?: 'pr' | 'issue';
  };
}

export const loadAgentConfig = (configPath: string): AgentConfig => {
  const absolutePath = path.resolve(configPath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Configuration file not found: ${absolutePath}`);
  }

  const fileContent = fs.readFileSync(absolutePath, 'utf8');
  const parsedConfig = yaml.load(fileContent) as AgentConfig;
  const errors = validateConfig(parsedConfig);

  if (errors.length > 0) {
    throw new Error(`Invalid configuration:\n${errors.join('\n')}`);
  }

  return parsedConfig;
};

const validateConfig = (config: AgentConfig | undefined): string[] => {
  const errors: string[] = [];

  if (!config || typeof config !== 'object') {
    return ['- at root: configuration must be an object'];
  }

  const topLevelKeys = new Set([
    '$schema',
    'version',
    'mode',
    'scope',
    'budgets',
    'rules',
    'runtime',
    'publish',
  ]);
  for (const key of Object.keys(config)) {
    if (!topLevelKeys.has(key)) {
      errors.push(`- at root: unknown field "${key}"`);
    }
  }

  if (typeof config.$schema !== 'undefined' && typeof config.$schema !== 'string') {
    errors.push('- at /$schema: must be a string');
  }

  if (!config.version || !/^\d+\.\d+$/.test(config.version)) {
    errors.push('- at /version: must be in X.Y format');
  }

  if (config.mode !== 'report-only') {
    errors.push('- at /mode: must be "report-only"');
  }

  if (!config.scope || typeof config.scope !== 'object') {
    errors.push('- at /scope: must be an object');
  } else {
    const scopeKeys = new Set(['include', 'exclude']);
    for (const key of Object.keys(config.scope)) {
      if (!scopeKeys.has(key)) {
        errors.push(`- at /scope: unknown field "${key}"`);
      }
    }

    if (!Array.isArray(config.scope.include) || config.scope.include.length === 0) {
      errors.push('- at /scope/include: must be a non-empty array');
    }

    if (config.scope.exclude && !Array.isArray(config.scope.exclude)) {
      errors.push('- at /scope/exclude: must be an array');
    }
  }

  if (!config.budgets || typeof config.budgets !== 'object') {
    errors.push('- at /budgets: must be an object');
  } else {
    const budgetKeys = new Set(['maxFiles', 'maxDiffLines', 'maxTokens']);
    for (const key of Object.keys(config.budgets)) {
      if (!budgetKeys.has(key)) {
        errors.push(`- at /budgets: unknown field "${key}"`);
      }
    }

    if (!Number.isInteger(config.budgets.maxFiles) || config.budgets.maxFiles < 1) {
      errors.push('- at /budgets/maxFiles: must be an integer >= 1');
    }

    if (!Number.isInteger(config.budgets.maxDiffLines) || config.budgets.maxDiffLines < 1) {
      errors.push('- at /budgets/maxDiffLines: must be an integer >= 1');
    }

    if (!Number.isInteger(config.budgets.maxTokens) || config.budgets.maxTokens < 1) {
      errors.push('- at /budgets/maxTokens: must be an integer >= 1');
    }
  }

  if (!config.rules || typeof config.rules !== 'object') {
    errors.push('- at /rules: must be an object');
  } else {
    const ruleKeys = new Set(['allow', 'deny']);
    for (const key of Object.keys(config.rules)) {
      if (!ruleKeys.has(key)) {
        errors.push(`- at /rules: unknown field "${key}"`);
      }
    }

    if (config.rules.allow && !Array.isArray(config.rules.allow)) {
      errors.push('- at /rules/allow: must be an array');
    }

    if (config.rules.deny && !Array.isArray(config.rules.deny)) {
      errors.push('- at /rules/deny: must be an array');
    }
  }

  if (config.runtime) {
    const runtimeKeys = new Set(['provider']);
    for (const key of Object.keys(config.runtime)) {
      if (!runtimeKeys.has(key)) {
        errors.push(`- at /runtime: unknown field "${key}"`);
      }
    }

    if (config.runtime.provider && !['openai', 'copilot'].includes(config.runtime.provider)) {
      errors.push('- at /runtime/provider: must be "openai" or "copilot"');
    }
  }

  if (config.publish) {
    const publishKeys = new Set(['enabled', 'target']);
    for (const key of Object.keys(config.publish)) {
      if (!publishKeys.has(key)) {
        errors.push(`- at /publish: unknown field "${key}"`);
      }
    }

    if (typeof config.publish.enabled !== 'boolean') {
      errors.push('- at /publish/enabled: must be a boolean');
    }

    if (config.publish.target && !['pr', 'issue'].includes(config.publish.target)) {
      errors.push('- at /publish/target: must be "pr" or "issue"');
    }
  }

  return errors;
};
