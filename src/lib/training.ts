import { generateDrill, resolveDrill } from "./exam-drill";
import { sampleResult, isTrackId, type ExamPreparation, type TrackId } from "./exams";
import { untProgressionTasks } from "./lessons/unt-progressions";

export type TrainingAnswer = { first: string; last: string; helped: boolean };
export type TrainingRun = {
  finishedAt?: number; id: string; started: number; track: TrackId; topic: string; kind: "drill" | "progressions";
  order: string[]; index: number; answers: Record<string, TrainingAnswer>; hints: Record<string, true>;
};
type Runs = Record<string, TrainingRun>;

export function createRun(track: TrackId, kind: TrainingRun["kind"], topic: string, order: string[]): TrainingRun {
  return { id: crypto.randomUUID(), started: Date.now(), track, kind, topic, order, index: 0, answers: {}, hints: {} };
}
export function latestRuns(exam: ExamPreparation) {
  return Object.values(exam.runs ?? {}).sort((a,b) => b.started - a.started || b.id.localeCompare(a.id));
}
export function unfinishedDrill(run: TrainingRun) {
  if (run.kind !== "drill" || run.index >= run.order.length) return false;
  const id = run.order[run.index];
  const answer = run.answers[id];
  return run.index < run.order.length - 1 || !answer || !trainingResult(run, id, answer.last);
}

export function pendingLessonDrill(exam: ExamPreparation, track: TrackId, topic: string) {
  return latestRuns(exam).find(run => run.track === track && run.topic === topic && run.order.length === 5 && unfinishedDrill(run));
}

export function lessonDrill(exam: ExamPreparation, track: TrackId, topic: string) {
  const active = pendingLessonDrill(exam, track, topic);
  if (active) return active;
  const recent = latestRuns(exam).filter(run => run.kind === "drill").slice(0, 3).flatMap(run => run.order);
  return createRun(track, "drill", topic, generateDrill(track, topic, 5, recent));
}

export function putRun(exam: ExamPreparation, run: TrainingRun): ExamPreparation {
  return { ...exam, runs: { ...exam.runs, [run.id]: run } };
}
export function recordAnswer(run: TrainingRun, id: string, answer: string): TrainingRun {
  if (run.order[run.index] !== id) return run;
  const old = run.answers[id];
  if (old && (run.kind === "progressions" || trainingResult(run,id,old.last))) return run;
  return { ...run, answers: { ...run.answers, [id]: { first: old?.first ?? answer, last: answer, helped: Boolean(old?.helped || run.hints[id]) } } };
}
export function trainingResult(run: Pick<TrainingRun,"kind"|"track"|"topic">, id: string, answer: string): boolean | null {
  if (run.kind === "drill") {
    const q = resolveDrill(run.track, run.topic, id);
    return q ? sampleResult(q.question,answer) : null;
  }
  const task = untProgressionTasks.find(q => q.id === id);
  if (!task || !/^\d+(,\d+)*$/.test(answer)) return null;
  const indices = answer.split(",").map(Number);
  if (indices.some(i=> i>=task.options.length)) return null;
  if ("matches" in task) return indices.length !== task.matches.length ? null : task.matches.every((m,i)=>indices[i]===m.answer);
  if (new Set(indices).size !== indices.length || (!task.multiple && indices.length !== 1)) return null;
  return indices.length === task.answer.length && task.answer.every(i=>indices.includes(i));
}

export function drillScore(run: TrainingRun) {
  let correct = 0;
  let corrected = 0;
  let skipped = 0;
  const retry: string[] = [];
  for (const id of run.order) {
    const answer = run.answers[id];
    if (answer && !answer.helped && trainingResult(run, id, answer.first)) {
      correct++;
    } else {
      retry.push(id);
      if (!answer) skipped++;
      else if (trainingResult(run, id, answer.last)) corrected++;
    }
  }
  return { correct, corrected, skipped, retry, percent: Math.round(100 * correct / run.order.length) };
}

function object(v: unknown): v is Record<string, unknown> { return !!v && typeof v === "object" && !Array.isArray(v); }

export function readRuns(raw: unknown): Runs {
  if (!object(raw)) throw new Error("Invalid training history");
  const runs: Runs = {};
  for (const [id,v] of Object.entries(raw)) {
    if (!object(v) || id !== v.id || !/^[a-f0-9-]{36}$/i.test(id) || !isTrackId(v.track) || typeof v.topic !== "string"
      || (v.kind !== "drill" && v.kind !== "progressions") || !Number.isSafeInteger(v.started) || typeof v.started !== "number" || v.started < 0 || v.started > 8640000000000000
      || !Array.isArray(v.order) || !Number.isInteger(v.index) || typeof v.index !== "number" || v.index < 0 || v.index > v.order.length
      || !object(v.answers) || !object(v.hints)) throw new Error("Invalid training run");
    const { track, topic } = v;
    const validOrder = v.kind === "drill"
      ? v.order.length <= 30 && v.order.every(q => typeof q === "string" && q.length <= 128 && resolveDrill(track, topic, q))
      : track === "unt-profile" && topic === "progressions" && v.order.length === untProgressionTasks.length && v.order.every((id, i) => id === untProgressionTasks[i].id);
    if (!v.order.length || new Set(v.order).size !== v.order.length || !validOrder) throw new Error("Invalid training order");
    const run: TrainingRun = { id,started:v.started,track:v.track,topic:v.topic,kind:v.kind,order:v.order,index:v.index,answers:{},hints:{} };
    if (typeof v.finishedAt === "number" && Number.isSafeInteger(v.finishedAt) && v.finishedAt >= v.started && v.finishedAt <= 8640000000000000) run.finishedAt = v.finishedAt;
    for (const [key,val] of Object.entries(v.hints)) {
      if (!run.order.includes(key) || val !== true) throw new Error("Invalid hint");
      run.hints[key] = true;
    }
    for (const [key,a] of Object.entries(v.answers)) {
      if (!run.order.includes(key) || !object(a) || typeof a.first !== "string" || typeof a.last !== "string" || typeof a.helped !== "boolean"
        || [a.first,a.last].some(x=>x.length>128 || trainingResult(run,key,x)===null)) throw new Error("Invalid training response");
      run.answers[key]={first:a.first,last:a.last,helped:a.helped};
    }
    runs[id]=run;
  }
  return runs;
}
