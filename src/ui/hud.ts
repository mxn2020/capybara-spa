import { config } from "../sim/config";
import type { RunState } from "../sim/types";
import { setPad } from "./pads";
import { mountCards, paintCards } from "./cards";

export function mountHud(): void {
  const top = must("#top");
  const hint = must("#hint");
  const bar = must("#bar");
  hint.textContent = config.texts.hint;
  const score = document.createElement("span");
  score.id = "score";
  const best = document.createElement("span");
  best.id = "best";
  top.append(score, best, leanBox());
  bar.append(holdButton(config.texts.left, "left"), holdButton(config.texts.right, "right"));
  mountCards();
}

export function paintHud(state: RunState): void {
  const score = document.querySelector("#score");
  const best = document.querySelector("#best");
  const hint = document.querySelector("#hint");
  const value = document.querySelector("#lean-value");
  const mark = document.querySelector("#lean-mark");
  const box = document.querySelector("#lean-box");
  if (score instanceof HTMLElement) {
    score.textContent = `${config.texts.score} ${state.score}`;
  }
  if (best instanceof HTMLElement) {
    best.textContent = `${config.texts.best} ${state.best}`;
  }
  const shown = Math.abs(state.lean);
  if (value instanceof HTMLElement) {
    value.textContent = `${Math.round(shown)}`;
  }
  if (mark instanceof HTMLElement) {
    const limit = Math.max(1, config.game.leanLimit);
    const ratio = (state.lean + limit) / (limit * 2);
    const pct = Math.max(0, Math.min(1, ratio)) * 100;
    mark.style.left = `${pct}%`;
  }
  if (box instanceof HTMLElement) {
    box.classList.toggle("flash", shown > config.game.leanLimit * 0.72);
  }
  if (hint instanceof HTMLElement) {
    hint.hidden = state.phase !== "play" || state.hintLeft <= 0;
  }
  const height = `${config.texts.score} ${state.score}.`;
  const bestText = `${config.texts.best} ${state.best}.`;
  paintCards(state.phase, `${state.reason} ${height} ${bestText}`);
}

function leanBox(): HTMLElement {
  const box = document.createElement("div");
  box.id = "lean-box";
  const row = document.createElement("div");
  row.id = "lean-row";
  const name = document.createElement("span");
  name.id = "lean-name";
  name.textContent = config.texts.lean;
  const value = document.createElement("strong");
  value.id = "lean-value";
  value.textContent = "0";
  const gauge = document.createElement("div");
  gauge.id = "lean-gauge";
  const mark = document.createElement("i");
  mark.id = "lean-mark";
  gauge.append(mark);
  row.append(name, value, gauge);
  const copy = document.createElement("p");
  copy.id = "lean-copy";
  copy.textContent = config.texts.leanCopy;
  box.append(row, copy);
  return box;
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
  button.addEventListener("lostpointercapture", up);
  return button;
}
