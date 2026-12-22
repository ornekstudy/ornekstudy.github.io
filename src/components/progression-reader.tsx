"use client";
import { LessonRule } from "./lesson-rule";
import { nineRules } from "@/lib/lessons/nine-rules";
import { StudyArt } from "./study-art";
import { NineStart, Meaning } from "./nine-start";
import { guides } from "@/lib/lessons/nine-guides";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { isCorrectAnswer, parseNumericAnswer } from "@/lib/answers";
import type { ExplanationLevel } from "@/lib/content-types";
import {
  firstExample, progressionCheck, progressionPractice, storyExample, type ProgressionQuestion,
} from "@/lib/lessons/progression-preview";
import { ExplanationOptions, ExplanationSteps, Formula, ReaderTools } from "@/components/explanations";
import { LessonReadingLayout } from "@/components/lesson-reading-layout";
import { useProgress } from "@/lib/progress";
import styles from "./progression.module.css";

const stages = [
  { id: "recognize", title: "Как узнать прогрессию" },
  { id: "formula", title: nineRules["arithmetic-term"][0] },
  { id: "decrease", title: "Если числа убывают" },
  { id: "apply", title: "Задача из жизни" },
  { id: "check", title: "Самопроверка" },
  { id: "recap", title: "Что запомнить" },
];

export function useReadingPosition(id?: string) {
  const { ready, setLastLesson } = useProgress();
  useEffect(() => {
    if (ready && id) setLastLesson(id);
  }, [ready, id, setLastLesson]);
}

function AnswerInput({ label, value, onChange, readOnly = false }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}) {
  return (
    <label className="exam-number-answer">
      {label}
      <input
        type="text" inputMode="text" autoComplete="off" spellCheck={false} maxLength={24} required
        value={value} readOnly={readOnly} onChange={event => onChange(event.target.value)}
      />
    </label>
  );
}

function TaskPrompt({ question }: { question: ProgressionQuestion }) {
  return <>
    <p>{question.prompt}</p>
    {question.formula && <Formula value={question.formula} />}
    {question.meaning && <Meaning text={question.meaning} />}
  </>;
}

function TaskSolution({ question }: { question: ProgressionQuestion }) {
  return (
    <details className="exam-disclosure">
      <summary>Пошаговый разбор</summary>
      <ExplanationSteps steps={question.solution} />
    </details>
  );
}

export function PracticeTask({ question }: { question: ProgressionQuestion }) {
  const [input, setInput] = useState("");
  const [hintCount, setHintCount] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; correct?: boolean }>();
  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answer = parseNumericAnswer(input);
    if (answer === null) {
      setFeedback({ text: "Введи одно число, например 7 или −3." });
      return;
    }
    const correct = isCorrectAnswer(input, question.answer);
    setFeedback({
      correct,
      text: correct ? "Верно. Можно сверить ход решения в разборе."
        : question.feedback[answer] ?? question.retry,
    });
  }

  return (
    <section className={styles.practice}>
      <h3>{question.title}</h3>
      <TaskPrompt question={question} />
      <form className="exam-answer-form" onSubmit={check}>
        <AnswerInput label="Твой ответ" value={input} onChange={value => {
          setInput(value);
          setFeedback(undefined);
        }} />
        <button type="submit" className="button">Проверить ответ</button>
      </form>
      {feedback && (
        <div className="exam-feedback" data-correct={feedback.correct}>
          <p role="status">{feedback.correct === false ? "Пока неверно. " : ""}{feedback.text}</p>
        </div>
      )}
      {hintCount > 0 && (
        <ol className={styles.hints} aria-live="polite">
          {question.hints.slice(0, hintCount).map(hint => <li key={hint}>{hint}</li>)}
        </ol>
      )}
      {hintCount < question.hints.length && (
        <button type="button" className="button secondary" onClick={() => setHintCount(hintCount + 1)}>
          {hintCount === 0 ? "Показать подсказку" : "Следующая подсказка"}
        </button>
      )}
      <TaskSolution question={question} />
    </section>
  );
}

