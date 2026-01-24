export interface AgentConfig {
  version: number;
  mode: 'report' | 'pull-request';
  scope: {
    include: string[];
    exclude?: string[];
  };
  budgets: {
    maxFiles: number;
    maxDiffLines: number;
    maxTokens: number;
  };
  rules: string[];
  runtime: {
    type: 'openai' | 'copilot';
    model?: string;
  };
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface StageInput {
  stage: string;
  config: AgentConfig;
  context: Record<string, any>;
}

export interface StageOutput {
  stage: string;
  result: Record<string, any>;
  metadata: {
    timestamp: string;
    duration: number;
  };
}
