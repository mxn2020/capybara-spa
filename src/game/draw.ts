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
  g.fillStyle(0xe7f6ef, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(0xd5efe4, 1);
  g.fillRect(0, 0, w, h * 0.34);
  g.fillStyle(0xfffaf3, 0.75);
  g.fillRoundedRect(w * 0.1, h * 0.05, w * 0.3, Math.max(72, h * 0.16), 12);
  g.fillStyle(0xc7e7f4, 0.85);
  g.fillRoundedRect(w * 0.13, h * 0.08, w * 0.24, Math.max(48, h * 0.1), 8);
  g.fillStyle(0xb7e0d2, 1);
  g.fillEllipse(w * 0.5, h * 0.9, w * 1.15, Math.max(120, h * 0.28));
  g.fillStyle(0x8fb8b0, 1);
  g.fillEllipse(w * 0.18, h * 0.86, 78, 30);
  g.fillEllipse(w * 0.8, h * 0.88, 96, 34);
  g.fillStyle(0xd7ddd8, 1);
  g.fillEllipse(w * 0.22, h * 0.84, 36, 16);
  const bob = Math.sin(time / 400) * 8;
  g.fillStyle(0xffffff, 0.4);
  g.fillCircle(w * 0.3, h * 0.22 + bob, 18);
  g.fillCircle(w * 0.36, h * 0.16 + bob * 0.6, 12);
  g.fillCircle(w * 0.72, h * 0.2 - bob, 16);
  g.fillCircle(w * 0.66, h * 0.14 - bob * 0.4, 10);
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

function paintPiece(
  g: Phaser.GameObjects.Graphics,
  kind: ItemKind,
  cx: number,
  top: number,
  width: number,
  height: number,
  danger: boolean,
): void {
  const spec = config.game.kinds[kind];
  const fill = cssHex(spec.fill);
  const mark = cssHex(spec.mark);
  const left = cx - width * 0.5;
  if (danger) {
    g.fillStyle(0xb61537, 0.35);
    g.fillRoundedRect(left - 4, top - 4, width + 8, height + 8, 10);
  }
  g.fillStyle(fill, 1);
  if (kind === "cucumber") {
    g.fillEllipse(cx, top + height * 0.5, width, height);
    g.fillStyle(mark, 1);
    g.fillCircle(cx + width * 0.2, top + height * 0.48, 3);
    g.fillCircle(cx - width * 0.08, top + height * 0.62, 2);
    return;
  }
  g.fillRoundedRect(left, top, width, height, 8);
  g.fillStyle(mark, 1);
  if (kind === "towel") {
    g.fillRect(left + 4, top + 6, width - 8, 4);
    g.fillRect(left + 4, top + height - 8, width - 8, 3);
    return;
  }
  g.fillCircle(cx - width * 0.16, top + height * 0.4, 3);
  g.fillCircle(cx + width * 0.14, top + height * 0.62, 2);
}

function paintCapy(g: Phaser.GameObjects.Graphics, lean: number): void {
  g.fillStyle(0x6b4424, 1);
  g.fillEllipse(-34, 118, 36, 16);
  g.fillEllipse(34, 118, 36, 16);
  g.fillStyle(0x8a5a32, 1);
  g.fillEllipse(0, 86, 132, 74);
  g.fillStyle(0xf2d2c4, 1);
  g.fillRoundedRect(-18, 70, 40, 16, 5);
  g.fillStyle(0xe7a08c, 1);
  g.fillRect(-18, 76, 40, 4);
  g.fillStyle(0xa56b3c, 1);
  g.fillEllipse(0, 34, 96, 58);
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
