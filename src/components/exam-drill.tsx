"use client";

import { useRef, useState, type FormEvent, type Ref } from "react";
import Link from "next/link";
import { createRun, drillScore, latestRuns, putRun, recordAnswer, trainingResult, unfinishedDrill, type TrainingRun } from "@/lib/training";
import { ArrowLeft, ArrowRight, Shuffle } from "lucide-react";
import { isCorrectAnswer } from "@/lib/answers";
import { drillLengths, generateDrill, resolveDrill, type DrillQuestion } from "@/lib/exam-drill";
import { examTopics } from "@/lib/exam-lessons";
import { localize, trackIds, type Locale, type TrackId } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { playSound } from "@/lib/sounds";
import { useExamText } from "./exam-locale";
import { ExamQuestionForm } from "./exam-question-form";
import { ExplanationSteps, Formula } from "./explanations";
import { PracticeScratchpad } from "./practice-scratchpad";

import { PracticeHub } from "./practice-hub";

export function ExamDrillPage(props:{ initialTrack?: TrackId; initialRun?: string | null; initialTopic?: string | null; course?:string|null }) {
  const {progress}=useProgress();
  if(props.initialRun && Object.hasOwn(progress.examPreparation.runs??{},props.initialRun))return <LegacyDrillPage {...props}/>;
  return <PracticeHub course={props.course??props.initialTrack} runId={props.initialRun} topic={props.initialTopic}/>;
}

function LegacyDrillPage({ initialTrack, initialRun, initialTopic }: { initialTrack?: TrackId; initialRun?: string | null; initialTopic?: string | null }) {
  const { locale, t, trackName } = useExamText();
  const { progress, updateExam } = useProgress();
  const runs = latestRuns(progress.examPreparation).filter(r => r.kind === "drill");
  const [chosenRun,setRun] = useState(initialRun);
  const requested = runs.find(r=>r.id===chosenRun);
  const [selectedTrack, setTrack] = useState<TrackId>();
  const track = selectedTrack ?? requested?.track ?? initialTrack ?? runs[0]?.track ?? "sat-math";
  const previous = requested ?? runs.find(r => r.track === track);
  const [selectedTopic, setTopic] = useState<string>();
  const preset = !requested ? examTopics[track].find(t=>t.id === initialTopic) : undefined;
  const topic = selectedTopic ?? preset?.id ?? previous?.topic ?? "";
  const [selecting, setSelecting] = useState(Boolean(initialTopic));
  const session = selecting ? undefined : previous;
  const active = runs.find(r => r.track === track && r.topic === topic && unfinishedDrill(r));
  const [length, setLength] = useState<number>(5);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const topics = examTopics[track];
  function openRun(run: TrainingRun) {
    setRun(run.id);
    updateExam(exam => putRun(exam, exam.runs?.[run.id] ?? run));
    window.history.replaceState(null, "", "?track=" + run.track + "&run=" + run.id);
    setSelecting(false);
    requestAnimationFrame(() => questionHeading.current?.focus());
  }

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const recent = runs.slice(0, 3).flatMap(r => r.order);
    openRun(createRun(track, "drill", topic, generateDrill(track, topic, length, recent)));
  }

  const [feedbackKey, setFeedbackKey] = useState("");
  const cursor = session?.index ?? 0;
  const currentId = session?.order[cursor];
  const last = currentId && session?.answers[currentId]?.last;
  const answered = session && currentId && last && trainingResult(session,currentId,last);
  const index = answered && feedbackKey !== session.id + currentId ? cursor + 1 : cursor;
  const id = session?.order[index];
  const item = session && id ? resolveDrill(session.track, session.topic, id) : undefined;
  const score = session && index === session.order.length ? drillScore(session) : undefined;
  function change(transform: (run: TrainingRun) => TrainingRun) {
    if (!session) return;
    updateExam(exam => {
      const current = exam.runs?.[session.id];
      if (!current || current.index !== session.index) return exam;
      const next = transform(current);
      if (!unfinishedDrill(next) && !next.finishedAt) return putRun(exam,{...next,finishedAt: Date.now()});
      return putRun(exam,next);
    });
  }
  function advance() {
    change(run => ({ ...run, index: index + 1 }));
    requestAnimationFrame(() => questionHeading.current?.focus());
  }
  const language = track === "sat-math" ? "en" : progress.examPreparation.goals[track]?.language ?? (locale === "kk" ? "kk" : "ru");

  return (
    <div className="exam-page">
      <header className="exam-heading">
        <Link className="text-link" href="/questions">← {t("drillQuestions")}</Link>
        {!session && <p>{t("drillIntro")}</p>}
      </header>
      {session && item ? <>
        <div className="exam-horizontal exam-drill-bar">
          <button className="button secondary" type="button" onClick={() => {
            setSelecting(true);
            requestAnimationFrame(() => startButton.current?.focus());
          }}><ArrowLeft size={16} aria-hidden="true" />{t("drillChange")}</button>
          <span className="exam-muted">{t("question")} {index + 1} / {session.order.length}</span>
        </div>
        <DrillItem runId={session.id} key={session.id + id} item={item} number={index + 1} heading={questionHeading}
          context={trackName(track) + " · " + localize(item.topicTitle, locale)}
          language={language} lastQuestion={index + 1 === session.order.length} onNext={advance}
          saved={session.answers[item.question.id]} onAnswer={answer => { setFeedbackKey(session.id + id); change(run => recordAnswer({...run,index},item.question.id,answer)); }}
          onHelp={() => change(run => run.hints[item.question.id] ? run : { ...run, hints: { ...run.hints,[item.question.id]:true } })} />
      </> : session && score ? <section className="exam-panel drill-result">
        <h2>{t("roundDone")}</h2>
        {Object.keys(session.answers).length > 0 && <>
        <p className="drill-score"><strong>{score.correct} / {session.order.length}</strong> · {score.percent}%</p>
        <p>{t("drillScoreRule")}</p>
        <p>{t(score.percent >= 80 ? "drillPraiseHigh" : score.percent >= 50 ? "drillPraiseMid" : "drillPraiseLow")}</p>
        </>}
        {score.corrected > 0 && <p>{t("drillWithPractice")} · {score.corrected}</p>}
        {score.skipped > 0 && <p>{t("drillSkipped")} · {score.skipped}</p>}
        <div className="exam-actions">
          {score.retry.length > 0 && <button className="button" onClick={() => {
            const order = generateDrill(track, session.topic, score.retry.length, session.order, score.retry);
            openRun(createRun(track, "drill", session.topic, order));
          }}>{t("drillRetry")} · {score.retry.length}</button>}
          <button className={score.retry.length ? "button secondary" : "button"} onClick={() => setSelecting(true)}>{t("drillNew")}</button>
          <Link className="text-link" href="/progress">{t("seeResults")}</Link>
        </div></section> : (
        <form className="exam-panel exam-form exam-drill-setup" onSubmit={start}>
          <fieldset className="track-choices">
            <legend>{t("choose")}</legend>
            <div className="track-options">
              {trackIds.map(id => <label className="track-option" key={id}>
                <input type="radio" name="drill-track" value={id} checked={track === id} onChange={() => {
                  setTrack(id);
                  setTopic("");
                }} />
                <span>{trackName(id)}</span>
              </label>)}
            </div>
          </fieldset>
          <label>{t("drillTopic")}
            <select value={topic} onChange={event => setTopic(event.target.value)}>
              <option value="">{t("drillMixed")}</option>
              {topics.map(entry => <option key={entry.id} value={entry.id}>{localize(entry.title, locale)}</option>)}
            </select>
          </label>
          <fieldset className="track-choices">
            <legend>{t("drillLength")}</legend>
            <div className="drill-lengths">{drillLengths.map(n => <label key={n}>
              <input type="radio" name="drill-length" checked={length === n} onChange={() => setLength(n)} /> {n}
            </label>)}</div>
          </fieldset>
          <p className="exam-muted">{t("drillScoreRule")}</p>
          <div className="exam-actions"><button className="button" ref={startButton} type="submit">
            <Shuffle size={16} aria-hidden="true" />{t("drillStart")}
          </button>
          {active && <button className="button secondary" type="button" onClick={() => openRun(active)}>
            {t("resumeRound")} · {active.order.length}
          </button>}</div>
        </form>
      )}
    </div>
  );
}

