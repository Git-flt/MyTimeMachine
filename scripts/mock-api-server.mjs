import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';

const ROOT = process.cwd();
const PORT = Number(process.env.PORT || process.argv[2] || 8091);
const RATE_LIMIT_MS = 8000;

const store = {
  wall: [],
  chat: []
};
const rateLimitMap = new Map();

function sanitize(s) {
  return String(s || '').replace(/[<>]/g, '').trim();
}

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

function rateLimit(req, channel) {
  const ip = req.socket.remoteAddress || 'unknown';
  const key = `${ip}:${channel}`;
  const now = Date.now();
  const last = rateLimitMap.get(key) || 0;
  if (now - last < RATE_LIMIT_MS) {
    return { ok: false, retryAfterMs: RATE_LIMIT_MS - (now - last) };
  }
  rateLimitMap.set(key, now);
  return { ok: true, retryAfterMs: 0 };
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

    if (u.pathname === '/api/wall' && req.method === 'GET') {
      return json(res, 200, { items: store.wall });
    }

    if (u.pathname === '/api/chat' && req.method === 'GET') {
      return json(res, 200, { items: store.chat });
    }

    if (u.pathname === '/api/wall' && req.method === 'POST') {
      const gate = rateLimit(req, 'wall');
      if (!gate.ok) {
        return json(res, 429, { error: { code: 'RATE_LIMITED', message: '发帖太快了，请稍后再试', retryAfterMs: gate.retryAfterMs } });
      }
      const body = await readBody(req);
      const author = sanitize(body.author);
      const text = sanitize(body.text);
      if (!author || author.length > 20 || !text || text.length > 280) {
        return json(res, 400, { error: { code: 'VALIDATION_ERROR', message: '字段校验失败' } });
      }
      const item = { author, text, at: Date.now() };
      store.wall.push(item);
      return json(res, 201, { item });
    }

    if (u.pathname === '/api/chat' && req.method === 'POST') {
      const gate = rateLimit(req, 'chat');
      if (!gate.ok) {
        return json(res, 429, { error: { code: 'RATE_LIMITED', message: '发言太快了，请稍后再试', retryAfterMs: gate.retryAfterMs } });
      }
      const body = await readBody(req);
      const name = sanitize(body.name);
      const msg = sanitize(body.msg);
      if (!name || name.length > 20 || !msg || msg.length > 200) {
        return json(res, 400, { error: { code: 'VALIDATION_ERROR', message: '字段校验失败' } });
      }
      const item = { name, msg, at: Date.now() };
      store.chat.push(item);
      return json(res, 201, { item });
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
    json(res, 500, { error: { code: 'INTERNAL_ERROR', message: e.message } });
  }
});

server.listen(PORT, () => {
  console.log(`[mock-api-server] http://127.0.0.1:${PORT}`);
});
