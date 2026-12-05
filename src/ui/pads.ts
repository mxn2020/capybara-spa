export const pads = {
  left: false,
  right: false,
};

export function setPad(side: "left" | "right", down: boolean): void {
  pads[side] = down;
}
