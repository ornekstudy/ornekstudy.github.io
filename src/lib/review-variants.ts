import { chapterFamilies } from "./exam-chapters";
import { expandedFamilies } from "./series/exam";
import type { Family } from "./exam-chapters/chapter";
import type { ExamTopic } from "./exam-lessons";
import type { Localized } from "./exams";

export type ReviewProblem = { prompt?: Localized; formula?: string; answer: number; hint?: Localized };
type Pair = readonly [ReviewProblem, ReviewProblem];

// The index is the independent check's position, not the order of the drill bank.
// Keep these inputs stable: saved attempts refer to each pair by round.
const skills: Record<string, readonly string[]> = {
  "sequence-term": ["position", "back"],
  "sequence-sum": ["last", "pages"],
  "geometric-term": ["ratio", "alternate"],
  "geometric-sum": ["signed", "savings"],
  "median-range": ["range", "shifted"],
  "frequency-tables": ["total", "share"],
  "boundary-length": ["wall", "gate"],
  "area-scale": ["scale", "path"],
  "linear-models": ["fee", "predict"],
  "linear-inequalities": ["boxes", "limit"],
  "sat-factors": ["constant", "intercept"],
  "sat-vertex": ["axis", "complete"],
};
const equations = (a: string, x: number, b: string, y: number): Pair =>
  [{ formula: a, answer: x }, { formula: b, answer: y }];
const fixed: Record<string, Pair[]> = {
  "linear-systems": [
    equations("3x+y=23,\\quad x+y=9",7,"4x+y=20,\\quad x+y=8",4),
    equations("3x+2y=22,\\quad x+2y=14",5,"4x+2y=26,\\quad x+2y=17",7),
  ],
  "linear-functions": [equations("3y+6x=15",-2,"2y+8x=18",-4)],
  "quadratic-equations": [
    equations("2x^2+3=7x",3.5,"4x^2+3=13x",3.25),
    equations("3x^2+7x=-2",-1/3,"4x^2+9x=-2",-1/4),
  ],
  "quadratic-inequalities": [
    equations("x^2-2x-8\\le0",7,"x^2+x-12\\le0",8),
    equations("-x^2+10x-24>0",5,"-x^2+4x-3>0",2),
  ],
  "quadratic-vertex": [equations("y=7-2(x-3)^2",7,"y=12-4(x+2)^2",12)],
  proportions: [
    [{prompt:["На карте 3 см соответствуют 12 км. Какому расстоянию в километрах соответствуют 5 см?", "Картада 3 см 12 км-ге сәйкес келеді. 5 см неше км?", "On a map 3 cm represents 12 km. How many km does 5 cm represent?"],answer:20},
     {prompt:["На карте 4 см соответствуют 12 км. Какое расстояние в километрах обозначают 8 см?", "Картада 4 см 12 км-ге сәйкес келеді. 8 см неше км?", "On a map 4 cm represents 12 km. How many km does 8 cm represent?"],answer:24}],
    [{prompt:["Пешеход проходит 4 км за 48 минут. За сколько минут он пройдёт 7 км с той же скоростью?", "Жаяу адам 4 км жолды 48 минутта өтеді. Сол жылдамдықпен 7 км жолға неше минут кетеді?", "A walker covers 4 km in 48 minutes. At this pace how many minutes will 7 km take?"],answer:84},
     {prompt:["За 45 минут велосипедист проехал 9 км. Сколько минут займут 14 км при той же скорости?", "Велосипедші 45 минутта 9 км жүрді. Сол жылдамдықпен 14 км жолға неше минут кетеді?", "A cyclist covers 9 km in 45 minutes. At the same speed how many minutes will 14 km take?"],answer:70}],
  ],
  "arithmetic-mean": [[
    {prompt:["Средний балл троих — 6. Четвёртый набрал 10 баллов. Чему равен средний балл четверых?", "Үш оқушының орташа балы 6. Төртіншісі 10 балл алды. Төртеуінің орташа балы қандай?", "Three students average 6 points. A fourth scores 10. Find the mean for all four."],answer:7},
    {prompt:["Средний балл четверых — 9. Пятый набрал 4 балла. Чему равен средний балл пятерых?", "Төрт оқушының орташа балы 9. Бесіншісі 4 балл алды. Бесеуінің орташа балы қандай?", "Four students average 9 points. A fifth scores 4. Find the mean for all five."],answer:8},
  ]],
};

export function replacement(topic: ExamTopic, index: number, round: number): ReviewProblem {
  const pair = fixed[topic.id]?.[index];
  if (pair) return { prompt: topic.check[index].prompt, ...pair[round] };
  if (expandedFamilies[topic.id]) {
    const make = expandedFamilies[topic.id][index ? "transfer" : "direct"];
    const used = new Set(topic.check.map(q=>q.answer));
    for (const [a,b] of [[8,5],[12,6],[9,7],[6,10],[13,8]]) {
      const { prompt, formula, answer, hint } = make(a,b);
      if (used.has(answer)) continue;
      if (used.size === new Set(topic.check.map(q=>q.answer)).size + round) return { prompt, formula, answer, hint };
      used.add(answer);
    }
    throw new Error("Missing review variants for "+topic.id);
  }
  const key = skills[topic.id][index];
  const family: Family = (chapterFamilies[topic.id] as Record<string, Family>)[key];
  const small = key === "alternate" || key === "signed";
  const { prompt, formula, answer, hint } = small ? family(2 + round, 2 + round)
    : family(round ? 12 : 8, round ? 6 : 5);
  return { prompt, formula, answer, hint };
}

