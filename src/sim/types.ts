import type { ItemKind } from "./config";

export const SAVE_VERSION = 1;

export type Phase = "ready" | "play" | "over";

export interface ItemShape {
  kind: ItemKind;
  width: number;
  height: number;
  weight: number;
}

export interface Piece extends ItemShape {
  offset: number;
}

/** y is the vertical center of the falling item. */
export interface FallItem extends ItemShape {
  x: number;
  y: number;
}

export interface RunState {
  x: number;
  pieces: Piece[];
  fall: FallItem | null;
  score: number;
  best: number;
  phase: Phase;
  lean: number;
  reason: string;
  spawnIn: number;
  width: number;
  height: number;
  missed: boolean;
  grace: number;
  elapsed: number;
  won: boolean;
  hintLeft: number;
  flash: number;
}

export interface Intent {
  left: boolean;
  right: boolean;
  aimX: number | null;
}
