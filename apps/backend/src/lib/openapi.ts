import fetch from 'node-fetch';

type Source =
  | { type: 'url'; url: string }
  | { type: 'json'; json: string };

export type ExtractedEndpoint = {
  method: string;
  path: string;
};

export async function loadOpenApiDocument(source: Source): Promise<{ raw: string; document: any }> {
  if (source.type === 'url') {
    const response = await fetch(source.url);
    if (!response.ok) {
      throw new Error(`Unable to fetch OpenAPI spec: ${response.status}`);
    }
    const raw = await response.text();
    return { raw, document: JSON.parse(raw) };
  }
  return { raw: source.json, document: JSON.parse(source.json) };
}

export function extractEndpoints(document: any): ExtractedEndpoint[] {
  if (!document.paths) {
    return [];
  }

  const endpoints: ExtractedEndpoint[] = [];
  for (const [path, methods] of Object.entries<any>(document.paths)) {
    for (const [method, operation] of Object.entries<any>(methods)) {
      if (!operation || typeof operation !== 'object') continue;
      endpoints.push({
        path,
        method: method.toUpperCase()
      });
    }
  }
  return endpoints;
}

export function getResponseSchema(document: any, path: string, method: string): any | undefined {
  const pathItem = document.paths?.[path];
  const operation = pathItem?.[method.toLowerCase()];
  if (!operation) return undefined;
  const responses = operation.responses || {};
  const successStatus = Object.keys(responses).find((code) => code.startsWith('2')) || '200';
  const response = responses[successStatus];
  const content = response?.content?.['application/json'];
  const schema = content?.schema;
  if (!schema) return undefined;
  return resolveSchema(schema, document);
}

function resolveSchema(schema: any, document: any): any {
  if (!schema) return schema;
  if (schema.$ref) {
    const ref = schema.$ref.replace('#/', '').split('/');
    let current: any = document;
    for (const part of ref) {
      current = current?.[part];
      if (!current) break;
    }
    if (!current) return undefined;
    return resolveSchema(current, document);
  }

  const copy: any = Array.isArray(schema) ? [...schema] : { ...schema };
  if (copy.properties) {
    copy.properties = Object.fromEntries(
      Object.entries(copy.properties).map(([key, value]) => [key, resolveSchema(value as any, document)])
    );
  }
  if (copy.items) {
    copy.items = resolveSchema(copy.items, document);
  }
  return copy;
}
