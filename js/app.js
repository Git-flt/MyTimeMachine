const KEY_WALL = 'mtm_wall_v1';
const KEY_CHAT = 'mtm_chat_v1';
const KEY_LAST_POST = 'mtm_last_post_at';
const KEY_LAST_CHAT = 'mtm_last_chat_at';
const RATE_LIMIT_MS = 8000;

function fmt(ts) {
  return new Date(ts).toLocaleString('zh-CN', { hour12: false });
}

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

function el(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html.trim();
  return tmp.firstChild;
}

function renderTimeline() {
  const box = document.getElementById('timelineList');
  box.innerHTML = '';
  window.MTM_SEED.timeline.forEach(item => {
    box.appendChild(el(`
      <article class="card">
        <div class="thumb">${item.year}</div>
        <h4>${item.title}</h4>
        <p>${item.text}</p>
      </article>
    `));
  });
}

function renderStories() {
  const box = document.getElementById('storyList');
  box.innerHTML = '';
  window.MTM_SEED.stories.forEach(item => {
    box.appendChild(el(`
      <article class="card">
        <h4>${item.title}</h4>
        <p>${item.summary}</p>
      </article>
    `));
  });
}

function renderWall(list) {
  const box = document.getElementById('wallList');
  box.innerHTML = '';
  list.slice().reverse().forEach(item => {
    box.appendChild(el(`
      <div class="wall-item">
        <div class="meta">${item.author} · ${fmt(item.at)}</div>
        <div>${item.text}</div>
      </div>
    `));
  });
}

function renderChat(list) {
  const box = document.getElementById('chatList');
  box.innerHTML = '';
  list.slice().reverse().forEach(item => {
    box.appendChild(el(`
      <li class="chat-item">
        <div class="meta">${item.name} · ${fmt(item.at)}</div>
        <div>${item.msg}</div>
      </li>
    `));
  });
}

function bindWall() {
  const form = document.getElementById('wallForm');
  const authorInput = document.getElementById('wallAuthor');
  const textInput = document.getElementById('wallText');
  let list = load(KEY_WALL, window.MTM_SEED.wall);
  renderWall(list);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const author = safeText(authorInput.value);
    const text = safeText(textInput.value);
    if (!author || !text) return;
    const gate = canPost(KEY_LAST_POST);
    if (!gate.ok) { alert(`发帖太快了，请 ${gate.wait}s 后再试`); return; }
    list.push({ author, text, at: Date.now() });
    save(KEY_WALL, list);
    renderWall(list);
    textInput.value = '';
  });
}

function bindChat() {
  const form = document.getElementById('chatForm');
  const nameInput = document.getElementById('chatName');
  const msgInput = document.getElementById('chatMsg');
  let list = load(KEY_CHAT, window.MTM_SEED.chat);
  renderChat(list);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = safeText(nameInput.value);
    const msg = safeText(msgInput.value);
    if (!name || !msg) return;
    const gate = canPost(KEY_LAST_CHAT);
    if (!gate.ok) { alert(`发言太快了，请 ${gate.wait}s 后再试`); return; }
    list.push({ name, msg, at: Date.now() });
    save(KEY_CHAT, list);
    renderChat(list);
    msgInput.value = '';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderTimeline();
  renderStories();
  bindWall();
  bindChat();
  bindDecades();
  bindShareLinks();
  bindTheme();
});


function bindDecades() {
  const panel = document.getElementById('decadePanel');
  const buttons = Array.from(document.querySelectorAll('.decade-btn'));
  if (!panel || buttons.length === 0) return;

  const render = key => {
    const item = window.MTM_SEED.decades[key];
    if (!item) return;
    panel.innerHTML = `<h4>${item.title}</h4><p>${item.text}</p>`;
    buttons.forEach(btn => btn.classList.toggle('active', btn.dataset.decade === key));
  };

  buttons.forEach(btn => btn.addEventListener('click', () => render(btn.dataset.decade)));
  render('90s');
}

function bindShareLinks() {
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent('MyTimeMachine · 文化怀旧实验场');
  const x = document.getElementById('shareX');
  const reddit = document.getElementById('shareReddit');
  const wx = document.getElementById('shareWeChat');
  const linkedin = document.getElementById('shareLinkedIn');
  if (x) x.href = `https://x.com/intent/tweet?url=${url}&text=${title}`;
  if (reddit) reddit.href = `https://www.reddit.com/submit?url=${url}&title=${title}`;
  if (wx) wx.href = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${url}`;
  if (linkedin) linkedin.href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
}


function canPost(key) {
  const now = Date.now();
  const last = Number(localStorage.getItem(key) || 0);
  if (now - last < RATE_LIMIT_MS) {
    return { ok: false, wait: Math.ceil((RATE_LIMIT_MS - (now - last)) / 1000) };
  }
  localStorage.setItem(key, String(now));
  return { ok: true, wait: 0 };
}

function safeText(input) {
  return input.replace(/[<>]/g, '').trim();
}


function bindTheme() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const KEY = 'mtm_theme';
  const apply = mode => {
    document.body.classList.toggle('dark', mode === 'dark');
    btn.textContent = mode === 'dark' ? '切换日间' : '切换夜间';
  };
  const saved = localStorage.getItem(KEY) || 'light';
  apply(saved);
  btn.addEventListener('click', () => {
    const next = document.body.classList.contains('dark') ? 'light' : 'dark';
    localStorage.setItem(KEY, next);
    apply(next);
  });
}
