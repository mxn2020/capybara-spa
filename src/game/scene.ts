import Phaser from "phaser";
import { paintBackdrop, paintFall, paintStack } from "./draw";
import { pads } from "../ui/pads";
import { flashHint, onRestart, onStart, paintHud } from "../ui/hud";
import { holdAudio, sfx, unlockAudio } from "../audio/audio";
import { track } from "../platform/analytics";
import shell from "@geenius/shell";
import { config } from "../sim/config";
import { freshRun, headTop, resetRun } from "../sim/layout";
import { stepRun } from "../sim/rules";
import type { Intent, RunState } from "../sim/types";
import { loadBest, noteBest } from "../sim/save";

interface KeyMap {
  LEFT: Phaser.Input.Keyboard.Key;
  RIGHT: Phaser.Input.Keyboard.Key;
  A: Phaser.Input.Keyboard.Key;
  D: Phaser.Input.Keyboard.Key;
}

export class SpaScene extends Phaser.Scene {
  private state!: RunState;
  private back!: Phaser.GameObjects.Graphics;
  private world!: Phaser.GameObjects.Graphics;
  private stackGfx!: Phaser.GameObjects.Graphics;
  private nest!: Phaser.GameObjects.Container;
  private keys: KeyMap | null = null;
  private aim: number | null = null;
  private restartHeld = false;
  private waiting = true;
  private zoom = 1;
  private seen = 0;
  private cleared = false;
  paused = false;
  private enter: Phaser.Input.Keyboard.Key | null = null;
  private space: Phaser.Input.Keyboard.Key | null = null;

  constructor() {
    super("spa");
  }

  create(): void {
    const sw = Math.max(1, this.scale.width), sh = Math.max(1, this.scale.height), z = sw > sh ? Math.max(1, Math.min(1.8, sh / 560)) : 1;
    this.state = freshRun(loadBest(), sw / z, sh / z);
    this.back = this.add.graphics();
    this.nest = this.add.container(0, 0);
    this.stackGfx = this.add.graphics();
    this.nest.add(this.stackGfx);
    this.world = this.add.graphics();
    this.bindKeys();
    this.bindPointer();
    onRestart(() => this.begin(true));
    onStart(() => this.begin(false));
    this.input.on("pointerdown", () => unlockAudio());
    this.scale.on("resize", () => {
      this.fit();
    });
    this.fit();
  }

  update(time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.pollRestart();
    if (!this.waiting && !this.paused && !this.state.over && !document.hidden) {
      stepRun(this.state, this.intent(), dt);
      this.watch();
    }
    holdAudio(this.paused || document.hidden);
    this.fit();
    paintBackdrop(this.back, this.state.width, this.state.height, time);
    paintFall(this.world, this.state);
    paintStack(this.stackGfx, this.state);
    this.nest.setPosition(this.state.x, headTop(this.state));
    paintHud(this.state, this.waiting);
    noteBest(this.state.best);
  }

  private fit(): void {
    const sw = Math.max(1, this.scale.width), sh = Math.max(1, this.scale.height);
    this.zoom = sw > sh ? Math.max(1, Math.min(1.8, sh / 560)) : 1; // desktop: draw everything bigger, same rules
    const cam = this.cameras.main; cam.setOrigin(0, 0); cam.setZoom(this.zoom);
    const width = sw / this.zoom, height = sh / this.zoom;
    this.state.width = width;
    this.state.height = height;
    const margin = Math.min(config.game.margin, width * 0.2);
    const minX = margin;
    const maxX = Math.max(minX, width - margin);
    if (this.state.x < minX) {
      this.state.x = minX;
    }
    if (this.state.x > maxX) {
      this.state.x = maxX;
    }
  }

  private intent(): Intent {
    const left = pads.left || this.held("LEFT") || this.held("A");
    const right = pads.right || this.held("RIGHT") || this.held("D");
    return {
      left,
      right,
      aimX: this.aim,
    };
  }

  private held(code: keyof KeyMap): boolean {
    const keys = this.keys;
    if (!keys) {
      return false;
    }
    return keys[code].isDown;
  }

  private bindKeys(): void {
    const keyboard = this.input.keyboard;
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
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.waiting) return;
      if (this.state.over) {
        return;
      }
      this.aim = pointer.worldX;
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown && !this.state.over) {
        this.aim = pointer.worldX;
      }
    });
    const clear = (): void => {
      this.aim = null;
    };
    this.input.on("pointerup", clear);
    this.input.on("pointerupoutside", clear);
  }

  private pollRestart(): void {
    const enterDown = this.enter ? this.enter.isDown : false;
    const spaceDown = this.space ? this.space.isDown : false;
    const down = enterDown || spaceDown;
    if (down && !this.restartHeld) {
      if (this.waiting) this.begin(false);
      else if (this.state.over) this.begin(true);
    }
    this.restartHeld = down;
  }

  /** Start the first run (from the card) or restart after a loss. */
  private begin(again: boolean): void {
    if (!this.waiting && !again) return;
    this.waiting = false; this.aim = null; resetRun(this.state); this.seen = 0; this.cleared = false;
    unlockAudio(); sfx.click(); flashHint(); shell.gameplay.start();
    track("level_start", { level: 1, again });
  }

  /** Sounds and analytics for what just happened in the run. */
  private watch(): void {
    const st = this.state;
    if (st.score > this.seen) { this.seen = st.score; sfx.catch(st.score); if (st.score === 10 && !this.cleared) { this.cleared = true; track("level_complete", { level: 1, height: st.score }); } }
    if (st.over) {
      sfx.fall(); shell.gameplay.stop(); track("level_fail", { level: 1, height: st.score, reason: st.missed ? "miss" : "lean" });
      shell.milestone("best_height", st.best); track("best_height", { value: st.best });
    }
  }
}
