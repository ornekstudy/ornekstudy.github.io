export type Track = "9 класс" | "10 класс" | "11 класс" | "Олимпиада";
export type ExplanationLevel = "foundations" | "standard" | "advanced";

export interface ExplanationStep {
  title: string;
  text: string;
  formula?: string;
}

export interface Explanation {
  foundations: ExplanationStep[];
  steps: ExplanationStep[];
  advanced: ExplanationStep[];
}

export interface WorkedExample {
  title: string;
  prompt: string;
  formula: string;
  explanation: Explanation;
}

export interface Lesson {
  id: string;
  title: string;
  track: Track;
  topic: string;
  minutes: number;
  description: string;
  formula: string;
  goals: string[];
  theory: Explanation;
  examples: WorkedExample[];
  commonMistakes: ExplanationStep[];
  recap: string[];
  problemIds: string[];
}

export interface Problem {
  id: string;
  title: string;
  track: Track;
  topic: string;
  difficulty: "Базовая" | "Средняя" | "Сложная";
  prompt: string;
  formula: string;
  answer: number;
  hints: ExplanationStep[];
  explanation: Explanation;
  lessonId: string;
}
