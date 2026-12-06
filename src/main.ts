import shell from "@geenius/shell";
import { nullAds } from "./ads/nullAds";
import { initAnalytics, track } from "./platform/analytics";
import type { SpaScene } from "./game/scene";
import { bootGame } from "./game/boot";
import { localPlatform } from "./platform/localPlatform";
import { flushSave, loadBest } from "./sim/save";
import { mountHud } from "./ui/hud";

const root = document.querySelector("#view");
if (!(root instanceof HTMLElement)) {
  throw new Error("Missing view");
}

shell.init({ gameId: "capybara-spa", version: "0.2.0" });
initAnalytics("0.2.0");
loadBest();
const ads = nullAds();
const platform = localPlatform();
mountHud();
const game = bootGame(root);
const scene = (): SpaScene | undefined => game.scene.getScene("spa") as SpaScene | undefined;
shell.onPause(() => { const s = scene(); if (s) s.paused = true; });
shell.onResume(() => { const s = scene(); if (s) s.paused = false; });
addEventListener("blur", () => { const s = scene(); if (s) s.paused = true; });
addEventListener("focus", () => { const s = scene(); if (s) s.paused = false; });
track("game_loaded");
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { spaGame: game });
shell.loading.done();

window.addEventListener("pagehide", () => {
  flushSave();
});

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    game.scene.pause("spa");
  }
});
