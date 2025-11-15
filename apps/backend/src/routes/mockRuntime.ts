import express from 'express';
import { prisma } from '../prisma.js';
import { pathToRegex } from '../lib/path-matcher.js';
import { generateFromSchema } from '../lib/mock-generator.js';
import { getResponseSchema } from '../lib/openapi.js';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function registerMockRuntime(app: express.Application) {
  app.all('/m/:mockApiId/*', async (req, res) => {
    const mockApi = await prisma.mockApi.findUnique({
      where: { id: req.params.mockApiId },
      include: { endpoints: true }
    });

    if (!mockApi) {
      return res.status(404).json({ error: 'Mock API not found' });
    }

    const pathSuffix = req.params[0] ? `/${req.params[0]}` : '/';
    const incomingPath = pathSuffix === '//' ? '/' : pathSuffix;

    const endpoint = mockApi.endpoints.find((candidate) => {
      if (candidate.method.toUpperCase() !== req.method.toUpperCase()) {
        return false;
      }
      const regex = pathToRegex(candidate.path);
      return regex.test(incomingPath);
    });

    if (!endpoint) {
      return res.status(404).json({ error: 'Mock endpoint not configured' });
    }

    if (endpoint.latencyMs) {
      await sleep(endpoint.latencyMs);
    }

    if (endpoint.mode === 'FIXED') {
      res.status(endpoint.statusCode || 200).json(endpoint.responseBody ?? {});
      return;
    }

    if (endpoint.mode === 'ERROR') {
      res.status(endpoint.statusCode || 500).json(endpoint.errorBody ?? { error: 'Forced error' });
      return;
    }

    try {
      const document = JSON.parse(mockApi.openapiRaw);
      const schema = getResponseSchema(document, endpoint.path, endpoint.method);
      const body = schema ? generateFromSchema(schema) : { message: 'Mock response' };
      res.status(endpoint.statusCode || 200).json(body);
    } catch (error: any) {
      console.error('Mock generation error', error);
      res.status(500).json({ error: 'Failed to generate mock response' });
    }
  });
}
