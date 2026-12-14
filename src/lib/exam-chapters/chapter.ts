import type { ExamLessonQuestion, ExamStudyStep, ExamTopic } from "../exam-lessons";
import type { Localized } from "../exams";
import type { ReadingNotes } from "../exam-reader-content";

export const step = (text: Localized, formula?: string): ExamStudyStep => ({ text, formula });

type Guided = Omit<ExamLessonQuestion, "id"> & { hint: Localized };
export type Family = (a: number, b: number) => Guided;

export function problem(prompt: Localized, formula: string, answer: number, hint: Localized,
  wrong: number, note: Localized, ...steps: [ExamStudyStep, ExamStudyStep, ...ExamStudyStep[]]): Guided {
  return { prompt, formula, answer, hint, mistake: { answer: wrong, note }, steps };
}

type Section = readonly [heading: Localized, body: ExamStudyStep];
type ChapterLesson = Pick<ExamTopic, "track" | "title" | "goal" | "minutes" | "domain" | "quickCheck">
  & Omit<ReadingNotes, "theoryTitles" | "exampleTitles"> & {
    theory: Section[];
    example: { prompt: Localized; formula?: string; steps: Section[] };
    practice: [Guided, Guided];
    check: [Guided, Guided];
  };

// Keep stable question IDs and fixed inputs for the reader. The random drill uses its own seeds.
export function defineLesson(id: string, data: ChapterLesson) {
  const { idea, foundation, deeper, mistake, takeaway, theory, example, practice, check, ...meta } = data;
  const notes: ReadingNotes = {
    idea, foundation, deeper, mistake, takeaway,
    theoryTitles: theory.map(([title]) => title),
    exampleTitles: example.steps.map(([title]) => title),
  };
  const topic: ExamTopic = {
    id, ...meta,
    theory: theory.map(([, body]) => body),
    example: { ...example, steps: example.steps.map(([, body]) => body) },
    practice: practice.map((q, i) => ({ ...q, id: `study-${id}-practice-${i + 1}-v1` })),
    check: check.map((q, i) => ({ ...q, hint: undefined, id: `study-${id}-check-${i + 1}-v1` })),
  };
  return { topic, notes };
}
