"use client";
import { LessonRule } from "./lesson-rule";
import { examRules } from "@/lib/lessons/exam-rules";
import { StudyArt } from "./study-art";

import { todayKey } from "@/lib/dates";
import { linearReview, reviewHref } from "@/lib/linear-review";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { lessonDrill, pendingLessonDrill, putRun } from "@/lib/training";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, RotateCcw } from "lucide-react";
import { isCorrectAnswer } from "@/lib/answers";
import { examLessonPositionId, examTopicHref, findExamTopic, type ExamLessonQuestion, type ExamStudyStep } from "@/lib/exam-lessons";
import { examReaderSteps, examReadingPosition, type ExamReaderStep } from "@/lib/exam-reading";
import { examReadingNotes } from "@/lib/exam-reader-content";
import { examLessonProgress, examTrackTopics, localize, sampleResult, type Locale, type Localized } from "@/lib/exams";
import type { ExamTextKey } from "@/lib/exam-text";
import { useProgress } from "@/lib/progress";
import { playSound } from "@/lib/sounds";
import { useExamText } from "./exam-locale";
import { ReaderTools, ExplanationSteps, Formula } from "./explanations";
import { FocusToggle } from "./learning-feedback";
import { LessonReadingLayout } from "./lesson-reading-layout";
import { PracticeScratchpad } from "./practice-scratchpad";
import { LessonMotion } from "./lesson-motion";
import { examScenes } from "@/lib/exam-scenes";
import { RootExplorer, FractionExample, EquationWalkthrough } from "./quadratic-lab";
import { ExamFigure } from "./exam-figures";
import { ExamStart } from "./exam-start";
import { examGuides } from "@/lib/exam-guides";
import { practiceGoals } from "@/lib/exam-practice-goals";

const stepTitles = {
  idea: "examReadIdea",
  basics: "examReadBasics",
  theory: "examLessonTheory",
  example: "examLessonExample",
  deeper: "examReadDeeper",
  mistake: "examReadMistake",
  practice: "examLessonPractice",
  check: "examLessonCheck",
  summary: "examLessonSummary",
} as const satisfies Record<ExamReaderStep, ExamTextKey>;

function StepList({ steps, titles, afterFirst }: { afterFirst?: React.ReactNode; steps: readonly ExamStudyStep[]; titles?: readonly Localized[] }) {
  const { locale } = useExamText();
  return <ExplanationSteps afterFirst={afterFirst} steps={steps.map(({ text, formula }, i) => ({
    title: titles?.[i] && localize(titles[i], locale), text: localize(text, locale), formula,
  }))} />;
}

function Translation({ prompt }: { prompt: Localized }) {
  const { locale } = useExamText();
  if (locale === "en" || localize(prompt, locale) === prompt[2]) return null;
  return <details className="exam-disclosure exam-hint">
    <summary>{locale === "kk" ? "Шарттың аудармасы" : "Перевод условия"}</summary>
    <p>{localize(prompt, locale)}</p>
  </details>;
}

