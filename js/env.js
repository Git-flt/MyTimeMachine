(function () {
  // 优先级：显式全局变量 > query 参数 > 默认空（同域 /api）
  if (typeof window.MTM_API_BASE === 'string') return;

  let fromQuery = '';
  try {
    const q = new URLSearchParams(window.location.search).get('apiBase');
    if (q) fromQuery = q.trim();
  } catch (_) {}

  window.MTM_API_BASE = fromQuery || '';
})();
