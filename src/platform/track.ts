import { bootByteBrew, sendByteBrew } from "@spa/bytebrew";

const VERSION = "0.1.0";
let attempt = 1;
let booted = false;

export function bootTrack(): void {
  if (booted) {
    return;
  }
  booted = true;
  bootByteBrew(VERSION);
}

export function trackStart(): void {
  sendByteBrew("level_start", { level: 1, attempt });
}

export function trackWin(seconds: number, score: number): void {
  sendByteBrew("level_complete", { level: 1, seconds: Math.round(seconds), score });
}

export function trackFail(seconds: number, reason: string): void {
  sendByteBrew("level_fail", { level: 1, seconds: Math.round(seconds), reason });
  attempt += 1;
}

export function trackHeight(score: number): void {
  sendByteBrew("stack_height", { level: 1, score });
}
