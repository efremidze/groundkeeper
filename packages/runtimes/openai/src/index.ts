type OpenAiRuntimeOptions = {
  apiKey: string;
  model: string;
  endpoint?: string;
};

type OpenAiMessage = {
  role: 'system' | 'user';
  content: string;
};

type OpenAiRuntime = {
  generateJson: (messages: OpenAiMessage[]) => Promise<unknown>;
};

const DEFAULT_ENDPOINT = 'https://api.openai.com/v1/chat/completions';

export const createOpenAiRuntime = (options: OpenAiRuntimeOptions): OpenAiRuntime => {
  if (!options.apiKey) {
    throw new Error('OpenAI API key is required.');
  }

  if (!options.model) {
    throw new Error('OpenAI model is required.');
  }

  const endpoint = options.endpoint ?? DEFAULT_ENDPOINT;

  const generateJson = async (messages: OpenAiMessage[]): Promise<unknown> => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify({
        model: options.model,
        messages,
        temperature: 0,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI request failed (${response.status}): ${errorText}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('OpenAI response missing message content.');
    }

    const trimmed = content.trim();

    try {
      return JSON.parse(trimmed);
    } catch (error) {
      throw new Error('OpenAI response was not valid JSON.');
    }
  };

  return {
    generateJson,
  };
};

export type { OpenAiRuntime, OpenAiRuntimeOptions, OpenAiMessage };
