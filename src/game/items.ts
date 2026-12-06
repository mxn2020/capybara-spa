import Phaser from "phaser";
import { config } from "../sim/config";
import type { ItemKind } from "../sim/config";

function cssHex(value: string): number {
  const hex = value.startsWith("#") ? value.slice(1) : value;
  const parsed = Number.parseInt(hex, 16);
  if (Number.isNaN(parsed)) {
    return 0x8d8a84;
  }
  return parsed;
}

export function paintItem(
  g: Phaser.GameObjects.Graphics,
  kind: ItemKind,
  cx: number,
  top: number,
  width: number,
  height: number,
  danger: boolean,
): void {
  if (danger) {
    g.fillStyle(0xb61537, 0.35);
    g.fillEllipse(cx, top + height * 0.5, width + 12, height + 10);
  }
  if (kind === "towel") {
    paintTowel(g, cx, top, width, height);
    return;
  }
  if (kind === "cucumber") {
    paintCucumber(g, cx, top, width, height);
    return;
  }
  paintStone(g, cx, top, width, height);
}

function paintStone(g: Phaser.GameObjects.Graphics, cx: number, top: number, width: number, height: number): void {
  const fill = cssHex(config.game.kinds.stone.fill);
  const mark = cssHex(config.game.kinds.stone.mark);
  const y = top + height * 0.58;
  g.fillStyle(0x5c5a56, 1);
  g.fillEllipse(cx + width * 0.16, y + 2, width * 0.62, height * 0.78);
  g.fillEllipse(cx - width * 0.2, y, width * 0.58, height * 0.86);
  g.fillStyle(fill, 1);
  g.fillEllipse(cx, y - 2, width * 0.9, height * 0.84);
  g.fillEllipse(cx - width * 0.12, top + height * 0.42, width * 0.48, height * 0.5);
  g.fillStyle(0xffffff, 0.38);
  g.fillEllipse(cx - width * 0.18, top + height * 0.36, width * 0.22, height * 0.2);
  g.fillStyle(mark, 1);
  g.fillCircle(cx + width * 0.22, top + height * 0.62, 2.4);
  g.fillCircle(cx - width * 0.02, top + height * 0.7, 1.8);
  g.lineStyle(2, 0x4a4844, 0.9);
  g.beginPath();
  g.moveTo(cx - width * 0.08, top + height * 0.34);
  g.lineTo(cx + width * 0.04, top + height * 0.56);
  g.lineTo(cx + width * 0.18, top + height * 0.74);
  g.strokePath();
  g.lineStyle(0, 0, 0);
  g.fillStyle(0x3f8f4a, 1);
  g.fillEllipse(cx + width * 0.28, top + height * 0.72, 16, 8);
  g.fillStyle(0x2f6a38, 1);
  g.fillEllipse(cx + width * 0.3, top + height * 0.68, 8, 4);
}

function paintTowel(g: Phaser.GameObjects.Graphics, cx: number, top: number, width: number, height: number): void {
  const fill = cssHex(config.game.kinds.towel.fill);
  const mark = cssHex(config.game.kinds.towel.mark);
  const left = cx - width * 0.5;
  g.fillStyle(mark, 1);
  const fringeY = top + height * 0.7;
  for (let index = 0; index < 8; index += 1) {
    const fx = left + 4 + index * ((width - 10) / 7);
    g.fillRoundedRect(fx, fringeY, 4, height * 0.3, 1);
  }
  g.fillStyle(0xd7b2a4, 1);
  g.fillRoundedRect(left + 2, top + height * 0.18, width - 4, height * 0.58, 5);
  g.fillStyle(fill, 1);
  g.fillRoundedRect(left, top + height * 0.16, width, height * 0.52, 5);
  g.fillStyle(mark, 1);
  g.fillRect(left, top + height * 0.32, width, height * 0.1);
  g.fillRect(left, top + height * 0.5, width, height * 0.08);
  g.fillStyle(0xfffaf3, 1);
  g.fillEllipse(cx, top + height * 0.18, width * 0.96, height * 0.28);
  g.fillStyle(fill, 1);
  g.fillEllipse(cx, top + height * 0.22, width * 0.78, height * 0.14);
  g.fillStyle(0xffffff, 0.45);
  g.fillEllipse(cx - width * 0.2, top + height * 0.16, width * 0.18, height * 0.08);
}

function paintCucumber(g: Phaser.GameObjects.Graphics, cx: number, top: number, width: number, height: number): void {
  const fill = cssHex(config.game.kinds.cucumber.fill);
  const y = top + height * 0.52;
  g.fillStyle(0x1d5c28, 1);
  g.fillEllipse(cx + 1, y + 2, width, height * 0.78);
  g.fillStyle(fill, 1);
  g.fillEllipse(cx, y, width * 0.98, height * 0.72);
  g.fillStyle(0x3fa84c, 1);
  g.fillEllipse(cx, y - height * 0.12, width * 0.72, height * 0.18);
  g.fillEllipse(cx, y + height * 0.1, width * 0.6, height * 0.12);
  g.fillStyle(0xdff5b0, 0.9);
  g.fillEllipse(cx, y + height * 0.16, width * 0.46, height * 0.18);
  g.fillStyle(0xf7fbe2, 1);
  g.fillEllipse(cx - width * 0.16, y + 1, 6, 3.2);
  g.fillEllipse(cx, y + 1, 6, 3.2);
  g.fillEllipse(cx + width * 0.16, y + 1, 6, 3.2);
  g.fillStyle(0x6a8f32, 1);
  g.fillRoundedRect(cx - width * 0.52, y - 3, 14, 7, 2);
  g.fillStyle(0xc96b8a, 1);
  g.fillCircle(cx + width * 0.46, y, 4);
  g.fillStyle(0xf2d2c4, 1);
  g.fillCircle(cx + width * 0.46, y, 2);
}
