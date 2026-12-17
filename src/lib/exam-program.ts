import { examTopicStarted, examTrackTopics, nextExamTopic, type ExamPreparation, type Localized, type TrackId } from "./exams";
import { nextRepair } from "./linear-review";

// Chapter boundaries refer to persistent lesson ids, never to a student's place in the course.
const headings: Record<TrackId, Record<string, Localized>> = {
  "unt-profile": {
    "unt-powers":["Степени и дроби","Дәрежелер мен бөлшектер","Powers and fractions"],
    "unt-radical":["Уравнения с корнями, степенями и логарифмами","Иррационал, көрсеткіштік және логарифмдік теңдеулер","Radical, exponential and logarithmic equations"],
    "unt-triangle":["Решение треугольников","Үшбұрыштарды шешу","Solving triangles"],
    "quadratic-equations": ["Уравнения и неравенства", "Теңдеулер мен теңсіздіктер", "Equations and inequalities"],
    "quadratic-vertex": ["Квадратичная функция", "Квадраттық функция", "Quadratic function"],
    "sequence-term": ["Арифметическая прогрессия", "Арифметикалық прогрессия", "Arithmetic sequences"],
    "geometric-term": ["Геометрическая прогрессия", "Геометриялық прогрессия", "Geometric sequences"],
  },
  "unt-literacy": {
    "chart-parts":["Данные и вероятность","Деректер мен ықтималдық","Data and probability"],
    "pattern-cycle":["Закономерности и расчёты","Заңдылықтар және есептеулер","Patterns and calculations"],
    percentages: ["Величины и зависимости", "Шамалар мен тәуелділіктер", "Quantities and relationships"],
    "arithmetic-mean": ["Среднее арифметическое", "Арифметикалық орта", "Arithmetic mean"],
    "median-range": ["Статистика и таблицы", "Статистика және кестелер", "Statistics and tables"],
    "boundary-length": ["Периметр и площадь", "Периметр және аудан", "Perimeter and area"],
  },
  "sat-math": {
    "sat-rates":["Отношения и анализ данных","Қатынастар мен деректерді талдау","Problem-Solving and Data Analysis"],
    "sat-growth":["Показательные модели","Көрсеткіштік модельдер","Exponential models"],
    "sat-similar":["Геометрия и тригонометрия","Геометрия және тригонометрия","Geometry and Trigonometry"],
    "linear-equations": ["Уравнения и системы", "Теңдеулер мен жүйелер", "Equations and systems"],
    "linear-functions": ["Линейные функции", "Сызықтық функциялар", "Linear functions"],
    "linear-models": ["Модели и неравенства", "Модельдер мен теңсіздіктер", "Models and inequalities"],
    "sat-factors": ["Квадратные уравнения и графики", "Квадрат теңдеулер мен графиктер", "Quadratic equations and graphs"],
  },
};

export const scope: Record<TrackId, Localized> = {
  "unt-profile": [
    "В курсе есть уравнения, функции, прогрессии, преобразования выражений и треугольники. Полный список тем смотри в спецификации ЕНТ.",
    "Қазір квадрат теңдеулер, теңсіздіктер, параболаның төбесі, арифметикалық және геометриялық прогрессиялар бойынша сабақтар бар. Прогрессияларға арналған жаттығулар бөлек берілген. ҰБТ-да өрнектерді түрлендіру, жүйелер, тригонометрия, анализ, геометрия және векторлар да кездеседі.",
    "Current lessons cover quadratic equations, inequalities, the vertex of a parabola, arithmetic and geometric sequences. Progressions have separate practice. The UNT also covers expressions, systems, trigonometry, analysis, geometry and vectors.",
  ],
  "unt-literacy": [
    "В курсе есть проценты, статистика, вероятность, логика, измерения и задачи из жизни. Полный список тем смотри в спецификации ЕНТ.",
    "Қазір пайыз, пропорция, жылдамдық, арифметикалық орта, медиана, өзгеріс ауқымы, жиілік кестелері, периметр, аудан және масштаб бойынша сабақтар бар. ҰБТ-да диаграммалар, логика және ықтималдық де кездеседі.",
    "Current lessons cover percentages, proportions, speed, mean, median, range, frequency tables, perimeter, area and scale. The UNT also includes charts, logic and probability.",
  ],
  "sat-math": [
    "Здесь собраны отдельные темы всех четырёх областей SAT Math. Условия на английском, разбор на русском.",
    "Ornek-те Algebra және Advanced Math бөлімдерінен сызықтық және квадраттық тәуелділіктер бар. SAT Math бұл бөлімдердің басқа тақырыптарын, деректерді талдау, геометрия мен тригонометрияны да қамтиды.",
    "These lessons cover linear and quadratic relationships from Algebra and Advanced Math. SAT Math also tests other topics in those domains, Problem-Solving and Data Analysis, and Geometry and Trigonometry.",
  ],
};

export function examProgram(exam: ExamPreparation, track: TrackId, positions: Record<string, string>, today: string) {
  const entries = examTrackTopics(exam, track);
  const repair = nextRepair(exam,track,today);
  const due = repair?.repair;
  const active = repair?.topic.id ?? nextExamTopic(exam, track, positions)?.topic.id;
  const chapters: { title: Localized; items: { entry: typeof entries[number]; number: number; started: boolean }[] }[] = [];
  entries.forEach((entry, index) => {
    const title = headings[track][entry.topic.id];
    if (title) chapters.push({ title, items: [] });
    chapters[chapters.length - 1].items.push({ entry, number: index + 1, started: examTopicStarted(entry, positions) });
  });
  return { chapters, active, due, total: entries.length, skipped: entries.filter(item => item.skipped).length, completed: entries.filter(item => item.status.complete).length };
}