export function SelfCheck({ questions = progressionCheck, onPass }: {
  questions?: readonly ProgressionQuestion[];
  onPass?: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const score = questions.filter(question => isCorrectAnswer(answers[question.id] ?? "", question.answer)).length;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (questions.some(question => parseNumericAnswer(answers[question.id] ?? "") === null)) {
      setError(true);
      return;
    }
    setError(false);
    setChecked(true);
    if (score === questions.length) onPass?.();
  }

  return (
    <>
      <p>Реши задачи самостоятельно. Разборы откроются после проверки ответов.</p>
      <form className="exam-answer-form" onSubmit={submit} ref={form}>
        {questions.map((question, index) => (
          <section key={question.id} className={styles.practice}>
            <h3>{index + 1}. {question.title}</h3>
            <TaskPrompt question={question} />
            <AnswerInput label={`Ответ на задачу ${index + 1}`} value={answers[question.id] ?? ""}
              readOnly={checked} onChange={value => {
                setError(false);
                setAnswers(previous => ({ ...previous, [question.id]: value }));
              }} />
            {checked && (
              <>
                <div className="exam-feedback" data-correct={isCorrectAnswer(answers[question.id], question.answer)}>
                  <p>{isCorrectAnswer(answers[question.id], question.answer)
                    ? "Верно." : "Пока неверно. " + (question.feedback[parseNumericAnswer(answers[question.id])!] ?? question.retry)}</p>
                </div>
                <TaskSolution question={question} />
              </>
            )}
          </section>
        ))}
        {error && <p role="status">В каждом поле нужен числовой ответ.</p>}
        {!checked && <button className="button" type="submit">{questions.length === 2 ? "Проверить обе задачи" : "Проверить ответы"}</button>}
      </form>
      {checked && (
        <div className="exam-feedback" data-correct={score === questions.length}>
          <p role="status">Верных ответов {score} из {questions.length}.</p>
          <button type="button" className="button secondary" onClick={() => {
            const retry = score < questions.length;
            setAnswers(retry ? Object.fromEntries(questions
              .filter(q => isCorrectAnswer(answers[q.id], q.answer))
              .map(q => [q.id, answers[q.id]])) : {});
            setChecked(false);
            requestAnimationFrame(() => Array.from(form.current?.querySelectorAll("input") ?? [])
              .find(input => !input.value)?.focus());
          }}>{score < questions.length ? "Исправить ошибки" : "Решить снова"}</button>
        </div>
      )}
    </>
  );
}

function StepCounter() {
  const [position, setPosition] = useState(5);
  const transitions = position - 1;
  return (
    <div className={styles.counter}>
      <label htmlFor="preview-term-position">Номер члена, n = {position}</label>
      <input id="preview-term-position" type="range" min={1} max={8} value={position}
        onChange={event => setPosition(Number(event.target.value))} />
      <p aria-live="polite">Переходов от первого места — {transitions}. Значение члена — {4 + transitions * 3}.</p>
      <Formula value={`a_{${position}}=4+${transitions}\\cdot3=${4 + transitions * 3}`} />
    </div>
  );
}

