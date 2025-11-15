import express from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';

const createProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional()
});

export function registerProjectRoutes(app: express.Application) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const parseResult = createProjectSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: parseResult.error.flatten() });
    }

    const project = await prisma.project.create({
      data: {
        name: parseResult.data.name,
        description: parseResult.data.description
      }
    });

    res.status(201).json(project);
  });

  router.get('/', async (_req, res) => {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects);
  });

  router.get('/:id', async (req, res) => {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: { mockApis: { orderBy: { createdAt: 'desc' } } }
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(project);
  });

  app.use('/api/projects', router);
}
