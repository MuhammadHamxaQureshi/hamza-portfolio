import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './server/routes/api';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS middleware for external third-party website integrations
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-organization-id, x-site-id, x-visitor-id');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Veyrivo PersonalizeAI Engine',
      tagline: 'Helping Businesses Know What Customers Want.',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  });

  // Serve 1-Line CDN SDK Script
  const sdkHandler = (req: express.Request, res: express.Response) => {
    const sdkPath = path.join(process.cwd(), 'server', 'public', 'sdk.js');
    if (fs.existsSync(sdkPath)) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.sendFile(sdkPath);
    }
    res.status(404).send('// Veyrivo SDK not found');
  };

  app.get('/cdn/personalize/v1/sdk.js', sdkHandler);
  app.get('/personalize/v1/sdk.js', sdkHandler);
  app.get('/sdk.js', sdkHandler);
  app.get('/personalize.js', sdkHandler);

  // Mount API Router under /api/v1 as specified
  app.use('/api/v1', apiRouter);
  // Also alias under /api for backwards compatibility
  app.use('/api', apiRouter);

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Veyrivo PersonalizeAI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
