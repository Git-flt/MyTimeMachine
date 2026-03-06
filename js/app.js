const KEY_WALL = 'mtm_wall_v1';
const KEY_CHAT = 'mtm_chat_v1';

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
    const author = authorInput.value.trim();
    const text = textInput.value.trim();
    if (!author || !text) return;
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
    const name = nameInput.value.trim();
    const msg = msgInput.value.trim();
    if (!name || !msg) return;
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
});