function DrillItem({ runId, item, number, heading, context, language, lastQuestion, onNext, onAnswer, onHelp, saved }: {
  runId: string;
  item: DrillQuestion;
  number: number;
  heading: Ref<HTMLHeadingElement>;
  context: string;
  language: Locale;
  lastQuestion: boolean;
  onNext: () => void;
  onAnswer: (value: string) => void; onHelp: () => void; saved?: TrainingRun["answers"][string];
}) {
  const { progress } = useProgress();
  const { locale, t } = useExamText();
  const result = saved && { answer: saved.last, correct: isCorrectAnswer(saved.last, item.question.answer) };
  const feedback = useRef<HTMLParagraphElement>(null);
  const { question } = item;
  const prompt = item.kind === "sample" ? item.question.prompt[language] : localize(item.question.prompt, language);
  const mistake = item.kind === "lesson" ? item.question.mistake : undefined;

  return (
    <section className="exam-panel exam-demo exam-drill-item">
      <p className="exam-kicker">{t("question")} {number} · {context}</p>
      <h2 lang={language} ref={heading} tabIndex={-1}>{prompt}</h2>
      {question.formula && <div className="exam-formula"><Formula value={question.formula} /></div>}
      {!result?.correct && <ExamQuestionForm question={question} previousAnswer={result?.answer} onAnswer={(answer, correct) => {
        onAnswer(answer);
        if (correct) {
          requestAnimationFrame(() => feedback.current?.focus());
        }
        playSound(correct ? "correct" : "incorrect", !progress.soundMuted, progress.soundVolume);
      }} />}
      {result && (
        <div className="exam-feedback" data-correct={result.correct}>
          <p ref={feedback} tabIndex={-1} role="status">
            <strong>{t(result.correct ? "correct" : "incorrect")}</strong> · {t("answer")} <bdi>{result.answer}</bdi>
          </p>
          {!result.correct && mistake && isCorrectAnswer(result.answer, mistake.answer) && <p>{localize(mistake.note, locale)}</p>}
          {!result.correct && <p>{t("drillTryAgain")}</p>}
          <details className="exam-disclosure" onToggle={event => { if (event.currentTarget.open) onHelp(); }}>
            <summary>{t("drillShowSolution")}</summary>
            {item.kind === "sample" ? <p>{localize(item.question.worked, locale)}</p> :
              <ExplanationSteps steps={item.question.steps.map(step => ({ ...step, text: localize(step.text, locale) }))} />}
          </details>
        </div>
      )}
      {!result?.correct && question.hint && <details className="exam-disclosure exam-hint" onToggle={event => { if (event.currentTarget.open) onHelp(); }}>
        <summary>{t("hint")}</summary>
        <p>{localize(question.hint, locale)}</p>
      </details>}
      <PracticeScratchpad runId={runId} questionId={"exam:" + question.id} />
      <button className={result ? "button" : "button secondary"} type="button" onClick={onNext}>
        {t(lastQuestion && result ? "seeResults" : result ? "another" : "drillSkip")}<ArrowRight size={16} aria-hidden="true" />
      </button>
    </section>
  );
}
