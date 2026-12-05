import Phaser from "phaser";
import { SpaScene } from "./scene";

export function bootGame(parent: HTMLElement): Phaser.Game {
  const width = Math.max(320, parent.clientWidth);
  const height = Math.max(480, parent.clientHeight);
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#e7f6ef",
    banner: false,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width,
      height,
    },
    scene: SpaScene,
  });
}
