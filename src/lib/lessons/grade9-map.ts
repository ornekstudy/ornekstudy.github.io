import { countingTopics } from "./counting-map";

function topic(id: string, title: string, goal: string, reference: string) {
  return { id, title, goal, reference };
}

export const units = [
  {
    id: "systems", title: "Уравнения и неравенства", description: "Решай системы с двумя переменными и отмечай области решений на плоскости.",
    topics: [
      topic("points", "Уравнение с двумя переменными", "Проверь пару чисел и научись читать график уравнения.", "§1"),
      topic("intersections", "Сколько решений у системы?", "Различай пересечение, касание и отсутствие общих точек.", "§2"),
      topic("substitution", "Подстановка и сложение", "Сведи два уравнения к одному и восстанови обе координаты.", "§3"),
      topic("models", "От условия к системе", "Запиши условия задачи на языке уравнений и проверь смысл корней.", "§4"),
      topic("regions", "Неравенства на плоскости", "Как проверить одну точку и показать на рисунке сразу все подходящие точки?", "§5"),
      topic("overlap", "Системы неравенств", "Найди общую область и разберись, какие границы входят в решение.", "§6"),
    ],
  },
  {
    id: "angles", title: "Тригонометрия", description: "Проследи за точкой на окружности и разберись, откуда берутся формулы.",
    topics: [
      topic("radians", "Градусы и радианы", "Свяжи длину дуги с углом поворота.", "§19"),
      topic("circle", "Единичная окружность", "Прочитай синус, косинус, тангенс и котангенс по координатам.", "§20"),
      topic("properties", "Свойства функций", "Определи знаки, периоды и допустимые значения.", "§21"),
      topic("identity", "Основные тождества", "Восстанови неизвестную координату и выбери её знак.", "§22"),
      topic("reduction", "Формулы приведения", "Замени большой угол острым с помощью симметрии.", "§23"),
      topic("addition", "Сумма и разность углов", "Вычисли функцию суммы через значения для двух знакомых углов.", "§24–25"),
      topic("double", "Двойной и половинный углы", "Преобразуй квадрат функции или произведение синуса и косинуса.", "§26"),
      topic("products", "Суммы, произведения и тождества", "Перейди от суммы к произведению и упрости выражение.", "§27–29"),
    ],
  },
  {
    id: "chance", title: "Теория вероятностей", description: "Сравни ожидаемый результат с частотой и измерь вероятность на отрезке.",
    topics: [
      topic("events", "Исходы и события", "Отдели один исход от события и составь противоположное событие.", "§30"),
      topic("classical", "Классическая вероятность", "Посчитай равновозможные исходы, в том числе при выборе без возвращения.", "§31"),
      topic("frequency", "Относительная частота", "Оцени вероятность по наблюдениям и объедини две серии опытов.", "§31"),
      topic("geometry", "Геометрическая вероятность", "Сравни длины и площади при равномерном выборе точки.", "§32"),
    ],
  },
];

export const unitPath = (id: string) => "/learn/grade9/" + id;
export const unitKey = (id: string, slug: string) => "school-9-" + id + "-" + slug;

const oldUnits = [
  { id: "combinatorics", title: "Элементы комбинаторики", topics: countingTopics,
    description: "Меняй правила выбора и сравнивай число пар, команд и перестановок." },
  { id: "progressions", title: "Последовательности и прогрессии",
    description: "Находи закономерности, вычисляй суммы и решай задачи профильного ЕНТ.",
    topics: [
      ["sequences", "Числовые последовательности"], ["arithmetic-term", "Арифметическая прогрессия"],
      ["arithmetic-sum", "Сумма арифметической прогрессии"], ["geometric-term", "Геометрическая прогрессия"],
      ["geometric-sum", "Сумма геометрической прогрессии"], ["geometric-infinite", "Бесконечная сумма и периодические дроби"],
      ["induction", "Математическая индукция"],
    ].map(([id, title]) => ({ id, title })) },
];

export const gradeNine = [units[0], ...oldUnits, ...units.slice(1)].map(unit => {
  const href = oldUnits.some(old => old.id === unit.id) ? "/learn/" + unit.id : unitPath(unit.id);
  const link = (id: string, title: string) => ({ key: unitKey(unit.id, id), href: href + "/" + id, title });
  return { ...unit, href, lessons: unit.topics.map(t => link(t.id, t.title)),
    review: link("review", "Самопроверка · " + unit.title) };
});

type ProgressSlice = { completedLessons: Record<string, string>; lastLesson: string | null; lessonPositions: Record<string, string> };

export function chapterState(unit: typeof gradeNine[number], p: ProgressSlice) {
  const { lessons, review } = unit;
  const remaining = lessons.filter(t => !p.completedLessons[t.key]);
  const done = lessons.length - remaining.length;
  const all = [...lessons, review];
  const last = all.find(t => t.key === p.lastLesson);
  const started = !!last || !!done || !!p.completedLessons[review.key] || lessons.some(t => p.lessonPositions[t.key]);
  const passed = !!p.completedLessons[review.key];
  const current = last && !p.completedLessons[last.key] ? last : undefined;
  const next = current ?? remaining.find(t => p.lessonPositions[t.key]) ?? remaining[0] ?? review;
  return { next, done, started, passed, finished: !remaining.length && passed, last };
}

export function schoolResume(p: ProgressSlice) {
  if (!p.lastLesson?.startsWith("school-9-")) return;
  for (const unit of gradeNine) {
    const state = chapterState(unit, p);
    if (state.last && !state.finished) return state.next;
  }
}
