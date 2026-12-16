
import type { StateStorage } from 'zustand/middleware';

/** In-memory copy used when the browser refuses localStorage (private mode, quota, policy). */
const memory = new Map<string, string>();

export type StorageHealth = 'ok' | 'memory-only';
let health: StorageHealth = 'ok';
const listeners = new Set<(h: StorageHealth) => void>();

function setHealth(next: StorageHealth) {
  if (health === next) return;
  health = next;
  listeners.forEach((fn) => fn(next));
}

export function getStorageHealth(): StorageHealth {
  return health;
}

export function subscribeStorageHealth(fn: (h: StorageHealth) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      const value = window.localStorage.getItem(name);
      return value !== null ? value : memory.get(name) ?? null;
    } catch {
      setHealth('memory-only');
      return memory.get(name) ?? null;
    }
  },
  setItem: (name, value) => {
    memory.set(name, value);
    try {
      window.localStorage.setItem(name, value);
      setHealth('ok');
    } catch {
      setHealth('memory-only');
    }
  },
  removeItem: (name) => {
    memory.delete(name);
    try {
      window.localStorage.removeItem(name);
    } catch {
      setHealth('memory-only');
    }
  },
};
