import express from 'express';
import cors from 'cors';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api', apiRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'HandyLink Monolith API', mode: isProd ? 'production' : 'development', timestamp: new Date() });
});

if (isProd) {
  // Serve Production Build Files
  const distPath = path.join(__dirname, '../../dist');
  app.use(express.static(distPath));

  app.get('{*splat}', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'), (err) => {
        if (err) {
          res.status(200).send('HandyLink API Server Running.');
        }
      });
    }
  });
} else {
  // Single-Server Development Mode using Vite Middleware on single HTTP server
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { 
      middlewareMode: true,
      hmr: { server }
    },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` HandyLink Monolith running at http://localhost:${PORT}`);
  console.log(` API Endpoint: http://localhost:${PORT}/api`);
  console.log(` Mode: ${isProd ? 'Production (Static Build)' : 'Development (Vite Middleware HMR)'}`);
  console.log(`=======================================================`);
});

export default app;
