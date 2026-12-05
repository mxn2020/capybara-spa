import game from "../../config/game.json";
import texts from "../../config/texts_en.json";

export const config = {
  game,
  texts,
};

export type ItemKind = keyof typeof game.kinds;
