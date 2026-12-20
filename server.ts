import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { getStreakSnapshotForUser, recordStudyDayForUser } from './src/db/streak.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env['PORT'] || 3000);

  app.use(express.json());

  // Study Streak API Routes (protected via Firebase ID token verification)
  app.get('/api/streak', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const snapshot = await getStreakSnapshotForUser(uid, email);
      res.json(snapshot);
    } catch (error: unknown) {
      console.error('Failed to fetch study streak:', error);
      const message =
        error instanceof Error ? error.message : 'Không thể tải dữ liệu chuỗi ngày học.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/streak/record', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const result = await recordStudyDayForUser(uid, email);
      res.json(result);
    } catch (error: unknown) {
      console.error('Failed to record study day:', error);
      const message = error instanceof Error ? error.message : 'Không thể ghi nhận ngày học.';
      res.status(500).json({ error: message });
    }
  });

  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
