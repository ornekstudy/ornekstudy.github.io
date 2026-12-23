import {
  emptyWorkspace,
  readWorkspace,
  readExperiments,
  type WorkspaceData,
  type WorkspaceLocale,
  type MathExperiment,
} from "./workspace/data";
import { parseDate } from "./dates";
import { readCalendar, type StudyCalendar } from "./streak";
import type { ExplanationLevel } from "./content-types";
import { emptyPreparation, readPreparation, type ExamPreparation } from "./exams";

export type StudyActivity = { kind: "sample" | "lesson" | "exam-lesson"; id: string };

export function isStudyActivity(value: unknown): value is StudyActivity {
  return isRecord(value) && (value.kind === "sample" || value.kind === "lesson" || value.kind === "exam-lesson")
    && typeof value.id === "string" && /^[a-z0-9-]{1,80}$/.test(value.id);
}

export type Task = {
  id: string;
  title: string;
  date: string;
  minutes: number;
  category: "Теория" | "Практика" | "Повторение";
  done: boolean;
  activity?: StudyActivity;
};

export type Attempt = {
  id: string;
  problemId: string;
  correct: boolean;
  date: string;
  answeredAt?: string;
  answer?: string;
  hintsUsed?: number;
  solutionViewed?: boolean;
  independent?: boolean;
  durationMs?: number;
  context?: "practice" | "independent" | "review";
};
export type AttemptEvidence = Pick<Attempt, "answer" | "hintsUsed" | "solutionViewed" | "independent" | "durationMs" | "context">;
export type PracticeSupport = { date: string; hintsUsed: number; solutionViewed: boolean };
export function combineSupport(a: PracticeSupport | undefined, b: PracticeSupport | undefined): PracticeSupport | undefined {
  if (!a) return b;
  if (!b) return a;
  if (a.date !== b.date) return a.date > b.date ? a : b;
  return { date: a.date, hintsUsed: Math.max(a.hintsUsed, b.hintsUsed), solutionViewed: a.solutionViewed || b.solutionViewed };
}

export type Theme = "light" | "dark" | "system";

export type Progress = {
  version: 1;
  studyCalendar: StudyCalendar;
  tasks: Task[];
  completedLessons: Record<string, string>;
  attempts: Attempt[];
  theme: Theme;
  explanationLevel: ExplanationLevel;
  soundMuted: boolean;
  soundVolume: number;
  lastLesson: string | null;
  focusMode: boolean;
  lessonPositions: Record<string, string>;
  graphs: MathExperiment[];
  workspace: WorkspaceData;
  workspaceLocale: WorkspaceLocale;
  solutionMode: "after-attempt" | "always";
  practiceSupport: Record<string, PracticeSupport>;
  examPreparation: ExamPreparation;
};

export function hasStudyData(guest: Progress): boolean {
  const exam = guest.examPreparation;
  return Boolean(guest.tasks.length || guest.attempts.length || guest.graphs.length || Object.keys(guest.studyCalendar).length
      || guest.workspace.notes.length || guest.workspace.problems.length || guest.workspace.collections.length
      || guest.lastLesson || Object.keys(guest.completedLessons).length || Object.keys(guest.lessonPositions).length
      || Object.keys(guest.practiceSupport).length || Object.keys(exam.goals).length || Object.keys(exam.answers).length
      || Object.keys(exam.followup ?? {}).length || Object.keys(exam.practiceRuns ?? {}).length || Object.keys(exam.runs ?? {}).length || Object.keys(exam.skippedTopics ?? {}).length);
}

export function emptyProgress(): Progress {
  return {
    version: 1,
    studyCalendar: {},
    tasks: [],
    completedLessons: {},
    attempts: [],
    theme: "system",
    explanationLevel: "standard",
    soundMuted: false,
    soundVolume: 0.25,
    lastLesson: null,
    focusMode: false,
    lessonPositions: {},
    graphs: [],
    workspace: emptyWorkspace(),
    workspaceLocale: "ru",
    solutionMode: "after-attempt",
    practiceSupport: {},
    examPreparation: emptyPreparation(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    parseDate(value);
    return true;
  } catch {
    return false;
  }
}

function isTask(value: unknown): value is Task {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.title === "string" &&
    value.title.trim().length > 0 &&
    isDate(value.date) &&
    typeof value.minutes === "number" &&
    Number.isFinite(value.minutes) &&
    value.minutes > 0 &&
    ["Теория", "Практика", "Повторение"].includes(String(value.category)) &&
    typeof value.done === "boolean" &&
    (value.activity === undefined || isStudyActivity(value.activity))
  );
}

