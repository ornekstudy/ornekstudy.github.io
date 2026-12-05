"use client";

import Link from "next/link";
import { useState } from "react";
import { todayKey, parseDate } from "@/lib/dates";
import { linearLesson, percentLesson, linearReview } from "@/lib/linear-review";
import { useProgress } from "@/lib/progress";
import { localize } from "@/lib/exams";
import { useExamText } from "./exam-locale";
import { ExamQuestionForm } from "./exam-question-form";
import { Formula } from "./explanations";
import { PracticeScratchpad } from "./practice-scratchpad";

export function LinearReviewPage({ percentages = false }: { percentages?: boolean }) {
  const lesson = percentages ? percentLesson : linearLesson;
  const { progress, updateExam } = useProgress();
  const { locale, t, trackName } = useExamText();
  const [justSolved, setJustSolved] = useState("");
  const today = todayKey();
  const queue = linearReview(progress.examPreparation, today,lesson);
  const item = queue[0];
  const completed = lesson.check.every(q => progress.examPreparation.answers[q.id] !== undefined);
  return <article className="exam-page">
    <header className="exam-heading"><Link className="text-link" href={"/preparation/"+lesson.track}>{t("examQuickCancel")}</Link>
      <p className="eyebrow">{trackName(lesson.track)}</p><h1>{localize(lesson.title, locale)}</h1><p>{t("repairPurpose")}</p></header>
    {justSolved && <p role="status" className="exam-feedback" data-correct="true">{t("repairSaved")} · {justSolved}</p>}
    {item?.ready ? <section className="exam-panel" key={item.id}>
      <h2>{t(item.round ? "repairDelayed" : "repairNew")}</h2>
      {item.prompt ? <p>{localize(item.prompt,progress.examPreparation.goals[lesson.track]?.language ?? locale)}</p> : <p lang="en">Solve for x.</p>}{item.formula && <Formula value={item.formula} />}
      {item.recorded && <div className="exam-feedback" data-correct="false" role="status">{t("incorrect")} · {item.recorded.answer}
        <p>{t(percentages ? (item.skill === 0 ? "repairPercentBase" : "repairPercentChain") : item.skill === 0 ? "repairExpand" : "repairMinus")}</p></div>}
      <ExamQuestionForm question={item} previousAnswer={item.recorded?.answer} onAnswer={(answer, correct) => {
        updateExam(exam => {
          const pending = linearReview(exam, today,lesson)[0];
          if (pending?.id !== item.id || !pending.ready) return exam;
          return { ...exam, followup: { ...exam.followup, [item.id]: { answer, date: today } } };
        });
        setJustSolved(correct ? answer : "");
      }} />
      <PracticeScratchpad questionId={item.id} />
    </section> : <section className="exam-panel">
      <h2>{t(item ? "repairScheduled" : completed ? "repairClear" : "repairStartLesson")}</h2>
      {item && <time dateTime={item.due}>{new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(parseDate(item.due))}</time>}
      <div className="exam-actions"><Link className="button" href={completed ? "/today" : "/preparation/"+lesson.track+"/study"}>{t(completed ? "today" : "openLesson")}</Link></div>
    </section>}
  </article>;
}
