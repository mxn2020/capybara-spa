import { config } from "../sim/config";
import type { Phase } from "../sim/types";

let startFn = (): void => {};
let againFn = (): void => {};

export function onStart(fn: () => void): void {
  startFn = fn;
}

export function onAgain(fn: () => void): void {
  againFn = fn;
}

export function mountCards(): void {
  const start = must("#start");
  const panel = must("#panel");
  start.append(heading(config.texts.startTitle), steps(), action(config.texts.start, () => startFn()));
  const title = heading(config.texts.result);
  title.id = "result-title";
  const copy = document.createElement("p");
  copy.id = "result-copy";
  panel.append(title, copy, action(config.texts.again, () => againFn()));
  start.hidden = false;
  panel.hidden = true;
}

export function paintCards(phase: Phase, copyText: string): void {
  const start = document.querySelector("#start");
  const panel = document.querySelector("#panel");
  const copy = document.querySelector("#result-copy");
  if (start instanceof HTMLElement) {
    start.hidden = phase !== "ready";
  }
  if (panel instanceof HTMLElement) {
    panel.hidden = phase !== "over";
  }
  if (copy instanceof HTMLElement) {
    copy.textContent = copyText;
  }
}

function steps(): HTMLOListElement {
  const list = document.createElement("ol");
  const lines = [config.texts.step1, config.texts.step2, config.texts.step3];
  for (const line of lines) {
    const item = document.createElement("li");
    item.textContent = line;
    list.append(item);
  }
  return list;
}

function heading(text: string): HTMLHeadingElement {
  const title = document.createElement("h2");
  title.textContent = text;
  return title;
}

function action(label: string, run: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", () => {
    run();
  });
  return button;
}

function must(id: string): HTMLElement {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${id}`);
  }
  return node;
}