function LessonQuestion({ question, questionLanguage, guided }: {
  question: ExamLessonQuestion;
  questionLanguage: Locale;
  guided: boolean;
}) {
  const { progress, updateExam } = useProgress();
  const { t, locale } = useExamText();
  const [answer, setAnswer] = useState("");
  const [invalid, setInvalid] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
  const first = progress.examPreparation.answers[question.id];
  const saved = (guided && progress.examPreparation.followup?.[question.id]?.answer) || first;
  const correct = saved !== undefined && sampleResult(question, saved);
  const mistake = question.mistake;
  const meaning = guided && (locale === "ru" || question.prompt[0] === question.prompt[1]) && practiceGoals[question.id];

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saved !== undefined && (!guided || correct)) return;
    const submitted = answer.trim();
    const result = sampleResult(question, submitted);
    if (result === null) {
      setInvalid(true);
      return;
    }
    updateExam(exam => {
      const initial = exam.answers[question.id];
      if (initial === undefined) return { ...exam, answers: { ...exam.answers, [question.id]: submitted } };
      const last = exam.followup?.[question.id]?.answer ?? initial;
      if (!guided || sampleResult(question, last)) return exam;
      return { ...exam, followup: { ...exam.followup, [question.id]: { answer: submitted, date: todayKey() } } };
    });
    playSound(result ? "correct" : "incorrect", !progress.soundMuted, progress.soundVolume);
    requestAnimationFrame(() => feedback.current?.focus());
  }

  return (
    <>
      <p lang={questionLanguage} className="exam-lesson-question">{localize(question.prompt, questionLanguage)}</p>
      {question.formula && <Formula value={question.formula} />}
      {guided && questionLanguage === "en" && <Translation prompt={question.prompt} />}
      {meaning && !correct && <details className="exam-disclosure exam-hint" lang="ru">
        <summary>Что от меня требуется?</summary>
        <p>{meaning}</p>
      </details>}
      {(saved === undefined || (guided && !correct)) && (
        <>
          <form className="exam-answer-form" noValidate onSubmit={check}>
            <label className="exam-number-answer">{t("answer")}
              <input value={answer} onChange={event => { setAnswer(event.target.value); setInvalid(false); }}
                maxLength={128} autoComplete="off" aria-invalid={invalid || undefined}
                aria-describedby="exam-lesson-number-help" />
              <small id="exam-lesson-number-help">{t("numberHelp")}</small>
            </label>
            {invalid && <p className="exam-error" role="alert">{t("numberHelp")}</p>}
            <button className="button" type="submit">{t("check")}</button>
          </form>
          {guided && question.hint && <details className="exam-disclosure exam-hint">
            <summary>{t("hint")}</summary>
            <p>{localize(question.hint, locale)}</p>
          </details>}
        </>
      )}
      {saved !== undefined && (
        <div ref={feedback} tabIndex={-1} className="exam-feedback" data-correct={Boolean(correct)}>
          <p role="status"><strong>{t(correct ? "correct" : "incorrect")}</strong> · {t("answer")} <bdi>{saved}</bdi></p>
          {!correct && <p>{mistake && isCorrectAnswer(saved, mistake.answer) ? localize(mistake.note, locale)
            : guided && question.hint ? localize(question.hint, locale)
            : t(guided ? "drillTryAgain" : "examLessonMistake")}</p>}
          {first !== saved && <p>{t("repairFirst")} · {first}</p>}
          {guided ? <details className="exam-disclosure"><summary>{t("worked")}</summary>
            <StepList steps={question.steps} /></details>
            : <><h3>{t("worked")}</h3><StepList steps={question.steps} /></>}
        </div>
      )}
      <PracticeScratchpad questionId={"exam:" + question.id} />
    </>
  );
}

