import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer as createViteServer} from 'vite';
import {
  createStripeCheckoutSession,
  getHealthPayload,
  getPaymentsConfigPayload,
  resolveRequestOrigin,
  verifyStripeCheckoutSession,
} from './lib/paymentsService';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use((_req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json(getHealthPayload());
  });

  app.get('/api/payments/config', (_req: Request, res: Response) => {
    res.json(getPaymentsConfigPayload());
  });

  app.post('/api/payments/create-checkout-session', async (req: Request, res: Response) => {
    const originFallback = resolveRequestOrigin(
      req.headers as Record<string, string | string[] | undefined>,
      undefined,
      `http://localhost:${PORT}`,
    );
    const result = await createStripeCheckoutSession(req.body, originFallback);
    res.status(result.status).json(result.payload);
  });

  app.get('/api/payments/verify-session', async (req: Request, res: Response) => {
    const sessionId = String(req.query.session_id || '');
    const result = await verifyStripeCheckoutSession(sessionId);
    res.status(result.status).json(result.payload);
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({error: 'NOT_FOUND', message: 'API route not found.'});
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output missing. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VEYORA server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
