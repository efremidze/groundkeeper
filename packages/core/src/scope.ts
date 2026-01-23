import * as path from 'path';
import { AgentConfig } from './config';

export type ScopeCheckResult = {
  ok: boolean;
  errors: string[];
};

const normalizePath = (filePath: string): string => filePath.split(path.sep).join('/');

const matchesAnyPattern = (filePath: string, patterns: string[]): boolean => {
  return patterns.some((pattern) => filePath.startsWith(pattern));
};

export const checkScope = (
  config: AgentConfig,
  workingDirectory: string,
  files: string[],
): ScopeCheckResult => {
  const errors: string[] = [];
  const normalizedFiles = files.map((file) => normalizePath(path.relative(workingDirectory, file)));
  const includePatterns = config.scope.include.map(normalizePath);
  const excludePatterns = (config.scope.exclude ?? []).map(normalizePath);

  for (const file of normalizedFiles) {
    if (!matchesAnyPattern(file, includePatterns)) {
      errors.push(`Out of scope: ${file} is not in include scope`);
      continue;
    }

    if (excludePatterns.length > 0 && matchesAnyPattern(file, excludePatterns)) {
      errors.push(`Out of scope: ${file} is excluded by scope`);
    }
  }

  return { ok: errors.length === 0, errors };
};
