/** Small synthesized sounds (no files). Starts after the first gesture; mute is saved; silent while paused or the tab is hidden. */
const KEY = "capybara-spa.mute";
let ctx: AudioContext | null = null;
let muted = false, held = false;
try { muted = localStorage.getItem(KEY) === "1"; } catch { /* default sound on */ }

function ac(): AudioContext | null {
  if (!ctx) { const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (A) ctx = new A(); }
  if (ctx && ctx.state === "suspended") void ctx.resume();
  return ctx;
}
export function unlockAudio(): void { ac(); }
export const isMuted = (): boolean => muted;
export function setMuted(m: boolean): void { muted = m; try { localStorage.setItem(KEY, m ? "1" : "0"); } catch { /* kept for this visit */ } }
export function holdAudio(h: boolean): void { held = h; }

function tone(f: number, to: number, dur: number, type: OscillatorType, vol: number): void {
  const c = muted || held ? null : ac(); if (!c) return;
  const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  catch: (h: number) => tone(520 + Math.min(h, 20) * 18, 760 + Math.min(h, 20) * 18, 0.12, "triangle", 0.22),
  fall: () => { tone(300, 90, 0.4, "sawtooth", 0.2); tone(140, 60, 0.45, "square", 0.12); },
  click: () => tone(660, 880, 0.06, "triangle", 0.15),
};
