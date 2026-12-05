import { drillQuestions } from "./exam-drill";
import { sampleResult, isTrackId, type ExamPreparation, type TrackId } from "./exams";
import { untProgressionTasks } from "./lessons/unt-progressions";

export type TrainingAnswer = { first: string; last: string; helped: boolean };
export type TrainingRun = {
  id: string; started: number; track: TrackId; topic: string; kind: "drill" | "progressions";
  order: string[]; index: number; answers: Record<string, TrainingAnswer>; hints: Record<string, true>;
};
type Runs = Record<string, TrainingRun>;

export function createRun(track: TrackId, kind: TrainingRun["kind"], topic: string, order: string[]): TrainingRun {
  return { id: crypto.randomUUID(), started: Date.now(), track, kind, topic, order, index: 0, answers: {}, hints: {} };
}
export function latestRuns(exam: ExamPreparation) {
  return Object.values(exam.runs ?? {}).sort((a,b) => b.started - a.started || b.id.localeCompare(a.id));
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
    const q = drillQuestions(run.track,run.topic).find(q => q.question.id === id);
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

function object(v: unknown): v is Record<string, unknown> { return !!v && typeof v === "object" && !Array.isArray(v); }

export function readRuns(raw: unknown): Runs {
  if (!object(raw)) throw new Error("Invalid training history");
  const runs: Runs = {};
  for (const [id,v] of Object.entries(raw)) {
    if (!object(v) || id !== v.id || !/^[a-f0-9-]{36}$/i.test(id) || !isTrackId(v.track) || typeof v.topic !== "string"
      || (v.kind !== "drill" && v.kind !== "progressions") || !Number.isSafeInteger(v.started) || typeof v.started !== "number" || v.started < 0 || v.started > 8640000000000000
      || !Array.isArray(v.order) || !Number.isInteger(v.index) || typeof v.index !== "number" || v.index < 0 || v.index > v.order.length
      || !object(v.answers) || !object(v.hints)) throw new Error("Invalid training run");
    const allowed = v.kind === "drill" ? drillQuestions(v.track,v.topic).map(q=>q.question.id) : untProgressionTasks.map(q=>q.id);
    if (!v.order.length || v.order.length > allowed.length || new Set(v.order).size !== v.order.length || !v.order.every(q=>allowed.includes(q))
      || (v.kind === "progressions" && (v.track !== "unt-profile" || v.topic !== "progressions" || v.order.join() !== allowed.join()))) throw new Error("Invalid training order");
    const run: TrainingRun = { id,started:v.started,track:v.track,topic:v.topic,kind:v.kind,order:v.order,index:v.index,answers:{},hints:{} };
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
