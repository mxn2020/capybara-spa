import { config } from "../sim/config";
import type { RunState } from "../sim/types";
import { isMuted, setMuted, sfx } from "../audio/audio";
import { setPad } from "./pads";

let restart = (): void => {};
let begin = (): void => {};
let hintTimer = 0;
export function onRestart(fn: () => void): void { restart = fn; }
export function onStart(fn: () => void): void { begin = fn; }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = ""): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export function mountHud(): void {
  const top = must("#top"), bar = must("#bar"), panel = must("#panel"), start = must("#start");
  must("#hint").textContent = config.texts.hint;
  const lean = el("span"); lean.id = "lean"; lean.title = config.texts.leanTip;
  const gauge = el("i", "gauge"); gauge.append(el("b", "mark"));
  lean.append(el("em", "", config.texts.lean), gauge);
  const mute = el("button", "mute"); mute.type = "button";
  const paintMute = (): void => { mute.textContent = isMuted() ? "♪̸" : "♪"; mute.setAttribute("aria-label", isMuted() ? config.texts.soundOff : config.texts.soundOn); };
  mute.addEventListener("click", () => { setMuted(!isMuted()); paintMute(); sfx.click(); }); paintMute();
  top.append(el("span", "score"), el("span", "best"), lean, mute);
  bar.append(holdButton(config.texts.left, "left"), holdButton(config.texts.right, "right"));
  const again = el("button", "", config.texts.again); again.type = "button"; again.addEventListener("click", () => restart());
  panel.append(el("h2", "result-title", config.texts.result), el("p", "result-copy"), again);
  const go = el("button", "go", config.texts.start); go.type = "button"; go.addEventListener("click", () => begin());
  start.append(el("h2", "", config.texts.title), el("ol", "steps"), go);
  const steps = start.querySelector(".steps")!;
  for (const k of ["step1", "step2", "step3"] as const) steps.append(el("li", "", config.texts[k]));
}

/** Show the how-to pill for about 5 seconds after play starts. */
export function flashHint(): void {
  const hint = must("#hint"); hint.hidden = false; clearTimeout(hintTimer); hintTimer = window.setTimeout(() => { hint.hidden = true; }, 5000);
}

export function paintHud(state: RunState, waiting: boolean): void {
  set("#top .score", `${config.texts.score} ${state.score}`); set("#top .best", `${config.texts.best} ${state.best}`);
  const shown = state.lean, lim = config.game.leanLimit, mark = document.querySelector<HTMLElement>("#lean .mark");
  if (mark) mark.style.left = `${50 + Math.max(-1, Math.min(1, shown / lim)) * 50}%`;
  document.querySelector("#lean")?.classList.toggle("flash", Math.abs(shown) > lim * 0.72);
  must("#start").hidden = !waiting; must("#panel").hidden = !state.over; must("#top").hidden = waiting;
  if (state.over) { const c = document.querySelector("#panel .result-copy"); if (c) c.textContent = `${state.reason} ${config.texts.score} ${state.score}. ${config.texts.best} ${state.best}.`; }
}

function set(sel: string, text: string): void { const n = document.querySelector(sel); if (n && n.textContent !== text) n.textContent = text; }
function must(id: string): HTMLElement { const n = document.querySelector(id); if (!(n instanceof HTMLElement)) throw new Error(`Missing ${id}`); return n; }

function holdButton(label: string, side: "left" | "right"): HTMLButtonElement {
  const b = el("button", "", label); b.type = "button";
  b.addEventListener("pointerdown", (e: PointerEvent) => { e.preventDefault(); b.setPointerCapture(e.pointerId); setPad(side, true); });
  const up = (): void => setPad(side, false); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
  return b;
}
