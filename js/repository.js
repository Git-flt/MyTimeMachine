(function () {
  const KEY_WALL = 'mtm_wall_v1';
  const KEY_CHAT = 'mtm_chat_v1';

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  const localRepo = {
    async getWall() {
      return load(KEY_WALL, window.MTM_SEED.wall);
    },
    async addWall(item) {
      const list = load(KEY_WALL, window.MTM_SEED.wall);
      const next = { ...item, at: Date.now() };
      list.push(next);
      save(KEY_WALL, list);
      return next;
    },
    async getChat() {
      return load(KEY_CHAT, window.MTM_SEED.chat);
    },
    async addChat(item) {
      const list = load(KEY_CHAT, window.MTM_SEED.chat);
      const next = { ...item, at: Date.now() };
      list.push(next);
      save(KEY_CHAT, list);
      return next;
    }
  };

  const memoryStore = {
    wall: clone(window.MTM_SEED.wall || []),
    chat: clone(window.MTM_SEED.chat || [])
  };

  const mockApiRepo = {
    async getWall() {
      return clone(memoryStore.wall);
    },
    async addWall(item) {
      const next = { ...item, at: Date.now() };
      memoryStore.wall.push(next);
      return clone(next);
    },
    async getChat() {
      return clone(memoryStore.chat);
    },
    async addChat(item) {
      const next = { ...item, at: Date.now() };
      memoryStore.chat.push(next);
      return clone(next);
    }
  };

  async function readJson(resp) {
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const msg = data?.error?.message || 'request failed';
      throw new Error(msg);
    }
    return data;
  }

  const API_BASE = (window.MTM_API_BASE || '').replace(/\/$/, '');
  function apiUrl(path) {
    if (!API_BASE) return path;
    return `${API_BASE}${path}`;
  }

  const mockApiHttpRepo = {
    async getWall() {
      const data = await readJson(await fetch(apiUrl('/api/wall')));
      return data.items || [];
    },
    async addWall(item) {
      const data = await readJson(await fetch(apiUrl('/api/wall'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      }));
      return data.item;
    },
    async getChat() {
      const data = await readJson(await fetch(apiUrl('/api/chat')));
      return data.items || [];
    },
    async addChat(item) {
      const data = await readJson(await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      }));
      return data.item;
    }
  };

  function detectSource() {
    if (window.MTM_DATA_SOURCE) return window.MTM_DATA_SOURCE;
    try {
      const q = new URLSearchParams(window.location.search).get('source');
      if (q) return q;
    } catch (_) {}
    try {
      const s = localStorage.getItem('mtm_data_source');
      if (s) return s;
    } catch (_) {}
    return 'local';
  }

  const source = detectSource();
  if (source === 'mock-api-http') {
    window.MTM_REPO = mockApiHttpRepo;
  } else if (source === 'mock-api') {
    window.MTM_REPO = mockApiRepo;
  } else {
    window.MTM_REPO = localRepo;
  }
})();
