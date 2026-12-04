import express from 'express';
import { api } from './routes/api.js';
import { prisma } from './models/database.js';

export function createApp({ router = api } = {}) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.get('/api/health', (_req, res) => res.json({ data: { status: 'ok' } }));
  app.use('/api', router);
  app.use((req, res) => res.status(404).json({ error: { message: 'Endpoint não encontrado.' } }));
  app.use((error, _req, res, _next) => {
  const status = error.status ?? (error.code === 'P2002' ? 409 : error.type === 'entity.parse.failed' ? 400 : 500);
  if (status >= 500) console.error(error);
  res.status(status).json({ error: { message: status >= 500 ? 'Erro interno do servidor.' : error.message } });
  });
  return app;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const app = createApp();
  const port = Number(process.env.PORT) || 3000;
  const server = app.listen(port, () => console.log(`API disponível em http://localhost:${port}/api`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => {
    server.close(); await prisma.$disconnect(); process.exit(0);
  });
}
