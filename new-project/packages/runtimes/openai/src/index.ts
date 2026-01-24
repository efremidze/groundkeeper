import OpenAI from 'openai';

export interface RuntimeConfig {
  model?: string;
  apiKey?: string;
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

export class OpenAIRuntime {
  private client: OpenAI;
  private model: string;

  constructor(config: RuntimeConfig) {
    this.client = new OpenAI({
      apiKey: config.apiKey || process.env.OPENAI_API_KEY
    });
    this.model = config.model || 'gpt-4';
  }

  async execute(request: RuntimeRequest): Promise<RuntimeResponse> {
    // This is a minimal adapter - no agent autonomy
    // Strict response parsing with schema validation
    
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2, // Low temperature for deterministic behavior
    });

    const content = response.choices[0]?.message?.content || '{}';
    
    try {
      const parsed = JSON.parse(content);
      // TODO: Implement schema validation here
      // Schema validation should use the provided request.schema
      // to ensure LLM outputs match expected structure
      return { content, parsed };
    } catch (error) {
      throw new Error(`Failed to parse LLM response: ${error}`);
    }
  }
}

export function createRuntime(config: RuntimeConfig): OpenAIRuntime {
  return new OpenAIRuntime(config);
}
