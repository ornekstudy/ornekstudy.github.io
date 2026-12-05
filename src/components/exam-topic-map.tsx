"use client";

import { reviewLesson, linearReview, reviewHref } from "@/lib/linear-review";
import { todayKey } from "@/lib/dates";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { examTopicHref, type ExamTopic } from "@/lib/exam-lessons";
import { examTopicStarted, examTrackTopics, localize, nextExamTopic, skipExamTopic, topicCheckResult, type TrackId } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { useExamText } from "./exam-locale";
import { Formula } from "./explanations";

type TopicState = ReturnType<typeof examTrackTopics>[number];

export function examTopicCta(entry: TopicState, positions: Record<string, string>) {
  return entry.status.complete || entry.skipped ? "examLessonReview"
    : examTopicStarted(entry, positions) ? "examLessonResume" : "examLessonStart";
}

function QuickCheck({ topic, onDismiss, onSkip }: { topic: ExamTopic; onDismiss: () => void; onSkip: () => void }) {
  const { progress, updateExam } = useProgress();
  const { locale, t } = useExamText();
  const [answers, setAnswers] = useState(["", ""]);
  const [invalid, setInvalid] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useRef<HTMLHeadingElement>(null);
  const questionHeading = useRef<HTMLParagraphElement>(null);
  const passed = result === topic.quickCheck.length;
  const language = topic.track === "sat-math" ? locale : progress.examPreparation.goals[topic.track]?.language ?? locale;

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) {
      element.showModal();
      dialogTitle.current?.focus();
    }
  }, []);

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const correct = topicCheckResult(topic, answers);
    setInvalid(correct === null);
    if (correct === null) return;
    setResult(correct);
    requestAnimationFrame(() => questionHeading.current?.focus());
  }

  return (
    <dialog ref={dialog} className="exam-quick-dialog" aria-labelledby="exam-quick-title" onClose={onDismiss}>
      <div className="exam-quick-body">
        <header>
          <p className="exam-muted">{localize(topic.title, locale)}</p>
          <h2 id="exam-quick-title" tabIndex={-1} ref={dialogTitle}>{t("examQuickCheck")}</h2>
        </header>
        {result === null ? (
          <form className="exam-answer-form" noValidate onSubmit={check}>
            <p>{t("examQuickCheckIntro")}</p>
            {topic.quickCheck.map((question, index) => (
              <fieldset className="exam-quick-question" key={index}>
                <legend>{t("question")} {index + 1}</legend>
                <p lang={language}>{localize(question.prompt, language)}</p>
                {question.formula && <Formula value={question.formula} />}
                <label className="exam-number-answer" htmlFor={"exam-quick-answer-" + index}>
                  {t("answer")} {index + 1}
                  <input id={"exam-quick-answer-" + index} autoComplete="off" maxLength={128}
                    value={answers[index]} onChange={event => {
                      setAnswers(previous => previous.map((answer, i) => i === index ? event.target.value : answer));
                      setInvalid(false);
                    }} aria-describedby="exam-quick-help" />
                </label>
              </fieldset>
            ))}
            <small id="exam-quick-help">{t("numberHelp")}</small>
            {invalid && <p role="alert" className="exam-error">{t("examQuickInvalid")}</p>}
            <div className="exam-actions">
              <button className="button" type="submit">{t("check")}</button>
              <button className="button secondary" type="button" onClick={() => dialog.current?.close()}>{t("examQuickCancel")}</button>
            </div>
          </form>
        ) : (
          <>
            <div className="exam-feedback" data-correct={passed}>
              <p role="status">{t("correctCount")} {result}/{topic.quickCheck.length}</p>
            </div>
            <p ref={questionHeading} tabIndex={-1}>{t(passed ? "examQuickConfirm" : "examQuickIncorrect")}</p>
            <div className="exam-actions">
              {passed && <button className="button" type="button" onClick={() => {
                updateExam(exam => skipExamTopic(exam, topic, answers));
                dialog.current?.close();
                onSkip();
              }}>{t("examQuickSkip")}</button>}
              <Link className={passed ? "button secondary" : "button"} href={examTopicHref(topic)}>{t("examQuickStudy")}</Link>
              <button className="text-button" type="button" onClick={() => dialog.current?.close()}>{t("examQuickCancel")}</button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

export function ExamLessonCards({ track }: { track: TrackId }) {
  const { progress } = useProgress();
  const { locale, t } = useExamText();
  const [quickTopic, setQuickTopic] = useState<ExamTopic | null>(null);
  const lessonList = useRef<HTMLOListElement>(null);
  const entries = examTrackTopics(progress.examPreparation, track);
  const target = reviewLesson(track);
  const repair = target ? linearReview(progress.examPreparation, todayKey(),target)[0] : undefined;
  const next = target && repair?.ready ? target.id : nextExamTopic(progress.examPreparation, track, progress.lessonPositions)?.topic.id;

  return (
    <>
      <ol className="exam-lesson-cards" ref={lessonList} aria-label={t("examLessons")}>
        {entries.map((entry, index) => {
          const { topic, status, skipped } = entry;
          const recommended = topic.id === next;
          const title = localize(topic.title, locale);
          const action = t(examTopicCta(entry, progress.lessonPositions));
          return <li className="exam-panel exam-lesson-card" key={topic.id} data-recommended={recommended || undefined}>
            <small>{t("examTopicNumber")} {index + 1} · {topic.minutes} {t("minute")}</small>
            <h2>{title}</h2>
            <p>{localize(topic.goal, locale)}</p>
            {(status.complete || skipped) && <p className="exam-lesson-card-status">
              {t(skipped ? "examTopicSkipped" : "examTopicDone")}
            </p>}
            <div className="exam-lesson-card-actions">
              {topic.id === target?.id && repair?.ready && <Link className="button" href={reviewHref(track)}>
                {t(repair.round ? "repairDelayed" : "repairNew")}
              </Link>}
              <Link className={recommended && !repair?.ready ? "button" : "button secondary"} href={examTopicHref(topic)}
                aria-label={action + " · " + title}>{action}</Link>
              {!status.complete && !skipped && <button className="text-button" type="button"
                aria-label={t("examKnowTopic") + " · " + title} onClick={() => setQuickTopic(topic)}>{t("examKnowTopic")}</button>}
            </div>
          </li>;
        })}
      </ol>
      {quickTopic && <QuickCheck topic={quickTopic} onDismiss={() => setQuickTopic(null)}
        onSkip={() => requestAnimationFrame(() => {
          const list = lessonList.current;
          (list?.querySelector<HTMLAnchorElement>("[data-recommended] a") ??
            list?.querySelector<HTMLAnchorElement>("a"))?.focus();
        })} />}
    </>
  );
}
