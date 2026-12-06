import Phaser from "phaser";
import { paintBackdrop, paintFall, paintStack } from "./draw";
import { PlayControls } from "./controls";
import { paintHud } from "../ui/hud";
import { onAgain, onStart } from "../ui/cards";
import { config } from "../sim/config";
import { beginRun, freshRun, headTop } from "../sim/layout";
import { stepRun } from "../sim/rules";
import type { RunState } from "../sim/types";
import { loadBest, noteBest } from "../sim/save";
import { trackFail, trackHeight, trackStart, trackWin } from "../platform/track";

export class SpaScene extends Phaser.Scene {
  private state!: RunState;
  private back!: Phaser.GameObjects.Graphics;
  private world!: Phaser.GameObjects.Graphics;
  private stackGfx!: Phaser.GameObjects.Graphics;
  private nest!: Phaser.GameObjects.Container;
  private controls!: PlayControls;
  private paused = false;

  constructor() {
    super("spa");
  }

  create(): void {
    const width = Math.max(1, this.scale.width);
    const height = Math.max(1, this.scale.height);
    this.state = freshRun(loadBest(), width, height);
    this.back = this.add.graphics();
    this.nest = this.add.container(0, 0);
    this.stackGfx = this.add.graphics();
    this.nest.add(this.stackGfx);
    this.world = this.add.graphics();
    this.controls = new PlayControls(this, () => this.state.phase);
    this.watchFocus();
    const start = (): void => {
      this.begin();
    };
    onStart(start);
    onAgain(start);
    this.scale.on("resize", () => {
      this.fit();
    });
    this.fit();
  }

  update(time: number, delta: number): void {
    this.syncView();
    if (this.controls.takeChord()) {
      this.begin();
    }
    const hidden = document.hidden;
    const running = this.state.phase === "play" && !this.paused && !hidden;
    if (running) {
      const dt = Math.min(0.05, delta / 1000);
      const score = this.state.score;
      const won = this.state.won;
      const phase = this.state.phase;
      stepRun(this.state, this.controls.intent(), dt);
      this.state.hintLeft = Math.max(0, this.state.hintLeft - dt);
      this.emitTrack(score, won, phase);
    }
    this.paint(time);
  }

  private begin(): void {
    if (this.state.phase === "play") {
      return;
    }
    beginRun(this.state);
    this.controls.clearAim();
    trackStart();
  }

  private emitTrack(score: number, won: boolean, phase: RunState["phase"]): void {
    if (this.state.score !== score) {
      trackHeight(this.state.score);
    }
    if (!won && this.state.won) {
      trackWin(this.state.elapsed, this.state.score);
    }
    if (phase !== "over" && this.state.phase === "over") {
      trackFail(this.state.elapsed, this.state.reason);
    }
  }

  private paint(time: number): void {
    paintBackdrop(this.back, this.state.width, this.state.height, time);
    paintFall(this.world, this.state);
    paintStack(this.stackGfx, this.state);
    this.nest.setPosition(this.state.x, headTop(this.state));
    const limit = Math.max(1, config.game.leanLimit);
    const tilt = Math.max(-8, Math.min(8, (this.state.lean / limit) * 8));
    this.nest.setAngle(tilt);
    paintHud(this.state);
    noteBest(this.state.best);
  }

  private fit(): void {
    const width = Math.max(1, this.scale.width);
    const height = Math.max(1, this.scale.height);
    this.state.width = width;
    this.state.height = height;
    const margin = Math.min(config.game.margin, width * 0.2);
    const minX = margin;
    const maxX = Math.max(minX, width - margin);
    this.state.x = Math.min(maxX, Math.max(minX, this.state.x));
  }

  private syncView(): void {
    const parent = this.game.canvas.parentElement;
    if (!parent || parent.clientWidth < 2 || parent.clientHeight < 2) {
      return;
    }
    const width = parent.clientWidth;
    const height = parent.clientHeight;
    if (width === this.state.width && height === this.state.height) {
      return;
    }
    this.scale.resize(width, height);
    this.fit();
  }

  private watchFocus(): void {
    window.addEventListener("blur", () => {
      this.paused = true;
    });
    window.addEventListener("focus", () => {
      this.paused = false;
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        this.paused = false;
      }
    });
  }
}
