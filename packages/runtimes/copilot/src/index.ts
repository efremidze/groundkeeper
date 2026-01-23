import { CopilotClient } from '@github/copilot-sdk';

type CopilotRuntimeOptions = {
  model: string;
  timeoutMs?: number;
};

type CopilotMessage = {
  role: 'system' | 'user';
  content: string;
};

type CopilotRuntime = {
  generateJson: (messages: CopilotMessage[]) => Promise<unknown>;
};

const buildPrompt = (messages: CopilotMessage[]): string => {
  return messages
    .map((message) => {
      const label = message.role.toUpperCase();
      return `${label}: ${message.content}`;
    })
    .join('\n\n');
};

export const createCopilotRuntime = (options: CopilotRuntimeOptions): CopilotRuntime => {
  if (!options.model) {
    throw new Error('Copilot model is required.');
  }

  const generateJson = async (messages: CopilotMessage[]): Promise<unknown> => {
    const client = new CopilotClient();
    await client.start();

    const session = await client.createSession({
      model: options.model,
    });

    try {
      const prompt = buildPrompt(messages);
      const response = await session.sendAndWait({ prompt }, options.timeoutMs);
      const content = response?.data?.content?.trim();

      if (!content) {
        throw new Error('Copilot response missing message content.');
      }

      try {
        return JSON.parse(content);
      } catch (error) {
        throw new Error('Copilot response was not valid JSON.');
      }
    } finally {
      await session.destroy();
      await client.stop();
    }
  };

  return {
    generateJson,
  };
};

export type { CopilotRuntime, CopilotRuntimeOptions, CopilotMessage };
