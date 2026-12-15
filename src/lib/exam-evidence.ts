import {linearReview} from "./linear-review";
import {dateKey, todayKey} from "./dates";
import {examLessonProgress, type ExamPreparation} from "./exams";
import type {ExamTopic} from "./exam-lessons";
import {drillScore, latestRuns, trainingResult, unfinishedDrill, type TrainingRun} from "./training";

export function resumeIndex(run: TrainingRun) {
  const id = run.order[run.index];
  const a = run.answers[id];
  return run.index + (a && (run.kind === "progressions" || trainingResult(run,id,a.last)) ? 1 : 0);
}

export function runHref(run: TrainingRun) {
  return run.kind === "progressions" ? "/preparation/unt-profile/progressions" : "/questions?track="+run.track+"&run="+run.id;
}

export function topicEvidence(exam: ExamPreparation, topic: ExamTopic) {
  const status = examLessonProgress(exam,topic);
  const passed = status.complete && status.correctChecks === topic.check.length;
  const runs = latestRuns(exam).filter(r => r.kind==="drill" && r.track===topic.track && r.topic===topic.id);
  const finished = runs.filter(r => !unfinishedDrill(r) && r.order.length >= 5);
  const perfect = finished.filter(r => r.finishedAt && drillScore(r).correct === r.order.length);
  const verified = perfect.some((a,i) => perfect.slice(i+1).some(b =>
    dateKey(new Date(a.finishedAt!)) !== dateKey(new Date(b.finishedAt!)) &&
    a.order.every(id=>!b.order.includes(id))));
  const repairs = linearReview(exam,todayKey(),topic);
  const needsWork = !verified && repairs.some(item=>item.round===0) && !perfect.length;
  const label: "verifiedSkill" | "needsWork" | "passedCheck" | "againLater" | "repairedCheck" = verified ? "verifiedSkill" : needsWork ? "needsWork" : passed ? "passedCheck" : status.complete && !repairs.length ? "repairedCheck" : "againLater";
  const pending = runs.find(unfinishedDrill);
  return {status,passed,verified,needsWork,label,pending,
    practice: pending ? runHref(pending) : "/questions?track="+topic.track+"&topic="+topic.id};
}

