import fs from 'node:fs';
import path from 'node:path';

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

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

export function createFileStore({ filePath, seed = {}, backupCount = 3 }) {
  const fullPath = path.resolve(filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });

  if (!fs.existsSync(fullPath)) {
    const init = {
      wall: Array.isArray(seed.wall) ? seed.wall : [],
      chat: Array.isArray(seed.chat) ? seed.chat : []
    };
    fs.writeFileSync(fullPath, JSON.stringify(init, null, 2), 'utf8');
  }

  function readState() {
    try {
      const raw = fs.readFileSync(fullPath, 'utf8');
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        wall: Array.isArray(parsed.wall) ? parsed.wall : [],
        chat: Array.isArray(parsed.chat) ? parsed.chat : []
      };
    } catch {
      return { wall: [], chat: [] };
    }
  }


  function rotateBackups() {
    for (let i = backupCount; i >= 1; i--) {
      const src = `${fullPath}.bak.${i}`;
      const dst = `${fullPath}.bak.${i + 1}`;
      if (i === backupCount && fs.existsSync(src)) {
        fs.rmSync(src, { force: true });
      }
      if (fs.existsSync(src)) {
        fs.renameSync(src, dst);
      }
    }
    if (fs.existsSync(fullPath)) {
      fs.copyFileSync(fullPath, `${fullPath}.bak.1`);
    }
  }
  function writeState(state) {
    const tmpPath = `${fullPath}.tmp`;
    rotateBackups();
    fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tmpPath, fullPath);
  }

  let writeQueue = Promise.resolve();

  function enqueueWrite(mutator) {
    writeQueue = writeQueue.then(() => {
      const state = readState();
      const result = mutator(state);
      writeState(state);
      return result;
    });
    return writeQueue;
  }

  return {
    listWall() {
      return clone(readState().wall);
    },
    addWall(item) {
      return enqueueWrite(state => {
        state.wall.push(item);
        return item;
      });
    },
    listChat() {
      return clone(readState().chat);
    },
    addChat(item) {
      return enqueueWrite(state => {
        state.chat.push(item);
        return item;
      });
    }
  };
}
