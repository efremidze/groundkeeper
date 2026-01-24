export interface RuntimeConfig {
  model?: string;
}

export interface RuntimeRequest {
  systemPrompt: string;
  userPrompt: string;
  schema: any;
}

export interface RuntimeResponse {
  content: string;
  parsed: any;
}

export class CopilotRuntime {
  private config: RuntimeConfig;

  constructor(config: RuntimeConfig) {
    this.config = config;
  }

  async execute(request: RuntimeRequest): Promise<RuntimeResponse> {
    // TODO: Implement GitHub Copilot SDK integration
    // This runtime is feature-flagged and optional
    // It should use the same input/output contracts as OpenAI runtime
    
    throw new Error('Copilot runtime not yet implemented. This is an optional runtime - configure OpenAI runtime in agent.yml instead.');
  }
}

export function createRuntime(config: RuntimeConfig): CopilotRuntime {
  return new CopilotRuntime(config);
}
