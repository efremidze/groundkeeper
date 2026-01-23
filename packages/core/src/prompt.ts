import * as fs from 'fs';
import * as path from 'path';

export type PromptPayload = {
  system: string;
  stage: string;
  schema: string;
  context: unknown;
};

export const loadPromptTemplate = (templatePath: string): string => {
  const absolutePath = path.resolve(templatePath);
  return fs.readFileSync(absolutePath, 'utf8');
};

export const buildPromptPayload = (options: {
  systemPrompt: string;
  stagePrompt: string;
  schema: string;
  context: unknown;
}): PromptPayload => ({
  system: options.systemPrompt,
  stage: options.stagePrompt,
  schema: options.schema,
  context: options.context,
});

export const serializePromptPayload = (payload: PromptPayload): string => {
  return JSON.stringify(payload, null, 2);
};
