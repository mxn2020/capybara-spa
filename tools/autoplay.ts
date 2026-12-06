// Headless auto-play: node tools/autoplay.ts. Reports how far bots of three skill levels get and how many survive the first 60 s. Not part of the build.
import { config } from "../src/sim/config";
import { freshRun } from "../src/sim/layout";
import { stepRun } from "../src/sim/rules";

let seed = 1;
Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** react: seconds before the bot notices a new item; err: sideways aiming error in px. */
function run(react: number, err: number, limit = 120): { height: number; secs: number; why: string } {
  const st = freshRun(0, 390, 844), dt = 1 / 60; let t = 0, seen = 0, aim = st.x;
  while (!st.over && t < limit) {
    if (st.fall) { seen += dt; if (seen >= react) { const top = st.pieces[st.pieces.length - 1], off = top ? top.offset : 0; aim = st.fall.x - off + (Math.random() - 0.5) * 2 * err; } } else seen = 0;
    const d = aim - st.x;
    stepRun(st, { left: false, right: false, aimX: Math.abs(d) < 2 ? st.x : aim }, dt); t += dt;
  }
  return { height: st.score, secs: t, why: st.over ? st.reason : "alive" };
}

for (const [name, react, err] of [["quick", 0.05, 6], ["average", 0.25, 14], ["slow", 0.45, 22]] as const) {
  const rs = Array.from({ length: 60 }, () => run(react, err)), avg = rs.reduce((a, r) => a + r.height, 0) / rs.length;
  const s60 = rs.filter((r) => r.secs >= 60).length / rs.length, reasons = new Map<string, number>();
  for (const r of rs) reasons.set(r.why, (reasons.get(r.why) ?? 0) + 1);
  console.log(`${name.padEnd(8)} avg height ${avg.toFixed(1)}  reach 60 s ${(s60 * 100).toFixed(0)}%  ends: ${[...reasons].map(([k, v]) => `${k} ${v}`).join(", ")}`);
}
void config;