export function ProgressionPreview({ course }: { course?: { id: string; next: string } }) {
  const [index, setIndex] = useState(0);
  const [previewLevel, setPreviewLevel] = useState<ExplanationLevel>("standard");
  const [run, setRun] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const { progress, setLessonPosition, completeLesson } = useProgress();
  const intro = guides["arithmetic-term"];
  const tasks = progressionPractice.map((q,i)=>({...q,meaning:intro.meanings[i]}));
  useReadingPosition(course?.id);
  const selected = course ? Math.max(0, stages.findIndex(step => step.id === progress.lessonPositions[course.id])) : index;
  const level = course ? progress.explanationLevel : previewLevel;
  const last = selected === stages.length - 1;

  function go(next: number) {
    if (course) setLessonPosition(course.id, stages[next].id);
    else setIndex(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <article className={`stack lesson-reader exam-reader ${styles.preview}`} lang="ru">
      {course && <Link className="text-link" href="/learn/progressions">← К главе</Link>}
      <header className="page-header">
        <StudyArt place="header" />
        <div>
          <p className="eyebrow">Алгебра · 9 класс{course ? " · §13" : " · Предпросмотр"}</p>
          <h1>Арифметическая прогрессия</h1>
          <p className="muted">Научись узнавать ряды с постоянной разностью и находить любой член ряда. Около 12 минут.</p>
        </div>
      </header>
      {course ? <ReaderTools locale="ru"/> : <ExplanationOptions value={level} onChange={setPreviewLevel} />}
      <LessonReadingLayout steps={stages} index={selected} onStep={go} nextHref={course?.next}
        outlineLabel="Шаги урока" progressLabel="Текущий шаг урока"
        progressText={`Шаг ${selected + 1} из ${stages.length}`}
        note={course ? "Шаг урока сохраняется" : "Ответы хранятся до обновления страницы"}
        next={last && course ? <Link href={course.next} className="button">Следующий урок <ArrowRight size={16} aria-hidden="true" /></Link> : <button className="button" type="button" onClick={() => {
          if (last) {
            setRun(value => value + 1);
            go(0);
          } else go(selected + 1);
        }}>{last ? "Начать заново" : "Следующий шаг"} <ArrowRight size={16} aria-hidden="true" /></button>}>
        <div key={run}>
          {stages.map((item, stageIndex) => (
            <section key={item.id} hidden={stageIndex !== selected} className={`card reading-block ${styles.step}`}
              data-stage={item.id === "decrease" || item.id === "apply" ? "example" : item.id}>
              <h2 ref={stageIndex === selected ? heading : undefined} className="block-heading" tabIndex={-1}>{item.title}</h2>
              {item.id === "recognize" && (
                <>
                  <NineStart id="arithmetic-term" guide={intro}/>
                  <p>В примере каждый ряд длиннее предыдущего на 4. Ряд чисел с постоянной разностью соседних членов называется арифметической прогрессией. Посмотрим, что изменится, если теперь прибавлять по 3.</p>
                  {level === "foundations" && (
                    <div className={styles.note}>
                      <h3>Как читать запись</h3>
                      <p>Каждое число в ряду называется членом. Запись a₁ читается «а первое». Нижняя цифра показывает место: a₁ = 4, a₂ = 7, a₃ = 10.</p>
                    </div>
                  )}
                  <Formula value={String.raw`4 \xrightarrow{+3} 7 \xrightarrow{+3} 10 \xrightarrow{+3} 13`} />
                  <p>Здесь каждый раз прибавляем 3. В ряду 4, 7, 11 разности равны 3 и 4, поэтому он не подходит. Разность обозначают буквой d.</p>
                  {level === "advanced" && <p>Разность может быть отрицательной или нулевой. Например, 8, 8, 8, … — прогрессия с d = 0.</p>}
                  <PracticeTask question={tasks[0]} />
                </>
              )}
              {item.id === "formula" && (
                <LessonRule rule={nineRules["arithmetic-term"]}>
                  <p>Первое число уже стоит на первом месте. До второго места один переход, до третьего — два, до n-го — n − 1. Каждый переход добавляет одну разность d.</p>
                  {level === "foundations" && <p className={styles.note}>Буква n означает номер места. Для пятого члена подставь вместо n число 5, тогда n − 1 означает 5 − 1.</p>}
                  <Formula value="a_n=a_1+(n-1)d" />
                  <StepCounter />
                  {level === "advanced" && (
                    <div className={styles.note}>
                      <h3>Почему формула работает для любого номера</h3>
                      <p>При n = 1 добавка равна нулю. Если запись верна для n, то следующий член получается прибавлением d. Тогда (n − 1)d + d = nd, как и требует формула для n + 1.</p>
                      <p>Можно начать с любого известного места k. До места n разница в номерах равна n − k.</p>
                      <Formula value="a_n=a_k+(n-k)d" />
                    </div>
                  )}
                </LessonRule>
              )}
              {item.id === "decrease" && (
                <>
                  <p>Найдём шестой член прогрессии 14, 9, 4, …</p>
                  {level === "foundations" && <p className={styles.note}>Чтобы не перепутать знак, всегда вычитай более ранний член из более позднего: 9 − 14.</p>}
                  <ExplanationSteps steps={firstExample} />
                  <PracticeTask question={tasks[1]} />
                </>
              )}
              {item.id === "apply" && (
                <>
                  <p>В третьем ряду зала 12 мест, в седьмом — 24. В каждом следующем ряду число мест увеличивается на одну и ту же величину. Сколько мест в десятом ряду?</p>
                  {level === "foundations" && <p className={styles.note}>Можно отметить ряды 3 → 4 → 5 → 6 → 7. Между ними четыре стрелки.</p>}
                  <ExplanationSteps steps={storyExample} />
                  <PracticeTask question={tasks[2]} />
                </>
              )}
              {item.id === "check" && <SelfCheck questions={progressionCheck.map((q,i)=>({...q,meaning:intro.meanings[3+i]}))} onPass={course ? () => completeLesson(course.id) : undefined} />}
              {item.id === "recap" && (
                <>
                  <ul className={styles.recap}>
                    <li>Чтобы найти разность, вычти предыдущий член из следующего.</li>
                    <li>Считай переходы между местами. От первого до n-го их n − 1.</li>
                    <li>Для проверки выпиши несколько членов, если номер небольшой.</li>
                  </ul>
                  <p>Тема для следующего урока — сумма первых n членов прогрессии.</p>
                  <details className="exam-disclosure">
                    <summary>Программа и учебники</summary>
                    <ul className={styles.recap}>
                      <li><a className="text-link" href="https://www.gov.kz/org/zhelezin-bilim/documents/details/573172?lang=ru">Типовая программа Казахстана</a> · 9 класс, цели 9.2.3.4 и часть 9.2.3.5 о n-м члене</li>
                      <li><a className="text-link" href="https://mektep.kz/7160">Алгебра, 9 класс, Абылкасымова и соавторы</a> · часть 1, §13</li>
                      <li><a className="text-link" href="https://forum.cep.nis.edu.kz/wp-content/uploads/2024/08/uchebnaya-programma-matematika-16082024.pdf#page=201">Программа НИШ по математике</a> · раздел про арифметическую прогрессию и ссылки на учебник НИШ</li>
                    </ul>
                  </details>
                  <Link className="text-link" href="/learn">К школьным урокам</Link>
                </>
              )}
            </section>
          ))}
        </div>
      </LessonReadingLayout>
    </article>
  );
}
