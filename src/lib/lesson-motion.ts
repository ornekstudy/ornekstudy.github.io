import type { Localized } from "./exams";

export type Picture = "math" | "steps" | "boxes" | "cycle" | "coins" | "circle" | "system" | "slope" | "growing" | "decay" | "roots" | "speed" | "line" | "hill" | "valley" | "interval" | "terms" | "pairs" | "bar" | "mean" | "median" | "frequency" | "fence" | "area";
export type Scene = {
  picture: Picture;
  figure?: string;
  frames: readonly [string, string, string];
  notes: readonly [Localized, Localized, Localized];
  question: Localized;
  options: readonly [string, string, string];
  correct: number;
  hint: Localized;
  reason: Localized;
};
export const words = (ru:string, kk:string, en:string):Localized => [ru,kk,en];

export function scene(picture:Picture, frames: Scene["frames"], notes: Scene["notes"],
    question:Localized, options:Scene["options"], correct:number, hint:Localized, reason:Localized):Scene {
  return { picture,frames,notes,question,options,correct,hint,reason };
}
