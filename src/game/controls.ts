import Phaser from "phaser";
import type { Intent, Phase } from "../sim/types";
import { pads } from "../ui/pads";

interface KeyMap {
  LEFT: Phaser.Input.Keyboard.Key;
  RIGHT: Phaser.Input.Keyboard.Key;
  A: Phaser.Input.Keyboard.Key;
  D: Phaser.Input.Keyboard.Key;
}

export class PlayControls {
  private keys: KeyMap | null = null;
  private enter: Phaser.Input.Keyboard.Key | null = null;
  private space: Phaser.Input.Keyboard.Key | null = null;
  private aim: number | null = null;
  private chordHeld = false;

  constructor(
    private scene: Phaser.Scene,
    private phase: () => Phase,
  ) {
    this.bindKeys();
    this.bindPointer();
  }

  intent(): Intent {
    return {
      left: pads.left || this.held("LEFT") || this.held("A"),
      right: pads.right || this.held("RIGHT") || this.held("D"),
      aimX: this.aim,
    };
  }

  takeChord(): boolean {
    const enterDown = this.enter ? this.enter.isDown : false;
    const spaceDown = this.space ? this.space.isDown : false;
    const down = enterDown || spaceDown;
    const pressed = down && !this.chordHeld && this.phase() !== "play";
    this.chordHeld = down;
    return pressed;
  }

  clearAim(): void {
    this.aim = null;
  }

  private held(code: keyof KeyMap): boolean {
    const keys = this.keys;
    if (!keys) {
      return false;
    }
    return keys[code].isDown;
  }

  private bindKeys(): void {
    const keyboard = this.scene.input.keyboard;
    if (!keyboard) {
      return;
    }
    this.keys = keyboard.addKeys("LEFT,RIGHT,A,D") as KeyMap;
    this.enter = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.space = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.SPACE,
    ]);
  }

  private bindPointer(): void {
    this.scene.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.phase() !== "play") {
        return;
      }
      this.aim = pointer.x;
    });
    this.scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown && this.phase() === "play") {
        this.aim = pointer.x;
      }
    });
    const clear = (): void => {
      this.aim = null;
    };
    this.scene.input.on("pointerup", clear);
    this.scene.input.on("pointerupoutside", clear);
  }
}
