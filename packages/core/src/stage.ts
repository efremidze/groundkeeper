import { AgentConfig } from './config';

export type StageName = 'preflight' | 'analysis' | 'plan' | 'patch' | 'verify' | 'publish';

export type StageLogger = {
  log: (message: string) => void;
};

export type StageContext = {
  workingDirectory: string;
  config: AgentConfig;
  logger: StageLogger;
};

export type StageDefinition<Input, Output> = {
  name: StageName;
  inputSchemaPath: string;
  outputSchemaPath: string;
  run: (context: StageContext, input: Input) => Promise<Output>;
};

export type StageResult<Output> = {
  name: StageName;
  success: boolean;
  output?: Output;
  errors?: string[];
};
