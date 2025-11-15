const sampleStrings = ['alpha', 'beta', 'gamma', 'delta'];

export function generateFromSchema(schema: any, depth = 0): any {
  if (!schema || depth > 5) {
    return null;
  }

  if (schema.example !== undefined) {
    return schema.example;
  }
  if (schema.default !== undefined) {
    return schema.default;
  }
  if (schema.enum) {
    return schema.enum[0];
  }
  if (schema.type === 'object' || schema.properties) {
    const result: Record<string, any> = {};
    const props = schema.properties || {};
    for (const [key, value] of Object.entries<any>(props)) {
      result[key] = generateFromSchema(value, depth + 1);
    }
    return result;
  }
  if (schema.type === 'array') {
    const length = schema.minItems ? Math.max(1, schema.minItems) : 2;
    return Array.from({ length }, () => generateFromSchema(schema.items, depth + 1));
  }
  if (schema.type === 'number' || schema.type === 'integer') {
    const min = typeof schema.minimum === 'number' ? schema.minimum : 0;
    return min + (schema.type === 'integer' ? 1 : 0.5);
  }
  if (schema.type === 'boolean') {
    return true;
  }
  return sampleStrings[depth % sampleStrings.length];
}
