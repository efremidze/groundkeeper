import * as fs from 'fs';
import * as path from 'path';

type JsonSchema = {
  type?: string;
  required?: string[];
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
};

export const loadSchema = (schemaPath: string): JsonSchema => {
  const absolutePath = path.resolve(schemaPath);
  const content = fs.readFileSync(absolutePath, 'utf8');
  return JSON.parse(content) as JsonSchema;
};

export const validateSchema = (value: unknown, schema: JsonSchema, pathLabel = ''): string[] => {
  const errors: string[] = [];
  const currentPath = pathLabel || 'root';

  if (schema.type) {
    if (!isTypeMatch(value, schema.type)) {
      errors.push(`- at ${currentPath}: expected ${schema.type}`);
      return errors;
    }
  }

  if (schema.type === 'object' && schema.required) {
    const record = value as Record<string, unknown>;
    for (const key of schema.required) {
      if (typeof record[key] === 'undefined') {
        errors.push(`- at ${currentPath}: missing required property "${key}"`);
      }
    }
  }

  if (schema.type === 'object' && schema.properties && value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const [key, propertySchema] of Object.entries(schema.properties)) {
      if (typeof record[key] !== 'undefined') {
        const nestedErrors = validateSchema(record[key], propertySchema, `${currentPath}.${key}`);
        errors.push(...nestedErrors);
      }
    }
  }

  if (schema.type === 'array' && schema.items && Array.isArray(value)) {
    value.forEach((item, index) => {
      const nestedErrors = validateSchema(item, schema.items as JsonSchema, `${currentPath}[${index}]`);
      errors.push(...nestedErrors);
    });
  }

  return errors;
};

const isTypeMatch = (value: unknown, type: string): boolean => {
  switch (type) {
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'array':
      return Array.isArray(value);
    case 'object':
      return typeof value === 'object' && value !== null && !Array.isArray(value);
    default:
      return true;
  }
};
