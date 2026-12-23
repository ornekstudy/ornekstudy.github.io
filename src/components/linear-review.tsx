"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { examTopics, examTopicHref } from "@/lib/exam-lessons";
import { Suspense, useState } from "react";
import { todayKey, parseDate } from "@/lib/dates";
import { linearReview } from "@/lib/linear-review";
import { useProgress } from "@/lib/progress";
import { localize, type TrackId, type Localized } from "@/lib/exams";
import { useExamText } from "./exam-locale";
import { ExamQuestionForm } from "./exam-question-form";
import { Formula } from "./explanations";
import { PracticeScratchpad } from "./practice-scratchpad";

export function LinearReviewPage({ track = "sat-math" }: { track?: TrackId }) {
  return <Suspense><Review track={track} /></Suspense>;
}

function Review({ track }: { track: TrackId }) {
  const topic = useSearchParams().get("topic");
  const lesson = examTopics[track].find(t => t.id === topic) ?? examTopics[track][0];
  return <ReviewTask key={lesson.id} lesson={lesson} />;
}

function ReviewTask({lesson}: {lesson: typeof examTopics[TrackId][number]}) {
  const { progress, updateExam } = useProgress();
  const { locale, t, trackName } = useExamText();
  const [justSolved, setJustSolved] = useState("");
  const today = todayKey();
  const queue = linearReview(progress.examPreparation, today,lesson);
  const item = queue[0];
  const completed = lesson.check.every(q => progress.examPreparation.answers[q.id] !== undefined);
  const language = lesson.track === "sat-math" ? "en" : progress.examPreparation.goals[lesson.track]?.language ?? locale;
  const original = item && lesson.check[item.skill];
  const answer = original && progress.examPreparation.answers[original.id];
  const hint: Localized | undefined = item?.hint;
  const explain = original && <div className="repair-explanation">
    <p>{localize(original.prompt,locale)}</p>
    {original.formula && <Formula value={original.formula} />}
    <p className="exam-muted">{t("repairFirst")} · {answer}</p>
    {original.steps.map((step,i) => <div key={i}>
      <p>{localize(step.text,locale)}</p>
      {step.formula && <Formula value={step.formula} />}
    </div>)}
  </div>;
  return <article className="exam-page repair-page">
    <header className="exam-heading"><Link className="text-link" href={"/preparation/"+lesson.track}>{t("examQuickCancel")}</Link>
      <p className="eyebrow">{trackName(lesson.track)}</p><h1>{localize(lesson.title, locale)}</h1></header>
    {justSolved && <div className="exam-feedback" data-correct="true"><p role="status">{t("repairSaved")} · {justSolved}</p></div>}
    {item?.ready ? <section className="exam-panel repair-task" key={item.id}>
      {!item.round && <><h2>{t("repairWhy")}</h2>{explain}</>}
      <h2>{t(item.round ? "repairDelayed" : "repairTry")}</h2>
      {item.prompt ? <p lang={language}>{localize(item.prompt,language)}</p> : <p lang="en">Solve for x.</p>}
      {item.formula && <Formula value={item.formula} />}
      {item.recorded && <div className="exam-feedback" data-correct="false"><p role="status">{t("incorrect")} · {item.recorded.answer}</p>
        {hint && <p>{localize(hint,locale)}</p>}
        {item.round === 1 && <details><summary>{t("repairWhy")}</summary>{explain}</details>}
      </div>}
      <ExamQuestionForm question={item} previousAnswer={item.recorded?.answer} onAnswer={(answer, correct) => {
        updateExam(exam => {
          const pending = linearReview(exam, today,lesson)[0];
          if (pending?.id !== item.id || !pending.ready) return exam;
          return { ...exam, followup: { ...exam.followup, [item.id]: { answer, date: today } } };
        },correct);
        setJustSolved(correct ? answer : "");
      }} />
      <PracticeScratchpad questionId={item.id} />
    </section> : <section className="exam-panel">
      <h2>{t(item ? "repairScheduled" : completed ? "repairClear" : "repairStartLesson")}</h2>
      {item && <time dateTime={item.due}>{new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(parseDate(item.due))}</time>}
      <div className="exam-actions"><Link className="button" href={completed ? "/today" : examTopicHref(lesson)}>{t(completed ? "today" : "openLesson")}</Link></div>
    </section>}
  </article>;
}
