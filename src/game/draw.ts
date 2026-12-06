import Phaser from "phaser";
import { config } from "../sim/config";
import type { ItemKind } from "../sim/config";
import { catchTop, stackHeight } from "../sim/layout";
import type { RunState } from "../sim/types";

function cssHex(value: string): number {
  const hex = value.startsWith("#") ? value.slice(1) : value;
  const parsed = Number.parseInt(hex, 16);
  if (Number.isNaN(parsed)) {
    return 0x8d8a84;
  }
  return parsed;
}

export function paintBackdrop(g: Phaser.GameObjects.Graphics, w: number, h: number, time: number): void {
  g.clear();
  g.fillGradientStyle(0xcfeee2, 0xcfeee2, 0xe9f7f0, 0xe9f7f0, 1);
  g.fillRect(0, 0, w, h);
  // a bamboo screen and window
  g.fillStyle(0xfffaf3, 0.8);
  g.fillRoundedRect(w * 0.08, h * 0.05, w * 0.3, Math.max(72, h * 0.16), 12);
  g.fillGradientStyle(0xbfe3f2, 0xbfe3f2, 0xe2f4fa, 0xe2f4fa, 1);
  g.fillRoundedRect(w * 0.1, h * 0.075, w * 0.26, Math.max(48, h * 0.1), 8);
  g.lineStyle(3, 0xfffaf3, 1);
  g.lineBetween(w * 0.23, h * 0.075, w * 0.23, h * 0.075 + Math.max(48, h * 0.1));
  for (let i = 0; i < 5; i += 1) {
    const x = w * (0.72 + i * 0.045);
    g.fillStyle(0x7fb98f, 1);
    g.fillRoundedRect(x, h * 0.1, 7, h * 0.5, 3);
    g.fillStyle(0x5f9c74, 1);
    for (let k = 0; k < 4; k += 1) g.fillRect(x - 1, h * (0.18 + k * 0.1), 9, 3);
  }
  // string lights
  for (let i = 0; i <= 8; i += 1) {
    const x = (w / 8) * i, y = h * 0.04 + Math.sin(i * 0.9) * 4 + 6;
    g.fillStyle(i % 2 ? 0xffd98a : 0xf4a8a0, 0.9);
    g.fillCircle(x, y + 6 + Math.sin(time / 500 + i) * 1.5, 5);
  }
  // the pond with steam
  g.fillStyle(0xa6d9d0, 1);
  g.fillEllipse(w * 0.5, h * 0.9, w * 1.2, Math.max(130, h * 0.3));
  g.fillStyle(0x8fd6d2, 1);
  g.fillEllipse(w * 0.5, h * 0.92, w * 0.9, Math.max(96, h * 0.2));
  g.lineStyle(2, 0xffffff, 0.45);
  for (let i = 0; i < 3; i += 1) g.strokeEllipse(w * (0.25 + i * 0.25), h * 0.935 + (i % 2) * 8, 70 + Math.sin(time / 600 + i) * 8, 14);
  g.fillStyle(0x8fb8b0, 1);
  g.fillEllipse(w * 0.14, h * 0.84, 90, 34);
  g.fillEllipse(w * 0.86, h * 0.86, 108, 38);
  g.fillStyle(0xd7ddd8, 1);
  g.fillEllipse(w * 0.18, h * 0.82, 40, 18);
  g.fillStyle(0xf2d2c4, 1);
  g.fillRoundedRect(w * 0.82, h * 0.79, 30, 10, 4);
  for (let i = 0; i < 5; i += 1) {
    const rise = ((time / 40 + i * 37) % 120), a = Math.max(0, 0.45 - rise / 280);
    g.fillStyle(0xffffff, a);
    g.fillCircle(w * (0.3 + i * 0.1) + Math.sin(time / 700 + i) * 10, h * 0.86 - rise, 9 + rise / 14);
  }
}

export function paintFall(g: Phaser.GameObjects.Graphics, state: RunState): void {
  g.clear();
  const item = state.fall;
  if (!item) {
    return;
  }
  const top = catchTop(state);
  g.fillStyle(0x1c2418, 0.12);
  g.fillEllipse(item.x, top, item.width * 0.72, 10);
  const itemTop = item.y - item.height * 0.5;
  paintPiece(g, item.kind, item.x, itemTop, item.width, item.height, state.missed);
}

export function paintStack(g: Phaser.GameObjects.Graphics, state: RunState): void {
  g.clear();
  const total = stackHeight(state.pieces);
  g.lineStyle(1, 0x2f6f62, 0.25);
  g.lineBetween(0, -total, 0, 4);
  let localTop = -total;
  for (let index = state.pieces.length - 1; index >= 0; index -= 1) {
    const piece = state.pieces[index];
    if (!piece) {
      continue;
    }
    paintPiece(g, piece.kind, piece.offset, localTop, piece.width, piece.height, false);
    localTop += piece.height;
  }
  paintCapy(g, state.lean);
}

function shade(c: number, k: number): number {
  const r = Math.min(255, Math.round(((c >> 16) & 255) * k)), gr = Math.min(255, Math.round(((c >> 8) & 255) * k)), b = Math.min(255, Math.round((c & 255) * k));
  return (r << 16) | (gr << 8) | b;
}

