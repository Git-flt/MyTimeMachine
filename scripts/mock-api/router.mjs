export function createApiRouter({ service }) {
  return async function route(req, url, readBody) {
    const clientKey = req.socket.remoteAddress || 'unknown';

    if (url.pathname === '/api/wall' && req.method === 'GET') {
      return { status: 200, body: { items: service.listWall() } };
    }

    if (url.pathname === '/api/chat' && req.method === 'GET') {
      return { status: 200, body: { items: service.listChat() } };
    }

    if (url.pathname === '/api/wall' && req.method === 'POST') {
      const payload = await readBody(req);
      const item = await service.addWall({ ...payload, clientKey });
      return { status: 201, body: { item } };
    }

    if (url.pathname === '/api/chat' && req.method === 'POST') {
      const payload = await readBody(req);
      const item = await service.addChat({ ...payload, clientKey });
      return { status: 201, body: { item } };
    }

    return null;
  };
}
