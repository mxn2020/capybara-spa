import game from "../../config/game.json" with { type: "json" };
import texts from "../../config/texts_en.json" with { type: "json" };

export const config = {
  game,
  texts,
};

export type ItemKind = keyof typeof game.kinds;
