"use client";

import { useProgress } from "@/lib/progress";
import { createRun, latestRuns, putRun, recordAnswer, trainingResult, type TrainingRun } from "@/lib/training";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { progressionChapterPath } from "@/lib/lessons/progression-chapter";
import { untProgressionSource, untProgressionTasks, type UntProgressionTask } from "@/lib/lessons/unt-progressions";
import { ExplanationSteps } from "./explanations";
import styles from "./progression.module.css";

function UntTask({ task, index, saved, onResult, onNext }: {
  task: UntProgressionTask;
  index: number;
  saved?: string;
  onResult: (answer: string) => void;
  onNext: () => void;
}) {
  const [choice, setChoice] = useState<number[]>(saved?.split(",").map(Number) ?? []);
  const [matches, setMatches] = useState<Record<number, number>>(Object.fromEntries(choice.map((v,i)=>[i,v])));
  const checked = saved === undefined ? undefined : trainingResult({kind:"progressions",track:"unt-profile",topic:"progressions"},task.id,saved);
  const matching = "matches" in task;
  const filled = matching ? task.matches.every((_, pair) => matches[pair] !== undefined) : choice.length > 0;
  const last = index === untProgressionTasks.length - 1;

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!filled || checked !== undefined) return;
    onResult((matching ? task.matches.map((_, i) => matches[i]) : choice).join(","));
  }

  return (
    <section className={`card reading-block ${styles.step}`}>
      <p className="eyebrow">Задача {index + 1} из {untProgressionTasks.length} · {task.level}</p>
      <h2 className="block-heading">{task.prompt}</h2>
      <form className="exam-answer-form" onSubmit={verify}>
        <fieldset disabled={checked !== undefined} className={styles.examOptions}>
          <legend className="muted">
            {matching ? "Выбери значение в каждой строке" : task.multiple ? "Можно выбрать несколько вариантов" : "Выбери один вариант"}
          </legend>
          {matching ? task.matches.map((item, pair) => (
            <label key={item.label}>{item.label}
              <select value={matches[pair] ?? ""} onChange={event => {
                const value = event.target.value;
                setMatches(previous => {
                  const updated = { ...previous };
                  if (value === "") delete updated[pair];
                  else updated[pair] = Number(value);
                  return updated;
                });
              }}>
                <option value="">Выбрать</option>
                {task.options.map((option, optionIndex) => <option value={optionIndex} key={option}>{option}</option>)}
              </select>
            </label>
          )) : task.options.map((option, optionIndex) => (
            <label className={styles.examChoice} key={option}>
              <input type={task.multiple ? "checkbox" : "radio"} name={task.id} checked={choice.includes(optionIndex)}
                onChange={event => {
                  const selected = event.target.checked;
                  setChoice(previous => task.multiple
                    ? selected ? [...previous, optionIndex] : previous.filter(option => option !== optionIndex)
                    : [optionIndex]);
                }} />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
        {checked === undefined && <button className="button" type="submit" disabled={!filled}>Проверить</button>}
      </form>
      {checked !== undefined && <div className="exam-feedback" data-correct={checked}>
        <p role="status">{checked ? "Верно." : "Пока неверно. Сверь решение по шагам."}</p>
        <ExplanationSteps steps={task.solution} />
        <button className="button" type="button" onClick={onNext}>{last ? "Посмотреть результат" : "Следующая задача"}</button>
      </div>}
    </section>
  );
}

export function UntProgressionPractice() {
  const { progress, updateExam } = useProgress();
  const session = latestRuns(progress.examPreparation).find(run => run.kind === "progressions");
  const cursor = session?.index ?? 0;
  const [feedbackAt, setFeedbackAt] = useState<number>();
  const submitted = session?.answers[session.order[cursor]];
  const index = submitted && feedbackAt !== cursor ? cursor + 1 : cursor;
  const fresh = () => createRun("unt-profile","progressions","progressions",untProgressionTasks.map(q => q.id));
  const score = session ? Object.entries(session.answers).filter(([id,a])=>trainingResult(session,id,a.last)).length : 0;
  function save(change: (run: TrainingRun) => TrainingRun) {
    const base = session ?? fresh();
    updateExam(exam => {
      const current = exam.runs?.[base.id] ?? base;
      return current.index === cursor ? putRun(exam,change(current)) : exam;
    });
  }
  const task = untProgressionTasks[index];
  return (
    <article className={`exam-page exam-reader ${styles.preview}`} lang="ru">
      <header className="exam-heading">
        <Link className="text-link" href="/preparation/unt-profile">← К профильной математике ЕНТ</Link>
        <h1>Прогрессии · профильное ЕНТ</h1>
        <p>Тематическая тренировка на русском. Авторские задачи с одним ответом, несколькими ответами и соответствиями.</p>
        <div className="exam-actions">
          <Link className="text-link" href={progressionChapterPath}>Повторить школьную главу</Link>
          <a className="text-link" href={untProgressionSource}>Спецификация НЦТ · тема 12</a>
        </div>
      </header>
      {task ? <UntTask key={(session?.id ?? "") + task.id} task={task} index={index}
        saved={session?.answers[task.id]?.last} onResult={answer => { setFeedbackAt(index); save(run => recordAnswer({...run,index},task.id,answer)); }}
        onNext={() => { setFeedbackAt(undefined); save(run => ({...run,index:index+1})); }} /> : (
        <section className="exam-panel"><h2>Верных ответов {score} из {untProgressionTasks.length}</h2>
          <button className="button" type="button" onClick={() => { const run = fresh(); updateExam(exam => putRun(exam,run)); }}>Пройти ещё раз</button> <Link className="text-link" href="/progress">Мои результаты</Link>
        </section>
      )}
    </article>
  );
}
