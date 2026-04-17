import Ajv, { Schema, ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true, strict: false });
// @ts-ignore — ajv-formats typing quirk
addFormats(ajv);

const cache = new Map<string, ValidateFunction>();

/**
 * Validates a response body against a JSON Schema.
 * Throws a descriptive error listing all violations.
 */
export function validateSchema(data: unknown, schema: Schema, schemaId?: string): void {
  const key = schemaId || JSON.stringify(schema).slice(0, 40);

  let validate = cache.get(key);
  if (!validate) {
    validate = ajv.compile(schema);
    cache.set(key, validate);
  }

  const valid = validate(data);
  if (!valid) {
    const errors = ajv.errorsText(validate.errors, { separator: '\n  - ' });
    throw new Error(`Schema validation failed:\n  - ${errors}`);
  }
}
