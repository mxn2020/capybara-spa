import { config } from "../src/sim/config";
import { beginRun, freshRun } from "../src/sim/layout";
import { aimFor, stepRun } from "../src/sim/rules";

const TRIALS = 40;
const DT = 1 / 60;
const REACT = 0.35;

export function report(): string {
  const idle = idleStaysReady();
  const desktop = batch(1280, 720);
  const mobile = batch(390, 844);
  return [
    `idle-ready ${String(idle)}`,
    line("desktop", desktop),
    line("mobile", mobile),
  ].join("\n");
}

function line(name: string, wins: number): string {
  const rate = (wins / TRIALS).toFixed(2);
  return `${name} wins ${wins}/${TRIALS} win rate ${rate}`;
}

function idleStaysReady(): boolean {
  const state = freshRun(0, 1280, 720);
  for (let step = 0; step < 5 / DT; step += 1) {
    stepRun(state, { left: false, right: false, aimX: null }, DT);
  }
  return state.phase === "ready" && state.fall === null && state.score === 0;
}

function batch(width: number, height: number): number {
  let wins = 0;
  for (let trial = 0; trial < TRIALS; trial += 1) {
    if (playOne(width, height)) {
      wins += 1;
    }
  }
  return wins;
}

function playOne(width: number, height: number): boolean {
  const state = freshRun(0, width, height);
  beginRun(state);
  let lag = REACT;
  let aim = state.x;
  const limit = config.game.winSeconds;
  while (state.elapsed < limit && state.phase === "play" && !state.won) {
    lag -= DT;
    if (lag <= 0) {
      aim = state.fall ? aimFor(state) : state.x;
      lag = REACT;
    }
    stepRun(state, { left: false, right: false, aimX: aim }, DT);
  }
  return state.won && state.elapsed <= limit;
}
