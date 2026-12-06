import { config } from "./config";
import type { ItemKind } from "./config";
import { catchTop, leanOf } from "./layout";
import type { FallItem, Intent, RunState } from "./types";

export function stepRun(state: RunState, intent: Intent, dt: number): void {
  if (state.phase !== "play") {
    return;
  }
  state.elapsed += dt;
  if (state.grace > 0) {
    state.grace = Math.max(0, state.grace - dt);
  }
  if (state.flash > 0) {
    state.flash = Math.max(0, state.flash - dt);
  }
  slide(state, intent, dt);
  if (!state.fall) {
    state.spawnIn -= dt;
    if (state.spawnIn <= 0) {
      state.fall = spawn(state);
    }
    guardLean(state);
    return;
  }
  state.fall.y += fallSpeed(state) * dt;
  const top = catchTop(state);
  if (state.fall.y + state.fall.height * 0.5 >= top) {
    land(state, top);
  }
  guardLean(state);
}

export function aimFor(state: RunState): number {
  const surface = topSurface(state);
  const item = state.fall;
  if (!item) {
    return state.x;
  }
  return item.x - surface.offset;
}

function fallSpeed(state: RunState): number {
  const raw = config.game.fallSpeed + state.score * config.game.fallGain;
  return Math.min(config.game.fallCap, raw);
}

function slide(state: RunState, intent: Intent, dt: number): void {
  const speed = config.game.moveSpeed;
  let dir = 0;
  if (intent.left) {
    dir -= 1;
  }
  if (intent.right) {
    dir += 1;
  }
  if (intent.left || intent.right) {
    state.x += dir * speed * dt;
  } else if (intent.aimX !== null) {
    const delta = intent.aimX - state.x;
    const step = speed * dt;
    if (Math.abs(delta) <= step) {
      state.x = intent.aimX;
    } else {
      state.x += delta > 0 ? step : -step;
    }
  }
  clampX(state);
}

function clampX(state: RunState): void {
  const margin = Math.min(config.game.margin, state.width * 0.2);
  const minX = margin;
  const maxX = Math.max(minX, state.width - margin);
  state.x = Math.min(maxX, Math.max(minX, state.x));
}

function spawn(state: RunState): FallItem {
  const kind = pickKind();
  const spec = config.game.kinds[kind];
  const half = spec.width * 0.5;
  const travel = Math.max(1, catchTop(state) + spec.height);
  const time = travel / fallSpeed(state);
  const reach = config.game.moveSpeed * time * reachPct(state);
  let left = Math.max(half + 8, state.x - reach);
  let right = Math.min(state.width - half - 8, state.x + reach);
  if (left > right) {
    const mid = Math.min(state.width - half - 8, Math.max(half + 8, state.x));
    left = mid;
    right = mid;
  }
  return {
    kind,
    x: left + Math.random() * Math.max(0, right - left),
    y: -spec.height,
    width: spec.width,
    height: spec.height,
    weight: spec.weight,
  };
}

function reachPct(state: RunState): number {
  const pct = state.score < config.game.easyPieces ? config.game.easyReachPct : config.game.reachPct;
  return pct / 100;
}

function land(state: RunState, top: number): void {
  const item = state.fall;
  if (!item) {
    return;
  }
  item.y = top - item.height * 0.5;
  const surface = topSurface(state);
  const center = state.x + surface.offset;
  const overlap = overlapWidth(item.x, item.width, center, surface.width);
  const ratio = item.width <= 0 ? 0 : overlap / item.width;
  if (ratio < config.game.minOverlapPct / 100) {
    // A miss during grace drops the item instead of ending the soak.
    if (state.grace > 0) {
      state.fall = null;
      state.missed = false;
      state.spawnIn = config.game.spawnGapMs / 1000;
      return;
    }
    endRun(state, config.texts.badCatch, true);
    return;
  }
  state.fall = null;
  state.missed = false;
  state.flash = 0.25;
  state.pieces.push({
    kind: item.kind,
    offset: item.x - state.x,
    width: item.width,
    height: item.height,
    weight: item.weight,
  });
  state.score = state.pieces.length;
  if (state.score > state.best) {
    state.best = state.score;
  }
  state.lean = leanOf(state.pieces);
  const inTime = state.elapsed <= config.game.winSeconds;
  if (!state.won && state.score >= config.game.winHeight && inTime) {
    state.won = true;
  }
  state.spawnIn = config.game.spawnGapMs / 1000;
}

function guardLean(state: RunState): void {
  if (state.phase !== "play" || state.grace > 0) {
    return;
  }
  if (Math.abs(state.lean) > config.game.leanLimit) {
    endRun(state, config.texts.tooLean, false);
  }
}

function endRun(state: RunState, reason: string, missed: boolean): void {
  state.phase = "over";
  state.missed = missed;
  state.reason = reason;
  if (state.score > state.best) {
    state.best = state.score;
  }
}

function topSurface(state: RunState): { offset: number; width: number } {
  const top = state.pieces[state.pieces.length - 1];
  if (!top) {
    return { offset: 0, width: config.game.headWidth };
  }
  return { offset: top.offset, width: top.width };
}

function overlapWidth(ax: number, aw: number, bx: number, bw: number): number {
  const left = Math.max(ax - aw * 0.5, bx - bw * 0.5);
  const right = Math.min(ax + aw * 0.5, bx + bw * 0.5);
  return Math.max(0, right - left);
}

function pickKind(): ItemKind {
  const names = Object.keys(config.game.kinds) as ItemKind[];
  const index = Math.floor(Math.random() * names.length);
  return names[index] ?? "stone";
}
