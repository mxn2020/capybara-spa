import { config } from "./config";
import type { Piece, RunState } from "./types";

export function freshRun(best: number, width: number, height: number): RunState {
  return {
    x: width * 0.5,
    pieces: [],
    fall: null,
    score: 0,
    best,
    over: false,
    lean: 0,
    reason: "",
    spawnIn: config.game.firstDelay,
    width,
    height,
    missed: false,
  };
}

export function resetRun(state: RunState): void {
  const next = freshRun(state.best, state.width, state.height);
  state.x = next.x;
  state.pieces = next.pieces;
  state.fall = next.fall;
  state.score = next.score;
  state.best = next.best;
  state.over = next.over;
  state.lean = next.lean;
  state.reason = next.reason;
  state.spawnIn = next.spawnIn;
  state.width = next.width;
  state.height = next.height;
  state.missed = next.missed;
}

export function stackHeight(pieces: Piece[]): number {
  let total = 0;
  for (const piece of pieces) {
    total += piece.height;
  }
  return total;
}

function footRoom(state: RunState): number {
  return Math.min(config.game.footRoom, Math.max(120, state.height * 0.32));
}

export function headTop(state: RunState): number {
  const base = state.height - footRoom(state);
  const minTop = Math.min(config.game.catchMax, state.height * config.game.catchRatio);
  const naturalCatch = base - stackHeight(state.pieces);
  if (naturalCatch < minTop) {
    return base + (minTop - naturalCatch);
  }
  return base;
}

export function catchTop(state: RunState): number {
  return headTop(state) - stackHeight(state.pieces);
}

export function leanOf(pieces: Piece[]): number {
  let mass = config.game.baseWeight;
  let moment = 0;
  for (const piece of pieces) {
    moment += piece.offset * piece.weight;
    mass += piece.weight;
  }
  if (mass <= 0) {
    return 0;
  }
  return moment / mass;
}
