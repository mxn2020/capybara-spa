import { nullAds } from "./ads/nullAds";
import { bootGame } from "./game/boot";
import { localPlatform } from "./platform/localPlatform";
import { bootTrack } from "./platform/track";
import { flushSave, loadBest } from "./sim/save";
import { mountHud } from "./ui/hud";

const root = document.querySelector("#view");
if (!(root instanceof HTMLElement)) {
  throw new Error("Missing view");
}

loadBest();
const ads = nullAds();
const platform = localPlatform();
bootTrack();
mountHud();
const game = bootGame(root);

window.addEventListener("pagehide", () => {
  flushSave();
});

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    game.scene.pause("spa");
  }
});
