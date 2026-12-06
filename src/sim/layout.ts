import { config } from "./config";
import type { Piece, RunState } from "./types";

export function freshRun(best: number, width: number, height: number): RunState {
  return {
    x: width * 0.5,
    pieces: [],
    fall: null,
    score: 0,
    best,
    phase: "ready",
    lean: 0,
    reason: "",
    spawnIn: 0,
    width,
    height,
    missed: false,
    grace: 0,
    elapsed: 0,
    won: false,
    hintLeft: 0,
    flash: 0,
  };
}

export function resetRun(state: RunState): void {
  writeRun(state, freshRun(state.best, state.width, state.height));
}

export function beginRun(state: RunState): void {
  resetRun(state);
  state.phase = "play";
  state.grace = config.game.graceMs / 1000;
  state.spawnIn = config.game.firstDelayMs / 1000;
  state.hintLeft = config.game.hintMs / 1000;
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
  const ratio = config.game.catchPct / 100;
  const minTop = Math.min(config.game.catchMax, state.height * ratio);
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

function writeRun(state: RunState, next: RunState): void {
  state.x = next.x;
  state.pieces = next.pieces;
  state.fall = next.fall;
  state.score = next.score;
  state.best = next.best;
  state.phase = next.phase;
  state.lean = next.lean;
  state.reason = next.reason;
  state.spawnIn = next.spawnIn;
  state.width = next.width;
  state.height = next.height;
  state.missed = next.missed;
  state.grace = next.grace;
  state.elapsed = next.elapsed;
  state.won = next.won;
  state.hintLeft = next.hintLeft;
  state.flash = next.flash;
}
