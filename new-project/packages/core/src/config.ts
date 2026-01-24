import { AgentConfig, ValidationResult } from './types';
import Ajv from 'ajv';
import { configSchema } from '@groundkeeper/schemas';

const ajv = new Ajv();

// Supported configuration versions
const SUPPORTED_VERSIONS = [1];

export function validateConfig(config: AgentConfig): ValidationResult {
  const errors: string[] = [];

  // Version check
  if (!SUPPORTED_VERSIONS.includes(config.version)) {
    errors.push(`Unsupported version: ${config.version}. Supported versions: ${SUPPORTED_VERSIONS.join(', ')}`);
  }

  // Mode check
  if (!['report', 'pull-request'].includes(config.mode)) {
    errors.push('mode must be "report" or "pull-request"');
  }

  // Scope validation
  if (!config.scope || !config.scope.include || config.scope.include.length === 0) {
    errors.push('scope.include must be a non-empty array');
  }

  // Budget validation
  if (!config.budgets) {
    errors.push('budgets are required');
  } else {
    if (!config.budgets.maxFiles || config.budgets.maxFiles <= 0) {
      errors.push('budgets.maxFiles must be a positive number');
    }
    if (!config.budgets.maxDiffLines || config.budgets.maxDiffLines <= 0) {
      errors.push('budgets.maxDiffLines must be a positive number');
    }
    if (!config.budgets.maxTokens || config.budgets.maxTokens <= 0) {
      errors.push('budgets.maxTokens must be a positive number');
    }
  }

  // Rules validation
  if (!config.rules || config.rules.length === 0) {
    errors.push('rules must be a non-empty array');
  }

  // Runtime validation
  if (!config.runtime) {
    errors.push('runtime configuration is required');
  } else {
    if (!['openai', 'copilot'].includes(config.runtime.type)) {
      errors.push('runtime.type must be "openai" or "copilot"');
    }
  }

  // Check for unknown fields (strict validation)
  const allowedKeys = ['version', 'mode', 'scope', 'budgets', 'rules', 'runtime'];
  const configKeys = Object.keys(config);
  const unknownKeys = configKeys.filter(key => !allowedKeys.includes(key));
  if (unknownKeys.length > 0) {
    errors.push(`Unknown fields: ${unknownKeys.join(', ')}`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function loadConfig(configPath: string): AgentConfig {
  // TODO: Implement config loading from file
  // This is a placeholder for the skeleton implementation
  throw new Error('Not implemented');
}
