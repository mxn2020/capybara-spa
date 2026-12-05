import { SAVE_VERSION } from "./types";

const KEY = "capybara-spa";

interface SaveBlob {
  version: number;
  best: number;
}

let memoryBest = 0;

export function loadBest(): number {
  const data = read();
  memoryBest = data ? data.best : 0;
  return memoryBest;
}

export function noteBest(value: number): void {
  const next = Math.max(0, Math.floor(value));
  if (next <= memoryBest) {
    return;
  }
  memoryBest = next;
  flushSave();
}

export function flushSave(): void {
  try {
    const blob: SaveBlob = { version: SAVE_VERSION, best: memoryBest };
    localStorage.setItem(KEY, JSON.stringify(blob));
  } catch {
    return;
  }
}

function read(): SaveBlob | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw) as Partial<SaveBlob>;
    if (data.version !== SAVE_VERSION) {
      return null;
    }
    if (typeof data.best !== "number" || !Number.isFinite(data.best)) {
      return null;
    }
    return { version: SAVE_VERSION, best: Math.max(0, Math.floor(data.best)) };
  } catch {
    return null;
  }
}
