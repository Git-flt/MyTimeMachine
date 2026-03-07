import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';
import { createMemoryStore, createFileStore } from './mock-api/store.mjs';
import { createRateLimiter } from './mock-api/rate-limit.mjs';
import { createApiService } from './mock-api/service.mjs';
import { createApiRouter } from './mock-api/router.mjs';

const ROOT = process.cwd();
const PORT = Number(process.env.PORT || process.argv[2] || 8091);

const STORE_MODE = process.env.MTM_STORE_MODE || 'memory';
const STORE_FILE = process.env.MTM_STORE_FILE || './data/mock-api-store.json';
const STORE_BACKUP_COUNT = Number(process.env.MTM_STORE_BACKUP_COUNT || 3);

const store = STORE_MODE === 'file'
  ? createFileStore({ filePath: STORE_FILE, backupCount: STORE_BACKUP_COUNT })
  : createMemoryStore();
const limiter = createRateLimiter({ windowMs: 8000 });
const service = createApiService({ store, limiter });
const routeApi = createApiRouter({ service });

function json(res, code, payload) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error('payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.js' || ext === '.mjs') return 'application/javascript; charset=utf-8';
  if (ext === '.json') return 'application/json; charset=utf-8';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  return 'text/plain; charset=utf-8';
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, `http://127.0.0.1:${PORT}`);

    const apiResp = await routeApi(req, u, readBody);
    if (apiResp) {
      return json(res, apiResp.status, apiResp.body);
    }

    let targetPath = u.pathname === '/' ? 'index.html' : u.pathname.replace(/^\/+/, '');
    const resolved = path.normalize(path.join(ROOT, targetPath));
    if (!resolved.startsWith(ROOT)) {
      res.writeHead(403);
      return res.end('forbidden');
    }

    fs.readFile(resolved, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end('not found');
      }
      res.writeHead(200, { 'Content-Type': contentType(resolved) });
      res.end(data);
    });
  } catch (e) {
    const status = e.statusCode || 500;
    const code = e.code || 'INTERNAL_ERROR';
    const body = { error: { code, message: e.message } };
    if (e.retryAfterMs != null) body.error.retryAfterMs = e.retryAfterMs;
    json(res, status, body);
  }
});

server.listen(PORT, () => {
  console.log(`[mock-api-server] http://127.0.0.1:${PORT} mode=${STORE_MODE} backupCount=${STORE_BACKUP_COUNT}`);
});
