"use client";

import { topicEvidence } from "@/lib/exam-evidence";
import { linearReview, reviewHref } from "@/lib/linear-review";
import { todayKey } from "@/lib/dates";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { examLessonPositionId, examTopicHref, type ExamTopic } from "@/lib/exam-lessons";
import { examTopicStarted, examTrackTopics, localize, skipExamTopic, topicCheckResult, type TrackId } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { useExamText } from "./exam-locale";
import { Formula } from "./explanations";
import { ArrowRight, Check, ChevronDown, SkipForward } from "lucide-react";
import { examReaderSteps, examReadingPosition } from "@/lib/exam-reading";
import { courseCount,courseSize } from "@/lib/course-counts";
import { examProgram } from "@/lib/exam-program";
import css from "./exam-route.module.css";
import { ExamChapterArt } from "./exam-chapter-art";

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
  const language = topic.track === "sat-math" ? "en" : progress.examPreparation.goals[topic.track]?.language ?? locale;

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

export function ExamRoute({ track }: { track: TrackId }) {
  const { progress } = useProgress();
  const { locale, t } = useExamText();
  const [quickTopic, setQuickTopic] = useState<ExamTopic | null>(null);
  const lessonList = useRef<HTMLElement>(null);
  const { chapters, active, completed, total } = examProgram(progress.examPreparation, track, progress.lessonPositions, todayKey());
  const steps = examReaderSteps(progress.explanationLevel);
  const currentChapter = Math.max(0, chapters.findIndex(c => c.items.some(i => i.entry.topic.id === active)));

  return <section className={css.route} ref={lessonList} aria-label={t("examLessons")}>
    <div className={css.routeTitle}>
      <h2>{localize(["Маршрут подготовки", "Дайындық бағыты", "Study path"], locale)}</h2>
      <span>{courseSize(chapters.length,total,locale)} · {localize(["Пройдено", "Аяқталды", "Completed"], locale)} {completed}/{total}</span>
    </div>
    {chapters.map((chapter, i) => (
      <details className={css.chapter} key={chapter.items[0].entry.topic.id} open={currentChapter === i}>
        <summary>
          <span className={css.chapterArt} data-sat={track === "sat-math"} aria-hidden="true">
            <ExamChapterArt topic={chapter.items[0].entry.topic.id}/>
          </span>
          <span>{localize(["Глава", "Тарау", "Chapter"],locale)} {i+1}</span>
          <strong>{localize(chapter.title, locale)}</strong>
          <small>{courseCount(chapter.items.length,"lesson",locale)} · {chapter.items.reduce((sum, item) => sum + item.entry.topic.minutes, 0)} {t("minute")}</small>
          <ChevronDown size={18} aria-hidden="true"/>
        </summary>
        <ol start={chapter.items[0].number}>
          {chapter.items.map(({ entry, number, started }) => {
            const { topic, status, skipped } = entry;
            const evidence = topicEvidence(progress.examPreparation,topic);
            const highlight = active === topic.id;
            const queued = linearReview(progress.examPreparation, todayKey(), topic)[0];
            const repair = queued?.ready && queued;
            const title = localize(topic.title, locale);
            const action = t(examTopicCta(entry, progress.lessonPositions));
            const position = examReadingPosition(topic, steps, status, progress.lessonPositions[examLessonPositionId(topic)]);
            const state = skipped ? t("examTopicSkipped") : status.complete ? t("examTopicDone")
              : started ? t("examReadStep") + " " + (steps.indexOf(position.step)+1) + "/" + steps.length
              : highlight ? localize(["Следующий урок","Келесі сабақ","Up next"],locale)
              : localize(["Не начат","Басталмады","Not started"],locale);
            return <li className={css.lesson} key={topic.id} data-current={highlight} data-complete={evidence.verified}>
              <span className={css.marker} aria-hidden="true">
                {skipped ? <SkipForward size={15}/> : evidence.verified ? <Check size={17}/> : number}
              </span>
              <div className={css.lessonBody}>
                <div className={css.meta}>{state} · {status.complete ? t("examLessonCheck")+" "+status.correctChecks+"/"+status.answeredChecks : topic.minutes+" "+t("minute")}</div>
                <h3><Link href={examTopicHref(topic)} prefetch={false}>{title}</Link></h3>
                {(status.complete || evidence.verified) && <span className="skill-state" data-weak={evidence.needsWork}>{t(evidence.label)}</span>}
                {highlight && !status.complete && <p>{localize(topic.goal,locale)}</p>}
                <div className={css.actions}>
                  {!repair && (evidence.pending || evidence.needsWork) && <Link className={highlight ? "button" : "text-link"} href={evidence.practice}>{t(evidence.pending ? "resumeRound" : "fixTopic")}</Link>}
                  {repair && <Link className={highlight ? "button" : "text-link"} href={reviewHref(track,topic)}>{t(repair.round ? "repairDelayed" : "repairNew")}</Link>}
                  {highlight && <Link className={repair || evidence.needsWork || evidence.pending ? "text-link" : "button"} href={examTopicHref(topic)}
                    aria-label={action + " · " + title}>{action}<ArrowRight size={16} aria-hidden="true"/></Link>}
                  {!status.complete && !skipped && <button className={css.skip} type="button"
                    aria-label={t("examKnowTopic") + " · " + title} onClick={() => setQuickTopic(topic)}>{t("examKnowTopic")}</button>}
                </div>
              </div>
              {!highlight && <ArrowRight size={18} aria-hidden="true"/>}
            </li>;
          })}
        </ol>
      </details>
    ))}
    {quickTopic && <QuickCheck topic={quickTopic} onDismiss={() => setQuickTopic(null)}
      onSkip={() => requestAnimationFrame(() => {
        const list = lessonList.current;
        const link = list?.querySelector<HTMLAnchorElement>("[data-current=true] h3 a") ?? list?.querySelector<HTMLAnchorElement>("h3 a");
        const chapter = link?.closest("details");
        if (chapter) chapter.open = true;
        link?.focus();
      })} />}
  </section>;
}
