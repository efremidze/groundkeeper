export const configSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['version', 'mode', 'scope', 'budgets', 'rules', 'runtime'],
  additionalProperties: false,
  properties: {
    version: {
      type: 'number',
      enum: [1]
    },
    mode: {
      type: 'string',
      enum: ['report', 'pull-request']
    },
    scope: {
      type: 'object',
      required: ['include'],
      properties: {
        include: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1
        },
        exclude: {
          type: 'array',
          items: { type: 'string' }
        }
      }
    },
    budgets: {
      type: 'object',
      required: ['maxFiles', 'maxDiffLines', 'maxTokens'],
      properties: {
        maxFiles: { type: 'number', minimum: 1 },
        maxDiffLines: { type: 'number', minimum: 1 },
        maxTokens: { type: 'number', minimum: 1 }
      }
    },
    rules: {
      type: 'array',
      items: { type: 'string' },
      minItems: 1
    },
    runtime: {
      type: 'object',
      required: ['type'],
      properties: {
        type: { type: 'string', enum: ['openai', 'copilot'] },
        model: { type: 'string' }
      }
    }
  }
};

export const analysisOutputSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['issues', 'summary'],
  properties: {
    issues: {
      type: 'array',
      items: {
        type: 'object',
        required: ['file', 'line', 'description', 'severity'],
        properties: {
          file: { type: 'string' },
          line: { type: 'number' },
          description: { type: 'string' },
          severity: { type: 'string', enum: ['low', 'medium', 'high'] }
        }
      }
    },
    summary: { type: 'string' }
  }
};

export const planOutputSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['actions', 'reasoning'],
  properties: {
    actions: {
      type: 'array',
      items: {
        type: 'object',
        required: ['type', 'description', 'files'],
        properties: {
          type: { type: 'string' },
          description: { type: 'string' },
          files: {
            type: 'array',
            items: { type: 'string' }
          }
        }
      }
    },
    reasoning: { type: 'string' }
  }
};

export const patchOutputSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['patches'],
  properties: {
    patches: {
      type: 'array',
      items: {
        type: 'object',
        required: ['file', 'diff'],
        properties: {
          file: { type: 'string' },
          diff: { type: 'string' }
        }
      }
    }
  }
};

export const verifyOutputSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['passed', 'details'],
  properties: {
    passed: { type: 'boolean' },
    details: {
      type: 'object',
      properties: {
        tests: { type: 'string' },
        linter: { type: 'string' },
        build: { type: 'string' }
      }
    }
  }
};

export const publishOutputSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['title', 'body'],
  properties: {
    title: { type: 'string' },
    body: { type: 'string' },
    labels: {
      type: 'array',
      items: { type: 'string' }
    }
  }
};
