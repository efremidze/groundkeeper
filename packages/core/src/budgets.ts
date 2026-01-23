import { AgentConfig } from './config';

export type BudgetUsage = {
  files: number;
  diffLines: number;
  tokens: number;
};

export type BudgetCheckResult = {
  ok: boolean;
  errors: string[];
};

export const checkBudgets = (config: AgentConfig, usage: BudgetUsage): BudgetCheckResult => {
  const errors: string[] = [];

  if (usage.files > config.budgets.maxFiles) {
    errors.push(
      `Budget exceeded: files (${usage.files}) > maxFiles (${config.budgets.maxFiles})`,
    );
  }

  if (usage.diffLines > config.budgets.maxDiffLines) {
    errors.push(
      `Budget exceeded: diffLines (${usage.diffLines}) > maxDiffLines (${config.budgets.maxDiffLines})`,
    );
  }

  if (usage.tokens > config.budgets.maxTokens) {
    errors.push(
      `Budget exceeded: tokens (${usage.tokens}) > maxTokens (${config.budgets.maxTokens})`,
    );
  }

  return { ok: errors.length === 0, errors };
};
