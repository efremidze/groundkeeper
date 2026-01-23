import * as fs from 'fs';
import * as path from 'path';
import { StageContext, StageDefinition, StageResult } from './stage';
import { loadSchema, validateSchema } from './schema';

const ensureLogDirectory = (workingDirectory: string): string => {
  const logDir = path.join(workingDirectory, '.groundkeeper', 'logs');
  fs.mkdirSync(logDir, { recursive: true });
  return logDir;
};

const writeLog = (logDir: string, stageName: string, label: 'input' | 'output', data: unknown): void => {
  const filePath = path.join(logDir, `${stageName}.${label}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

export const runStages = async <Input, Output>(
  stages: StageDefinition<Input, Output>[],
  context: StageContext,
  initialInput: Input,
): Promise<Array<StageResult<Output>>> => {
  const results: Array<StageResult<Output>> = [];
  const logDir = ensureLogDirectory(context.workingDirectory);

  let currentInput: Input = initialInput;

  for (const stage of stages) {
    context.logger.log(`Starting stage: ${stage.name}`);

    const inputSchema = loadSchema(stage.inputSchemaPath);
    const inputErrors = validateSchema(currentInput, inputSchema, stage.name);
    if (inputErrors.length > 0) {
      const errors = [`Input validation failed for ${stage.name}:`, ...inputErrors];
      results.push({ name: stage.name, success: false, errors });
      break;
    }

    writeLog(logDir, stage.name, 'input', currentInput);

    let output: Output;
    try {
      output = await stage.run(context, currentInput);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      results.push({ name: stage.name, success: false, errors: [message] });
      break;
    }

    const outputSchema = loadSchema(stage.outputSchemaPath);
    const outputErrors = validateSchema(output, outputSchema, stage.name);
    if (outputErrors.length > 0) {
      const errors = [`Output validation failed for ${stage.name}:`, ...outputErrors];
      results.push({ name: stage.name, success: false, errors });
      break;
    }

    writeLog(logDir, stage.name, 'output', output);

    results.push({ name: stage.name, success: true, output });
    currentInput = output as unknown as Input;
  }

  return results;
};