function isAttempt(value: unknown): value is Attempt {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.problemId === "string" &&
    value.problemId.length > 0 &&
    typeof value.correct === "boolean" &&
    isDate(value.date) &&
    (value.context === undefined || value.context === "practice" || value.context === "independent" || value.context === "review") &&
    (value.answeredAt === undefined || (typeof value.answeredAt === "string" && value.answeredAt.length <= 40 && /^\d{4}-\d{2}-\d{2}T/.test(value.answeredAt) && Number.isFinite(Date.parse(value.answeredAt)))) &&
    (value.answer === undefined || (typeof value.answer === "string" && value.answer.length <= 128)) &&
    (value.hintsUsed === undefined || (Number.isInteger(value.hintsUsed) && Number(value.hintsUsed) >= 0 && Number(value.hintsUsed) <= 10)) &&
    (value.solutionViewed === undefined || typeof value.solutionViewed === "boolean") &&
    (value.independent === undefined || typeof value.independent === "boolean") &&
    (value.durationMs === undefined || (typeof value.durationMs === "number" && Number.isFinite(value.durationMs) && value.durationMs >= 0))
  );
}

export function readProgress(raw: string | null): Progress {
  if (raw === null) return emptyProgress();
  const value: unknown = JSON.parse(raw);
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !Array.isArray(value.tasks) ||
    !value.tasks.every(isTask) ||
    !Array.isArray(value.attempts) ||
    !value.attempts.every(isAttempt) ||
    !isRecord(value.completedLessons) ||
    !Object.values(value.completedLessons).every(isDate) ||
    !["light", "dark", "system"].includes(String(value.theme))
  ) {
    throw new Error("Unsupported progress data");
  }
  if (
    new Set(value.tasks.map((task) => task.id)).size !== value.tasks.length ||
    new Set(value.attempts.map((attempt) => attempt.id)).size !==
      value.attempts.length
  ) {
    throw new Error("Duplicate progress identifiers");
  }
  return {
    version: 1,
    tasks: value.tasks,
    studyCalendar: readCalendar(value.studyCalendar),
    attempts: value.attempts,
    completedLessons: Object.fromEntries(
      Object.entries(value.completedLessons),
    ) as Record<string, string>,
    theme: value.theme as Theme,
    // Older saves used an off default and did not record whether it was chosen.
    soundMuted: value.soundMuted === true,
    soundVolume:
      typeof value.soundVolume === "number" &&
      Number.isFinite(value.soundVolume)
        ? Math.max(0, Math.min(1, value.soundVolume))
        : 0.25,
    lastLesson:
      typeof value.lastLesson === "string"
        ? value.lastLesson.slice(0, 100)
        : null,
    focusMode: value.focusMode === true,
    lessonPositions: isRecord(value.lessonPositions)
      ? (Object.fromEntries(
          Object.entries(value.lessonPositions).filter(
            ([key, position]) =>
              key.length <= 100 &&
              typeof position === "string" &&
              position.length <= 100,
          ),
        ) as Record<string, string>)
      : {},
    graphs: readExperiments(value.graphs),
    workspace: readWorkspace(value.workspace),
    workspaceLocale: ["ru", "kk", "en"].includes(String(value.workspaceLocale))
      ? (value.workspaceLocale as WorkspaceLocale)
      : "ru",
    solutionMode: value.solutionMode === "always" ? "always" : "after-attempt",
    examPreparation: readPreparation(value.examPreparation),
    practiceSupport: isRecord(value.practiceSupport)
      ? Object.fromEntries(Object.entries(value.practiceSupport).filter(([key, support]) =>
          key.length <= 100 && isRecord(support) && isDate(support.date) &&
          Number.isInteger(support.hintsUsed) && Number(support.hintsUsed) >= 0 && Number(support.hintsUsed) <= 10 &&
          typeof support.solutionViewed === "boolean",
        )) as Record<string, PracticeSupport>
      : {},
    // Version 1 saves from the first MVP predate this preference.
    explanationLevel: ["foundations", "standard", "advanced"].includes(
      String(value.explanationLevel),
    )
      ? (value.explanationLevel as ExplanationLevel)
      : "standard",
  };
}
