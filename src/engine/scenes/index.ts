import type { SceneDef, SceneId } from "../types";
import { teaStall } from "./teaStall";
import { courtyard } from "./courtyard";
import { ghat } from "./ghat";
import { bazaar } from "./bazaar";
import { flat } from "./flat";
import { rainyHome } from "./rainyHome";
import { street } from "./street";
import { lane } from "./lane";
import { home, bedsit, factory, thana, shop, bedroom } from "../../story/scenes";

export const SCENES: Record<SceneId, SceneDef> = {
  "tea-stall": teaStall,
  courtyard,
  ghat,
  bazaar,
  flat,
  "rainy-home": rainyHome,
  street,
  lane,
  home,
  bedsit,
  factory,
  thana,
  shop,
  bedroom,
};

export const SCENE_LIST: SceneDef[] = Object.values(SCENES);
