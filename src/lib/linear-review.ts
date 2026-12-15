import { addDays, parseDate } from "./dates";
import { isCorrectAnswer, parseNumericAnswer } from "./answers";
import { replacement, type ReviewProblem } from "./review-variants";
import { examTopics, type ExamTopic } from "./exam-lessons";
import type { ExamPreparation, Localized, TrackId } from "./exams";

export const linearLesson = examTopics["sat-math"][0];

// Each replacement checks the same operation as the original independent question.
const forms = [
  [{ formula: "4(x-2)+3=2x+9", answer: 7 }, { formula: "3(x-4)+2=x+8", answer: 9 }],
  [{ formula: "12-2(x+3)=x-9", answer: 5 }, { formula: "16-3(x+2)=2x-10", answer: 4 }],
] as const;
export type ReviewAnswer = { answer: string; date: string };
export type LessonFollowup = Record<string, ReviewAnswer>;

export const percentLesson = examTopics["unt-literacy"][0];
export function reviewHref(track: TrackId, topic: ExamTopic) {
  return "/preparation/" + track + "/review" + (topic === examTopics[track][0] ? "" : "?topic=" + topic.id);
}

export function nextRepair(exam: ExamPreparation, track: TrackId, today: string) {
  return examTopics[track].flatMap(topic => {
    const repair = linearReview(exam,today,topic)[0];
    return repair?.ready ? [{topic, repair}] : [];
  }).sort((a,b) => a.repair.due.localeCompare(b.repair.due))[0];
}

const percentForms: { prompt: Localized; answer: number }[][] = [
  [
    {prompt:["После скидки 20% книга стоит 4 800 ₸. Сколько она стоила до скидки?", "20% жеңілдіктен кейін кітап 4 800 ₸ тұрады. Алғашқы бағасы қанша?", "After a 20% discount a book costs 4,800 tenge. Find its original price."], answer:6000},
    {prompt:["После повышения на 10% цена стала 7 700 ₸. Какой была исходная цена?", "10% өскеннен кейін баға 7 700 ₸ болды. Бастапқы баға қанша?", "After a 10% increase the price is 7,700 tenge. What was the original price?"], answer:7000}
  ], [
    {prompt:["Куртка стоила 8 000 ₸. Цену снизили на 25%, затем повысили на 20%. Найди итоговую цену.", "Күрте 8 000 ₸ тұрды. Бағасы 25%-ға төмендеп, содан кейін 20%-ға өсті. Соңғы бағасын тап.", "A jacket cost 8,000 tenge. Its price fell by 25%, then rose by 20%. Find the final price."], answer:7200},
    {prompt:["Цена 6 000 ₸ сначала выросла на 20%, затем упала на 20%. Сколько стоит товар теперь?", "6 000 ₸ баға алдымен 20%-ға өсті, кейін 20%-ға төмендеді. Тауар қазір қанша тұрады?", "A price of 6,000 tenge rises by 20%, then falls by 20%. Find the final price."],answer:5760}
  ]
];
function reviewId(index: number, round: number, lesson = linearLesson) {
  return lesson.check[index].id + "-review-" + round;
}

export function readFollowup(raw: unknown): LessonFollowup {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid lesson follow-up");
  const allowed = new Set(Object.values(examTopics).flatMap(topics => topics.flatMap(topic => topic.practice.map(q => q.id))));
  for (const lesson of Object.values(examTopics).flat()) {
    lesson.check.forEach((_, i) => {
      for (const round of [0,1]) allowed.add(reviewId(i, round, lesson));
    });
  }
  const result: LessonFollowup = {};
  for (const [id, value] of Object.entries(raw)) {
    if (!allowed.has(id) || !value || typeof value.answer !== "string" || parseNumericAnswer(value.answer) === null
      || typeof value.date !== "string" || value.answer.length > 128 || value.date > "9998-12-31") throw new Error("Invalid follow-up answer");
    parseDate(value.date);
    result[id] = { answer: value.answer, date: value.date };
  }
  return result;
}

export function linearReview(exam: ExamPreparation, today: string, lesson = linearLesson) {
  const variant = (i: number, round: number): ReviewProblem =>
    lesson.id === percentLesson.id ? percentForms[i][round] : lesson.id === linearLesson.id ? forms[i][round] : replacement(lesson,i,round);
  const completed = [...lesson.practice, ...lesson.check].every(q => exam.answers[q.id] !== undefined);
  if (!completed) return [];
  return lesson.check.flatMap((q, i) => {
    if (isCorrectAnswer(exam.answers[q.id], q.answer)) return [];
    const first = exam.followup?.[reviewId(i, 0,lesson)];
    const round = first && isCorrectAnswer(first.answer, variant(i,0).answer) ? 1 : 0;
    const id = reviewId(i, round,lesson);
    const form = variant(i,round);
    const recorded = exam.followup?.[id];
    if (recorded && isCorrectAnswer(recorded.answer, form.answer)) return [];
    const due = round === 1 && first ? addDays(first.date, 1) : today;
    return [{ ...form, id, due, ready: due <= today, round, skill: i, recorded }];
  }).sort((a, b) => a.due.localeCompare(b.due) || a.round - b.round);
}
