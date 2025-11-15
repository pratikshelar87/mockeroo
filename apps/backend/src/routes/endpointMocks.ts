import express from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';

const updateEndpointSchema = z.object({
  mode: z.enum(['FIXED', 'RANDOM', 'ERROR']).optional(),
  status_code: z.number().int().min(100).max(599).optional(),
  response_body: z.any().optional(),
  error_body: z.any().optional(),
  latency_ms: z.number().int().min(0).max(60000).optional()
});

export function registerEndpointRoutes(app: express.Application) {
  const router = express.Router();

  router.patch('/:id', async (req, res) => {
    const parsed = updateEndpointSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    const updateData: any = {};
    if (parsed.data.mode) updateData.mode = parsed.data.mode;
    if (parsed.data.status_code !== undefined) updateData.statusCode = parsed.data.status_code;
    if (parsed.data.response_body !== undefined) updateData.responseBody = parsed.data.response_body;
    if (parsed.data.error_body !== undefined) updateData.errorBody = parsed.data.error_body;
    if (parsed.data.latency_ms !== undefined) updateData.latencyMs = parsed.data.latency_ms;

    const endpoint = await prisma.endpointMock.update({
      where: { id: req.params.id },
      data: updateData
    });

    res.json(endpoint);
  });

  app.use('/api/endpoint-mocks', router);
}
