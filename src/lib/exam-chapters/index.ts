import { additions } from "../series/exam";
import { terms, nth } from "./terms";
import { sums, sum } from "./sums";
import { median, medianTasks } from "./median";
import { frequency, frequencies } from "./frequency";
import { model, models } from "./models";
import { bound, bounds } from "./bounds";
import { geometric, ratios } from "./geometric";
import { geometricSum, totals } from "./geometric-sum";
import { perimeter, borders } from "./perimeter";
import { area, surfaces } from "./area";
import { factorLesson, factors } from "./factors";
import { vertexLesson, vertices } from "./vertex";

export const chapterTopics = {
  "unt-profile": [nth.topic, sum.topic, geometric.topic, geometricSum.topic, ...additions["unt-profile"].map(item=>item.topic)],
  "unt-literacy": [median.topic, frequency.topic, perimeter.topic, area.topic, ...additions["unt-literacy"].map(item=>item.topic)],
  "sat-math": [model.topic, bound.topic, factorLesson.topic, vertexLesson.topic, ...additions["sat-math"].map(item=>item.topic)],
};

export const chapterNotes = Object.fromEntries(
  [nth, sum, median, frequency, model, bound, geometric, geometricSum, perimeter, area, factorLesson, vertexLesson,...Object.values(additions).flat()]
    .map(({ topic, notes }) => [topic.id, notes]),
);

export const chapterFamilies = {
  [nth.topic.id]: terms,
  [sum.topic.id]: sums,
  [median.topic.id]: medianTasks,
  [frequency.topic.id]: frequencies,
  [model.topic.id]: models,
  [bound.topic.id]: bounds,
  [geometric.topic.id]: ratios,
  [geometricSum.topic.id]: totals,
  [perimeter.topic.id]: borders,
  [area.topic.id]: surfaces,
  [factorLesson.topic.id]: factors,
  [vertexLesson.topic.id]: vertices,
};
