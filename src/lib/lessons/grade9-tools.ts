import type { ProgressionQuestion } from "./progression-preview";
import type { ProgressionLesson } from "./progression-chapter";
import type { ExplanationStep } from "../content-types";

export function s(title: string, text: string, formula?: string): ExplanationStep {
  return { title, text, formula };
}

export function q(prompt: string, answer: number, first: string, second: string, start: string, finish: string,
  feedback: Record<number, string> = {}): ProgressionQuestion {
  return { id: "", title: "Попробуй сам", prompt, answer, feedback, retry: first,
    hints: [first, second], solution: [s("Ход решения", start), s("Вычисление и ответ", finish)] };
}

export function example(title: string, steps: ExplanationStep[], task: ProgressionQuestion) {
  return { title, steps, task };
}

export type Body = Omit<ProgressionLesson, "id" | "title" | "reference" | "goal">;
export function lesson(foundations: string, concept: ExplanationStep[], deeper: ExplanationStep,
  first: Body["examples"][0], second: Body["examples"][1], a: ProgressionQuestion, b: ProgressionQuestion,
  takeaway: string): Body {
  return { foundations, concept, deeper: [deeper], examples: [first, second], check: [a, b], takeaway };
}

export function questions(key: string, items: readonly ProgressionQuestion[]) {
  return items.map((item, i) => ({ ...item, id: key + "-" + (i+1) }));
}

export function identify(key: string, body: Body): Body {
  const [a,b] = body.examples;
  const [first, second] = questions(key + "-practice", [a.task, b.task]);
  return { ...body, examples: [{ ...a, task: first }, { ...b, task: second }], check: questions(key + "-check", body.check) };
}
