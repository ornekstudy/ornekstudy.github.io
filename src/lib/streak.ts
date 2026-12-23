import { addDays, parseDate } from "./dates";
import type { Progress, Task } from "./progress-data";
import type { ExamPreparation } from "./exams";
import { examLessonProgress, sampleResult, samples } from "./exams";
import { examTopics } from "./exam-lessons";
import { trainingResult } from "./training";

export type StudyCalendar = Record<string, "studied" | "rest" | "planned">;
export const milestones = [7, 30, 100] as const;

export function readCalendar(raw: unknown): StudyCalendar {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const calendar: StudyCalendar = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value !== "studied" && value !== "rest" && value !== "planned")
      continue;
    try {
      parseDate(key);
    } catch {
      continue;
    }
    calendar[key] = value;
  }
  return calendar;
}

export function withStudyDay(
  calendar: StudyCalendar,
  day: string,
): StudyCalendar {
  return calendar[day] === "studied"
    ? calendar
    : { ...calendar, [day]: "studied" };
}

// A saved seven-day plan is a finite window, not a recurring commitment.
export function withWeek(
  calendar: StudyCalendar,
  from: string,
  tasks: Pick<Task, "date">[],
): StudyCalendar {
  const days = { ...calendar };
  const planned = new Set(tasks.map((task) => task.date));
  for (let i = 0; i < 7; i++) {
    const day = addDays(from, i);
    if (days[day] !== "studied")
      days[day] = planned.has(day) ? "planned" : "rest";
  }
  return days;
}

// Recalculate only the days affected by an edit, never a past week.
export function editedSchedule(
  p: Progress,
  tasks: Task[],
  id: string,
  today: string,
): Progress {
  const calendar = { ...p.studyCalendar };
  const before = p.tasks.find((t) => t.id === id)?.date;
  const after = tasks.find((t) => t.id === id)?.date;
  for (const day of [before, after]) {
    if (!day || day < today || !calendar[day] || calendar[day] === "studied")
      continue;
    calendar[day] = tasks.some((t) => t.date === day) ? "planned" : "rest";
  }
  return { ...p, tasks, studyCalendar: calendar };
}

export function mergeCalendars(
  account: StudyCalendar,
  guest: StudyCalendar,
): StudyCalendar {
  const result = { ...guest, ...account };
  for (const [key, entry] of Object.entries(guest))
    if (entry === "studied") result[key] = entry;
  return result;
}

// Legacy lessons and school attempts have reliable day stamps. A run's start
// timestamp does not tell us when a question was answered, so don't use it.
export function studyHistory(
  p: Pick<Progress, "studyCalendar" | "completedLessons" | "attempts">,
) {
  const days = { ...p.studyCalendar };
  for (const date of Object.values(p.completedLessons)) days[date] = "studied";
  for (const a of p.attempts) if (a.correct) days[a.date] = "studied";
  return days;
}

export function streakFor(days: StudyCalendar, today: string) {
  let current = 0,
    best = 0,
    previous: string | undefined;
  for (const date of Object.keys(days)
    .filter((key) => key <= today)
    .sort()) {
    if (previous && addDays(previous, 1) !== date) current = 0;
    if (days[date] === "studied") current++;
    else if (days[date] !== "rest" && date < today) current = 0;
    best = Math.max(current, best);
    previous = date;
  }
  // Today is still open, even when no lesson has been attempted yet.
  if (previous && previous < addDays(today, -1)) current = 0;
  return {
    current,
    best,
    active: days[today] === "studied",
    rest: days[today] === "rest",
  };
}

// Called only on an actual learner action, never on hydration, import or sync.
export function hasExamCredit(before: ExamPreparation, after: ExamPreparation) {
  for (const run of Object.values(after.practiceRuns ?? {})) {
    const old = before.practiceRuns?.[run.id];
    if (run === old) continue;
    if (run.items.some((item, i) => item.solved && !old?.items[i]?.solved))
      return true;
  }
  for (const run of Object.values(after.runs ?? {})) {
    const old = before.runs?.[run.id];
    if (run === old) continue;
    for (const [id, answer] of Object.entries(run.answers)) {
      if (
        answer.last !== old?.answers[id]?.last &&
        trainingResult(run, id, answer.last)
      )
        return true;
    }
  }
  if (before.answers !== after.answers || before.followup !== after.followup) {
    for (const q of samples) {
      const answer = after.answers[q.id];
      if (
        answer !== undefined &&
        answer !== before.answers[q.id] &&
        sampleResult(q, answer)
      )
        return true;
    }
    for (const track of Object.values(examTopics))
      for (const topic of track) {
        for (const q of [...topic.practice, ...topic.check]) {
          const answer = after.followup?.[q.id]?.answer ?? after.answers[q.id];
          const old = before.followup?.[q.id]?.answer ?? before.answers[q.id];
          if (answer !== undefined && answer !== old && sampleResult(q, answer))
            return true;
        }
        if (
          examLessonProgress(after, topic).complete &&
          !examLessonProgress(before, topic).complete
        )
          return true;
      }
  }
  return false;
}