export function ExamLessonPage({ topicId }: { topicId: string }) {
  const topic = findExamTopic(topicId);
  if (!topic) throw new Error("Unknown exam lesson");
  const lesson = topic;
  const { progress, setLessonPosition, updateExam, ready } = useProgress();
  const router = useRouter();
  const { locale, t, trackName } = useExamText();
  const { track } = lesson;
  const status = examLessonProgress(progress.examPreparation, lesson);
  const allChecksCorrect = status.correctChecks === lesson.check.length;
  const [celebration, setCelebration] = useState<"pending" | "playing" | "seen">(status.complete ? "seen" : "pending");
  const entries = examTrackTopics(progress.examPreparation, track);
  const indexInTrack = entries.findIndex(entry => entry.topic.id === lesson.id);
  const nextLesson = entries.slice(indexInTrack + 1).find(entry => !entry.status.complete && !entry.skipped);
  const repair = linearReview(progress.examPreparation, todayKey(),lesson)[0];
  const notes = examReadingNotes[lesson.id];
  const steps = examReaderSteps(progress.explanationLevel);
  const positionId = examLessonPositionId(lesson);
  const { step, question: index } = examReadingPosition(lesson, steps, status, progress.lessonPositions[positionId]);
  const current = steps.indexOf(step);
  const heading = useRef<HTMLHeadingElement>(null);
  const pool = step === "practice" || step === "check" ? lesson[step] : null;
  const question = pool?.[index];
  const series=examScenes[lesson.id]?.picture==="math";
  const rule = locale === "ru" || series ? examRules[lesson.id] : undefined;
  const guide = (locale === "ru" || series) && examGuides[lesson.id];
  const examLanguage = progress.examPreparation.goals[track]?.language;
  const questionLanguage = track === "sat-math" ? "en" : series ? "ru" : examLanguage ?? locale;
  const lessonHref = "/preparation/" + track;

  function go(stage: ExamReaderStep, questionIndex?: number) {
    if (stage === "summary" && status.complete && allChecksCorrect && celebration === "pending") setCelebration("playing");
    if (step === "summary" && stage !== step && celebration === "playing") setCelebration("seen");
    const question = stage === "practice" ? lesson.practice[questionIndex ?? Math.max(0, status.firstPractice)]
      : stage === "check" ? lesson.check[questionIndex ?? Math.max(0, status.firstCheck)] : undefined;
    setLessonPosition(positionId, question ? stage + ":" + question.id : stage);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }

  const following = steps[current + 1];
  const hasNextQuestion = pool !== null && index + 1 < pool.length;
  const nextLabel = hasNextQuestion ? "another"
    : following === "example" ? "examLessonNextExample"
    : following === "practice" ? "examLessonNextPractice"
    : following === "check" ? "examLessonNextCheck" : following === "summary" ? "examLessonSummary" : "examReadNext";
  const unavailable = (stage: ExamReaderStep) => (stage === "check" && status.firstPractice !== -1)
    || (stage === "summary" && !status.complete);
  const awaitingAnswer = question !== undefined && progress.examPreparation.answers[question.id] === undefined;
  const canAdvance = !awaitingAnswer && (hasNextQuestion || (following !== undefined && !unavailable(following)));

  const nextHref = nextLesson ? examTopicHref(nextLesson.topic) : lessonHref;
  const pendingDrill = step === "summary" && pendingLessonDrill(progress.examPreparation, track, lesson.id);
  function startLessonDrill() {
    if (!ready) return;
    const run = lessonDrill(progress.examPreparation, track, lesson.id);
    updateExam(exam => putRun(exam, exam.runs?.[run.id] ?? run));
    router.push("/questions?track=" + track + "&run=" + run.id);
  }

  function advance() {
    if (hasNextQuestion) go(step, index + 1);
    else if (following && !unavailable(following)) go(following);
  }

  return (
    <article className="stack lesson-reader exam-page exam-reader" data-series={series} lang={locale}>
      <div className="reader-top">
        <Link className="text-link" href={lessonHref}><ArrowLeft size={16} aria-hidden="true" />{t("examQuickCancel")}</Link>
        <FocusToggle />
      </div>
      <header className="page-header">
        <StudyArt place="header" />
        <div>
          <p className="eyebrow">{trackName(track)}<span className="reader-minutes"> · {lesson.minutes} {t("minute")}</span></p>
          <h1>{localize(lesson.title, locale)}</h1>
          {!series ? <p className="muted reader-goal-wide">{localize(lesson.goal, locale)}</p> : locale!=="ru" && <p className="muted">{locale==="kk"?"Түсіндірме орыс тілінде":"Explanations in Russian"}</p>}
        </div>
        <span className="pill"><Clock3 size={15} aria-hidden="true" />{lesson.minutes} {t("minute")}</span>
      </header>
      <ReaderTools locale={locale} goal={!series ? localize(lesson.goal,locale) : undefined}/>
      <LessonReadingLayout nextHref={nextHref} steps={steps.map(stage => ({ id: stage, title: stage === "theory" && rule ? rule[0] : t(stepTitles[stage]), disabled: unavailable(stage) }))}
        index={current} onStep={i => go(steps[i])} outlineLabel={t("examLessonStages")}
        progressText={t("examReadStep") + " " + (current + 1) + " / " + steps.length}
        progressLabel={t("examLessonStages")} note={t("examReadSaved")} backLabel={t("examLessonBack")}
        onBack={index > 0 ? () => go(step, index - 1) : undefined}
        next={step === "summary"
          ? <Link className={allChecksCorrect ? "button" : "button secondary"} href={nextHref}>
            {t(nextLesson ? "examTopicNext" : "examQuickCancel")}<ArrowRight size={16} aria-hidden="true" />
          </Link>
          : <button className="button" type="button" disabled={!canAdvance}
            onClick={advance}>{t(nextLabel)}<ArrowRight size={16} aria-hidden="true" /></button>}>
      <section className="card reading-block" key={question?.id ?? step} data-stage={step} aria-labelledby="exam-lesson-stage">
        <p className="eyebrow">{t("examReadStep")} {current + 1}</p>
        <h2 id="exam-lesson-stage" ref={heading} tabIndex={-1} className="block-heading">
          {step === "theory" && rule ? rule[0] : t(stepTitles[step])}{pool && " · " + (index + 1) + "/" + pool.length}
        </h2>
        {step === "idea" && (guide ? <ExamStart id={lesson.id} guide={guide} scene={examScenes[lesson.id]}
          context={notes.idea[0]} sat={track === "sat-math"}/> : <>
          <p className="reading-lead">{lesson.id === "quadratic-equations" && locale === "ru"
            ? "Решить x² − 5x + 4 = 0 значит найти значения x, при которых высота графика равна нулю. Нажми на числа под двумя пересечениями с осью x. Это и есть корни."
            : localize(notes.idea, locale)}</p>
          {lesson.id === "quadratic-equations" && <RootExplorer />}
          <div className="learning-goals">
            <h3>{t("examReadGoal")}</h3>
            <ul><li><Check size={16} aria-hidden="true" /><span>{localize(lesson.goal, locale)}</span></li></ul>
          </div>
        </>)}
        {step === "basics" && <StepList steps={[notes.foundation]} />}
        {step === "theory" && <LessonRule rule={rule}>
          <StepList steps={lesson.theory} titles={notes.theoryTitles}
          afterFirst={lesson.id === "quadratic-equations" ? <EquationWalkthrough /> : guide ? undefined :
            <LessonMotion key={lesson.id} scene={examScenes[lesson.id]} locale={locale}/>} />
        </LessonRule>}
        {step === "example" && <>
          <p className="example-prompt" lang={track === "sat-math" ? "en" : locale}>
            {localize(lesson.example.prompt, track === "sat-math" ? "en" : locale)}
          </p>
          {lesson.example.formula && <Formula value={lesson.example.formula} />}
          {track === "sat-math" && <Translation prompt={lesson.example.prompt} />}
          <ExamFigure id={lesson.id} locale={locale} />
          <StepList steps={lesson.example.steps} titles={notes.exampleTitles} />
          {lesson.id === "quadratic-equations" && <FractionExample />}
        </>}
        {step === "deeper" && <StepList steps={[notes.deeper]} />}
        {step === "mistake" && <StepList steps={[notes.mistake]} />}
        {question && <>
          <p className="reading-lead">{t(step === "practice" ? "examReadPracticeIntro" : "examLessonCheckHelp")}</p>
          {step === "check" && track === "sat-math" && locale !== "en" && <small>{t("examLessonCheckType")}</small>}
          <LessonQuestion question={question} guided={step === "practice"} questionLanguage={questionLanguage} />
        </>}
        {step === "summary" && <>
          <p className="reading-lead"><strong>{t("examReadTakeaway")}</strong><br />{localize(notes.takeaway, locale)}</p>
          <div className="lesson-finish" data-complete={allChecksCorrect || undefined} data-celebrate={celebration === "playing" || undefined}>
            <h3 className="lesson-finish-title">
              {allChecksCorrect ? <CheckCircle2 className="lesson-completion-mark" size={20} aria-hidden="true" /> : <RotateCcw size={20} aria-hidden="true" />}
              {t("examLessonCheck")}: {status.correctChecks}/{lesson.check.length}
            </h3>
            <p>{t(allChecksCorrect ? "examLessonStrong" : "repairFirstScore")}</p>
            {repair && <p><Link className="button" href={reviewHref(track,lesson)}>{t(repair.ready ? repair.round ? "repairDelayed" : "repairNew" : "repairScheduled")}</Link></p>}
            <p><button className={repair || allChecksCorrect ? "button secondary" : "button"} type="button" disabled={!ready} onClick={startLessonDrill}>
              {t(pendingDrill ? "resumeRound" : "lessonDrill")}<ArrowRight size={16} aria-hidden="true" />
            </button></p>
            <button className="button secondary" type="button" onClick={() => go("check")}>{t("reviewSample")}</button>
          </div>
        </>}
      </section>
      </LessonReadingLayout>
    </article>
  );
}
