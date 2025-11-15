import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config.js';
import { prisma } from './prisma.js';
import { registerProjectRoutes } from './routes/projects.js';
import { registerMockApiRoutes } from './routes/mockApis.js';
import { registerEndpointRoutes } from './routes/endpointMocks.js';
import { registerMockRuntime } from './routes/mockRuntime.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

registerProjectRoutes(app);
registerMockApiRoutes(app);
registerEndpointRoutes(app);
registerMockRuntime(app);

app.get('/healthz', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(config.port, () => {
  console.log(`API listening on port ${config.port}`);
  console.log(`Mock base URL: ${config.mockBaseUrl}`);
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
