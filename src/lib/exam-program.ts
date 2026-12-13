import { examTopicStarted, examTrackTopics, nextExamTopic, type ExamPreparation, type Localized, type TrackId } from "./exams";
import { linearReview, reviewLesson } from "./linear-review";

// Chapter boundaries refer to persistent lesson ids, never to a student's place in the course.
const headings: Record<TrackId, Record<string, Localized>> = {
  "unt-profile": {
    "quadratic-equations": ["Уравнения и неравенства", "Теңдеулер мен теңсіздіктер", "Equations and inequalities"],
    "quadratic-vertex": ["Квадратичная функция", "Квадраттық функция", "Quadratic function"],
  },
  "unt-literacy": {
    percentages: ["Величины и зависимости", "Шамалар мен тәуелділіктер", "Quantities and relationships"],
    "arithmetic-mean": ["Анализ данных", "Деректерді талдау", "Data analysis"],
  },
  "sat-math": {
    "linear-equations": ["Уравнения и системы", "Теңдеулер мен жүйелер", "Equations and systems"],
    "linear-functions": ["Линейные функции", "Сызықтық функциялар", "Linear functions"],
  },
};

export const scope: Record<TrackId, Localized> = {
  "unt-profile": [
    "Сейчас доступны квадратные уравнения, неравенства и вершина параболы. По прогрессиям есть отдельная практика. В ЕНТ также входят преобразования выражений, системы, тригонометрия, анализ, геометрия и векторы.",
    "Қазір квадрат теңдеулер, теңсіздіктер және параболаның төбесі бойынша сабақтар бар. Прогрессияларға арналған жаттығулар бөлек берілген. ҰБТ-да өрнектерді түрлендіру, жүйелер, тригонометрия, анализ, геометрия және векторлар да кездеседі.",
    "Current lessons cover quadratic equations, inequalities and the vertex of a parabola. Progressions have separate practice. The UNT also covers expressions, systems, trigonometry, analysis, geometry and vectors.",
  ],
  "unt-literacy": [
    "Сейчас доступны проценты, пропорции, скорость и среднее арифметическое. На ЕНТ также встречаются таблицы, диаграммы, логика, вероятность и геометрические задачи.",
    "Қазір пайыз, пропорция, жылдамдық және арифметикалық орта бойынша сабақтар бар. ҰБТ-да кестелер, диаграммалар, логика, ықтималдық және геометриялық есептер де кездеседі.",
    "Current lessons cover percentages, proportions, speed and the arithmetic mean. The UNT also includes tables, charts, logic, probability and geometry problems.",
  ],
  "sat-math": [
    "Сейчас доступна часть раздела Algebra. В SAT Math ещё три раздела — Advanced Math, Problem-Solving and Data Analysis, Geometry and Trigonometry.",
    "Қазір Algebra бөлімінің бір бөлігі қолжетімді. SAT Math емтиханында тағы үш бөлім бар — Advanced Math, Problem-Solving and Data Analysis, Geometry and Trigonometry.",
    "Current lessons cover part of Algebra. SAT Math also tests Advanced Math, Problem-Solving and Data Analysis, and Geometry and Trigonometry.",
  ],
};

export function examProgram(exam: ExamPreparation, track: TrackId, positions: Record<string, string>, today: string) {
  const entries = examTrackTopics(exam, track);
  const target = reviewLesson(track);
  const repair = target && linearReview(exam, today, target)[0];
  const due = repair?.ready ? repair : undefined;
  const active = due ? target?.id : nextExamTopic(exam, track, positions)?.topic.id;
  const chapters: { title: Localized; items: { entry: typeof entries[number]; number: number; started: boolean }[] }[] = [];
  entries.forEach((entry, index) => {
    const title = headings[track][entry.topic.id];
    if (title) chapters.push({ title, items: [] });
    chapters[chapters.length - 1].items.push({ entry, number: index + 1, started: examTopicStarted(entry, positions) });
  });
  return { chapters, active, due, total: entries.length, completed: entries.filter(item => item.status.complete).length };
}
