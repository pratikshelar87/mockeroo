import express from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { config } from '../config.js';
import { extractEndpoints, loadOpenApiDocument } from '../lib/openapi.js';

const createMockApiSchema = z
  .object({
    project_id: z.string().uuid(),
    name: z.string().min(1),
    openapi_source_type: z.enum(['url', 'json']),
    openapi_url: z.string().url().optional(),
    openapi_json: z.string().optional()
  })
  .refine((value) => {
    if (value.openapi_source_type === 'url') {
      return Boolean(value.openapi_url);
    }
    return Boolean(value.openapi_json);
  }, 'Provide a valid OpenAPI source');

export function registerMockApiRoutes(app: express.Application) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const parsed = createMockApiSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    try {
      const source =
        parsed.data.openapi_source_type === 'url'
          ? { type: 'url' as const, url: parsed.data.openapi_url! }
          : { type: 'json' as const, json: parsed.data.openapi_json || '{}' };
      const { raw, document } = await loadOpenApiDocument(source);
      const mockApi = await prisma.mockApi.create({
        data: {
          projectId: parsed.data.project_id,
          name: parsed.data.name,
          basePath: '/m/pending',
          openapiRaw: raw
        }
      });

      const basePath = `/m/${mockApi.id}`;
      await prisma.mockApi.update({
        where: { id: mockApi.id },
        data: { basePath }
      });

      const endpoints = extractEndpoints(document);
      if (endpoints.length) {
        await prisma.endpointMock.createMany({
          data: endpoints.map((endpoint) => ({
            mockApiId: mockApi.id,
            method: endpoint.method,
            path: endpoint.path,
            mode: 'RANDOM',
            latencyMs: 0,
            statusCode: 200
          }))
        });
      }

      const created = await prisma.mockApi.findUnique({
        where: { id: mockApi.id },
        include: { endpoints: true }
      });

      res.status(201).json(formatMockApi(created!));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || 'Failed to create mock API' });
    }
  });

  router.get('/:id', async (req, res) => {
    const mockApi = await prisma.mockApi.findUnique({
      where: { id: req.params.id },
      include: { endpoints: true }
    });
    if (!mockApi) {
      return res.status(404).json({ error: 'Mock API not found' });
    }
    res.json(formatMockApi(mockApi));
  });
  app.use('/api/mock-apis', router);

  app.get('/api/projects/:projectId/mock-apis', async (req, res) => {
    const mockApis = await prisma.mockApi.findMany({
      where: { projectId: req.params.projectId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(mockApis.map(formatMockApi));
  });
}

function formatMockApi(mockApi: any) {
  return {
    ...mockApi,
    baseUrl: `${config.mockBaseUrl}${mockApi.basePath}`
  };
}
