/**
 * server/proxy.js â€” Express backend for the WeatherAI Dashboard
 *
 * Two responsibilities:
 *   1. API proxy  â€” GET /api/*  forwards to api.weather-ai.co server-side
 *                   (avoids CORS since the upstream API has no CORS headers)
 *   2. Static serving (production only) â€” serves the Vite-built React app
 *                   from ./public when NODE_ENV=production
 *
 * Development flow:
 *   Terminal 1 â†’ node server/proxy.js          (port 3000)
 *   Terminal 2 â†’ cd client && npm run dev      (port 5173, proxies /api â†’ :3000)
 *
 * Production flow:
 *   cd client && npm run build                 (outputs to server/public/)
 *   NODE_ENV=production node server/proxy.js   (port 3000, serves everything)
 */

import express              from 'express';
import fetch                from 'node-fetch';
import { fileURLToPath }    from 'url';
import { dirname, join }    from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app       = express();
const PORT      = process.env.PORT ?? 3000;
const WAI_BASE  = 'https://api.weather-ai.co/v1';
const IS_PROD   = process.env.NODE_ENV === 'production';

// â”€â”€ CORS (development only) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// In production, React is served from the same origin â€” no CORS needed.
if (!IS_PROD) {
  const DEV_ORIGINS = [
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    'http://127.0.0.1:5500',   // VS Code Live Server fallback
    'http://localhost:5500',
    'null',                     // file:// origin
  ];

  app.use((req, res, next) => {
    const origin = req.headers.origin ?? '';
    if (DEV_ORIGINS.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin',  origin);
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'x-api-key');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
}

// â”€â”€ API proxy â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.get('/api/*', async (req, res) => {
  const apiPath = req.path.replace(/^\/api/, '');

  const apiKey = req.headers['x-api-key'];
  if (!apiKey || !apiKey.startsWith('wai_')) {
    return res.status(401).json({ error: 'Missing or invalid x-api-key header.' });
  }

  const upstream = new URL(`${WAI_BASE}${apiPath}`);
  for (const [k, v] of Object.entries(req.query)) {
    upstream.searchParams.set(k, v);
  }

  try {
    const apiRes = await fetch(upstream.toString(), {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const body = await apiRes.text();
    res
      .status(apiRes.status)
      .set('Content-Type', apiRes.headers.get('content-type') ?? 'application/json')
      .send(body);
  } catch (err) {
    console.error('[proxy] upstream error:', err.message);
    res.status(502).json({ error: 'Proxy could not reach the WeatherAI API.' });
  }
});

// â”€â”€ Static React build (production) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
if (IS_PROD) {
  const distDir = join(__dirname, 'public');
  app.use(express.static(distDir));
  // SPA fallback â€” serve index.html for any unmatched route
  app.use((_req, res) => res.sendFile(join(distDir, 'index.html')));
}

// â”€â”€ Start â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.listen(PORT, () => {
  console.log(`WeatherAI proxy running  â†’ http://localhost:${PORT}`);
  console.log(`Mode: ${IS_PROD ? 'production (serving React build)' : 'development (Vite dev server expected on :5173)'}`);
  console.log(`Forwarding /api/* to ${WAI_BASE}/*`);
});
