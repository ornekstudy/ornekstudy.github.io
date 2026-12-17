import { schoolSeries } from "./series/school";
import { extraLessons, extraProblems } from "./lessons/extensions";
import { grade10Lessons, grade10Problems } from "./lessons/grade10";
import { grade11Lessons, grade11Problems } from "./lessons/grade11";
import { olympiadLessons, olympiadProblems } from "./lessons/olympiad";

export type { Lesson, Problem, Track } from "./content-types";
export const lessons = [
  ...grade10Lessons,
  ...grade11Lessons,
  ...olympiadLessons,
  ...extraLessons,
  ...schoolSeries.map(s=>s.lesson),
];
export const problems = [
  ...grade10Problems,
  ...grade11Problems,
  ...olympiadProblems,
  ...extraProblems,
  ...schoolSeries.flatMap(s=>s.tasks),
];
