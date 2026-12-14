import { examTopicStarted, examTrackTopics, nextExamTopic, type ExamPreparation, type Localized, type TrackId } from "./exams";
import { linearReview, reviewLesson } from "./linear-review";

// Chapter boundaries refer to persistent lesson ids, never to a student's place in the course.
const headings: Record<TrackId, Record<string, Localized>> = {
  "unt-profile": {
    "quadratic-equations": ["Уравнения и неравенства", "Теңдеулер мен теңсіздіктер", "Equations and inequalities"],
    "quadratic-vertex": ["Квадратичная функция", "Квадраттық функция", "Quadratic function"],
    "sequence-term": ["Арифметическая прогрессия", "Арифметикалық прогрессия", "Arithmetic sequences"],
    "geometric-term": ["Геометрическая прогрессия", "Геометриялық прогрессия", "Geometric sequences"],
  },
  "unt-literacy": {
    percentages: ["Величины и зависимости", "Шамалар мен тәуелділіктер", "Quantities and relationships"],
    "arithmetic-mean": ["Среднее арифметическое", "Арифметикалық орта", "Arithmetic mean"],
    "median-range": ["Статистика и таблицы", "Статистика және кестелер", "Statistics and tables"],
    "boundary-length": ["Периметр и площадь", "Периметр және аудан", "Perimeter and area"],
  },
  "sat-math": {
    "linear-equations": ["Уравнения и системы", "Теңдеулер мен жүйелер", "Equations and systems"],
    "linear-functions": ["Линейные функции", "Сызықтық функциялар", "Linear functions"],
    "linear-models": ["Модели и неравенства", "Модельдер мен теңсіздіктер", "Models and inequalities"],
    "sat-factors": ["Квадратные уравнения и графики", "Квадрат теңдеулер мен графиктер", "Quadratic equations and graphs"],
  },
};

export const scope: Record<TrackId, Localized> = {
  "unt-profile": [
    "Сейчас доступны квадратные уравнения, неравенства, вершина параболы, арифметическая и геометрическая прогрессии. По прогрессиям есть отдельная практика. В ЕНТ также входят преобразования выражений, системы, тригонометрия, анализ, геометрия и векторы.",
    "Қазір квадрат теңдеулер, теңсіздіктер, параболаның төбесі, арифметикалық және геометриялық прогрессиялар бойынша сабақтар бар. Прогрессияларға арналған жаттығулар бөлек берілген. ҰБТ-да өрнектерді түрлендіру, жүйелер, тригонометрия, анализ, геометрия және векторлар да кездеседі.",
    "Current lessons cover quadratic equations, inequalities, the vertex of a parabola, arithmetic and geometric sequences. Progressions have separate practice. The UNT also covers expressions, systems, trigonometry, analysis, geometry and vectors.",
  ],
  "unt-literacy": [
    "Сейчас доступны проценты, пропорции, скорость, среднее, медиана, размах, таблицы частот, периметр, площадь и масштаб. В ЕНТ также входят диаграммы, логика и вероятность.",
    "Қазір пайыз, пропорция, жылдамдық, арифметикалық орта, медиана, өзгеріс ауқымы, жиілік кестелері, периметр, аудан және масштаб бойынша сабақтар бар. ҰБТ-да диаграммалар, логика және ықтималдық де кездеседі.",
    "Current lessons cover percentages, proportions, speed, mean, median, range, frequency tables, perimeter, area and scale. The UNT also includes charts, logic and probability.",
  ],
  "sat-math": [
    "В Ornek есть уроки из Algebra и Advanced Math про линейные и квадратные зависимости. На SAT Math также проверяют другие темы этих разделов, анализ данных, геометрию и тригонометрию.",
    "Ornek-те Algebra және Advanced Math бөлімдерінен сызықтық және квадраттық тәуелділіктер бар. SAT Math бұл бөлімдердің басқа тақырыптарын, деректерді талдау, геометрия мен тригонометрияны да қамтиды.",
    "These lessons cover linear and quadratic relationships from Algebra and Advanced Math. SAT Math also tests other topics in those domains, Problem-Solving and Data Analysis, and Geometry and Trigonometry.",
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
