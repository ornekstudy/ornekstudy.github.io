export const countingPath = "/learn/combinatorics";

export const countingTopics = [
  { id: "rules", title: "Правила суммы и произведения", reference: "§7", goal: "Разберись, когда складывать варианты, а когда умножать." },
  { id: "permutations", title: "Факториал и перестановки", reference: "§8", goal: "Посчитай, сколькими способами можно расставить все предметы в ряд." },
  { id: "arrangements", title: "Размещения без повторений", reference: "§8", goal: "Распредели призовые места, когда участников больше, чем наград." },
  { id: "combinations", title: "Сочетания без повторений", reference: "§9", goal: "Собери команду и научись замечать повторный подсчёт." },
  { id: "constraints", title: "Задачи с ограничениями", reference: "§10", goal: "Научись считать варианты с заданным условием и исключать неподходящие." },
  { id: "binomial", title: "Бином Ньютона", reference: "§11", goal: "Найди коэффициент при нужной степени, не раскрывая все скобки." },
] as const;

export type CountingId = typeof countingTopics[number]["id"];

export function countingKey(id: CountingId | "review") {
  return "school-9-combinatorics-" + id;
}

export function resumeCounting(last: string | null, completed: Record<string, string>) {
  const index = countingTopics.findIndex(topic => countingKey(topic.id) === last);
  if (index < 0 && last !== countingKey("review")) return;
  const next = index < 0 ? undefined : countingTopics.slice(index).find(topic => !completed[countingKey(topic.id)]);
  if (next) return { title: next.title, href: countingPath + "/" + next.id };
  if (!completed[countingKey("review")]) return { title: "Самопроверка по комбинаторике", href: countingPath + "/review" };
}