/** Three clearly different shapes: a rough grey stone with cracks, a striped pink towel with fringe, a long green cucumber with slices. Dark outlines and a light top edge for depth. */
function paintPiece(g: Phaser.GameObjects.Graphics, kind: ItemKind, cx: number, top: number, width: number, height: number, danger: boolean): void {
  const spec = config.game.kinds[kind], fill = cssHex(spec.fill), mark = cssHex(spec.mark), left = cx - width * 0.5, mid = top + height * 0.5;
  if (danger) {
    g.fillStyle(0xb61537, 0.35);
    g.fillRoundedRect(left - 4, top - 4, width + 8, height + 8, 10);
  }
  g.lineStyle(2, shade(fill, 0.55), 1);
  if (kind === "cucumber") {
    g.fillStyle(shade(fill, 0.8), 1); g.fillEllipse(cx, mid + 2, width, height);
    g.fillStyle(fill, 1); g.fillEllipse(cx, mid, width, height - 2); g.strokeEllipse(cx, mid, width, height - 2);
    g.fillStyle(mark, 0.8); g.fillEllipse(cx - width * 0.1, top + height * 0.3, width * 0.6, 3);
    g.fillStyle(shade(fill, 0.6), 1); g.fillCircle(cx + width * 0.2, mid + 2, 2); g.fillCircle(cx - width * 0.22, mid + 3, 2); g.fillCircle(cx + width * 0.02, mid - 2, 1.6);
    g.fillStyle(0xe6f2b4, 1); g.fillCircle(cx + width * 0.5 - 2, mid, 3.5);
    return;
  }
  if (kind === "towel") {
    g.fillStyle(shade(fill, 0.85), 1); g.fillRoundedRect(left, top + 3, width, height - 1, 7);
    g.fillStyle(fill, 1); g.fillRoundedRect(left, top, width, height - 3, 7); g.strokeRoundedRect(left, top, width, height - 3, 7);
    g.fillStyle(mark, 1); g.fillRect(left + 8, top + 5, width - 16, 3); g.fillRect(left + 8, top + height - 11, width - 16, 3);
    g.fillStyle(0xffffff, 0.55); g.fillRect(left + 6, top + 2, width - 12, 2);
    g.lineStyle(2, mark, 1);
    for (let i = 0; i < 6; i += 1) { const x = left + 5 + i * ((width - 10) / 5); g.lineBetween(x, top + height - 3, x, top + height + 3); }
    return;
  }
  g.fillStyle(shade(fill, 0.78), 1); g.fillRoundedRect(left + 1, top + 4, width - 2, height - 3, 10);
  g.fillStyle(fill, 1); g.fillRoundedRect(left, top, width, height - 4, 10); g.strokeRoundedRect(left, top, width, height - 4, 10);
  g.fillStyle(mark, 0.65); g.fillRoundedRect(left + 8, top + 3, width * 0.4, 4, 2);
  g.lineStyle(1.5, shade(fill, 0.5), 1); g.lineBetween(cx + 4, top + 4, cx + 10, mid); g.lineBetween(cx + 10, mid, cx + 6, top + height - 7);
  g.fillStyle(shade(fill, 0.65), 1); g.fillCircle(cx - width * 0.22, top + height * 0.55, 2.5); g.fillCircle(cx + width * 0.28, top + height * 0.35, 2);
}

function paintCapy(g: Phaser.GameObjects.Graphics, lean: number): void {
  g.fillStyle(0x6b4424, 1);
  g.fillEllipse(-34, 118, 36, 16);
  g.fillEllipse(34, 118, 36, 16);
  g.fillStyle(0x8a5a32, 1);
  g.fillEllipse(0, 86, 132, 74);
  g.lineStyle(2.5, 0x4a2e18, 1);
  g.strokeEllipse(0, 86, 132, 74);
  g.fillStyle(0xf2d2c4, 1);
  g.fillRoundedRect(-18, 70, 40, 16, 5);
  g.fillStyle(0xe7a08c, 1);
  g.fillRect(-18, 76, 40, 4);
  g.fillStyle(0xa56b3c, 1);
  g.fillEllipse(0, 34, 96, 58);
  g.strokeEllipse(0, 34, 96, 58);
  g.fillStyle(0xf0a99a, 0.6);
  g.fillCircle(-30, 44, 7);
  g.fillCircle(30, 44, 7);
  g.fillStyle(0x6b4424, 1);
  g.fillEllipse(-30, 10, 18, 14);
  g.fillEllipse(30, 10, 18, 14);
  g.fillStyle(0xc48b6a, 1);
  g.fillCircle(-30, 12, 5);
  g.fillCircle(30, 12, 5);
  g.fillStyle(0x2b2418, 1);
  g.fillCircle(-16, 32, 3.5);
  g.fillCircle(16, 32, 3.5);
  g.fillStyle(0xf4d2c4, 1);
  g.fillEllipse(0, 44, 28, 16);
  g.fillStyle(0x5c3b22, 1);
  g.fillCircle(-5, 44, 2.5);
  g.fillCircle(5, 44, 2.5);
  const limit = config.game.leanLimit;
  const mark = Math.max(-limit, Math.min(limit, lean));
  g.fillStyle(0x6b4424, 0.45);
  g.fillRoundedRect(-limit, 100, limit * 2, 6, 3);
  g.fillStyle(0xe7b15a, 1);
  g.fillCircle(mark, 103, 5);
}
