export function createMemoryStore(seed = {}) {
  const state = {
    wall: Array.isArray(seed.wall) ? [...seed.wall] : [],
    chat: Array.isArray(seed.chat) ? [...seed.chat] : []
  };

  return {
    listWall() { return [...state.wall]; },
    addWall(item) { state.wall.push(item); return item; },
    listChat() { return [...state.chat]; },
    addChat(item) { state.chat.push(item); return item; }
  };
}
