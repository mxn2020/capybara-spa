import { config } from "../sim/config";
import type { RunState } from "../sim/types";
import { setPad } from "./pads";

let restart = (): void => {};

export function onRestart(fn: () => void): void {
  restart = fn;
}

export function mountHud(): void {
  const top = must("#top");
  const hint = must("#hint");
  const bar = must("#bar");
  const panel = must("#panel");
  hint.textContent = config.texts.hint;
  const score = document.createElement("span");
  score.id = "score";
  const best = document.createElement("span");
  best.id = "best";
  const lean = document.createElement("span");
  lean.id = "lean";
  top.append(score, best, lean);
  bar.append(holdButton(config.texts.left, "left"), holdButton(config.texts.right, "right"));
  const title = document.createElement("h2");
  title.id = "result-title";
  title.textContent = config.texts.result;
  const copy = document.createElement("p");
  copy.id = "result-copy";
  const again = document.createElement("button");
  again.type = "button";
  again.textContent = config.texts.again;
  again.addEventListener("click", () => {
    restart();
  });
  panel.append(title, copy, again);
}

export function paintHud(state: RunState): void {
  const score = document.querySelector("#score");
  const best = document.querySelector("#best");
  const lean = document.querySelector("#lean");
  const hint = document.querySelector("#hint");
  const panel = document.querySelector("#panel");
  const copy = document.querySelector("#result-copy");
  if (score instanceof HTMLElement) {
    score.textContent = `${config.texts.score} ${state.score}`;
  }
  if (best instanceof HTMLElement) {
    best.textContent = `${config.texts.best} ${state.best}`;
  }
  if (lean instanceof HTMLElement) {
    const shown = Math.abs(state.lean);
    lean.textContent = `${config.texts.lean} ${Math.round(shown)}`;
    lean.classList.toggle("flash", shown > config.game.leanLimit * 0.72);
  }
  if (hint instanceof HTMLElement) {
    hint.hidden = state.score > 0 || state.over;
  }
  if (panel instanceof HTMLElement) {
    panel.hidden = !state.over;
  }
  if (copy instanceof HTMLElement) {
    const height = `${config.texts.score} ${state.score}.`;
    const bestText = `${config.texts.best} ${state.best}.`;
    copy.textContent = `${state.reason} ${height} ${bestText}`;
  }
}

function must(id: string): HTMLElement {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${id}`);
  }
  return node;
}

function holdButton(label: string, side: "left" | "right"): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("pointerdown", (event: PointerEvent) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setPad(side, true);
  });
  const up = (): void => {
    setPad(side, false);
  };
  button.addEventListener("pointerup", up);
  button.addEventListener("pointercancel", up);
  return button;
}
