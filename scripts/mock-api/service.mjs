function sanitize(s) {
  return String(s || '').replace(/[<>]/g, '').trim();
}

function validationError(message = '字段校验失败') {
  const err = new Error(message);
  err.statusCode = 400;
  err.code = 'VALIDATION_ERROR';
  throw err;
}

export function createApiService({ store, limiter }) {
  return {
    listWall() {
      return store.listWall();
    },
    async addWall({ author, text, clientKey }) {
      const gate = limiter.check(`${clientKey}:wall`);
      if (!gate.ok) {
        const err = new Error('发帖太快了，请稍后再试');
        err.statusCode = 429;
        err.code = 'RATE_LIMITED';
        err.retryAfterMs = gate.retryAfterMs;
        throw err;
      }

      const safeAuthor = sanitize(author);
      const safeText = sanitize(text);
      if (!safeAuthor || safeAuthor.length > 20) validationError();
      if (!safeText || safeText.length > 280) validationError();

      return await store.addWall({ author: safeAuthor, text: safeText, at: Date.now() });
    },
    listChat() {
      return store.listChat();
    },
    async addChat({ name, msg, clientKey }) {
      const gate = limiter.check(`${clientKey}:chat`);
      if (!gate.ok) {
        const err = new Error('发言太快了，请稍后再试');
        err.statusCode = 429;
        err.code = 'RATE_LIMITED';
        err.retryAfterMs = gate.retryAfterMs;
        throw err;
      }

      const safeName = sanitize(name);
      const safeMsg = sanitize(msg);
      if (!safeName || safeName.length > 20) validationError();
      if (!safeMsg || safeMsg.length > 200) validationError();

      return await store.addChat({ name: safeName, msg: safeMsg, at: Date.now() });
    }
  };
}
