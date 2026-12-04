"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { progressionChapterPath } from "@/lib/lessons/progression-chapter";
import { untProgressionSource, untProgressionTasks, type UntProgressionTask } from "@/lib/lessons/unt-progressions";
import { ExplanationSteps } from "./explanations";
import styles from "./progression.module.css";

function UntTask({ task, index, onResult, onNext }: {
  task: UntProgressionTask;
  index: number;
  onResult: (correct: boolean) => void;
  onNext: () => void;
}) {
  const [choice, setChoice] = useState<number[]>([]);
  const [matches, setMatches] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState<boolean>();
  const matching = "matches" in task;
  const filled = matching ? task.matches.every((_, pair) => matches[pair] !== undefined) : choice.length > 0;
  const last = index === untProgressionTasks.length - 1;

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!filled || checked !== undefined) return;
    const correct = matching
      ? task.matches.every((entry, pair) => matches[pair] === entry.answer)
      : task.answer.length === choice.length && task.answer.every(answer => choice.includes(answer));
    setChecked(correct);
    onResult(correct);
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
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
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
      {task ? <UntTask key={task.id} task={task} index={index}
        onResult={correct => { if (correct) setScore(value => value + 1); }}
        onNext={() => setIndex(value => value + 1)} /> : (
        <section className="exam-panel"><h2>Верных ответов {score} из {untProgressionTasks.length}</h2>
          <button className="button" type="button" onClick={() => { setIndex(0); setScore(0); }}>Пройти ещё раз</button>
        </section>
      )}
    </article>
  );
}
