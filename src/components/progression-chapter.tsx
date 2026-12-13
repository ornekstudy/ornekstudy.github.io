"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { useProgress } from "@/lib/progress";
import { untProgressionPracticePath } from "@/lib/lessons/unt-progressions";
import {
  progressionChapterPath, progressionLegacyTopic, progressionModule, progressionProgressId, progressionReview,
  type ProgressionLesson,
} from "@/lib/lessons/progression-chapter";
import { ExplanationSelector, ExplanationSteps } from "./explanations";
import { LessonReadingLayout } from "./lesson-reading-layout";
import { PracticeTask, ProgressionPreview, SelfCheck } from "./progression-reader";
import styles from "./progression.module.css";

export function ProgressionChapter() {
  const { progress } = useProgress();
  const next = progressionModule.find(lesson => !progress.completedLessons[progressionProgressId(lesson.id)]);
  return (
    <div className="exam-page" lang="ru">
      <header className="exam-heading">
        <Link className="text-link" href="/learn?track=9%20класс">Все темы 9 класса</Link>
        <p className="eyebrow">Алгебра · 9 класс</p>
        <h1>Последовательности и прогрессии</h1>
        <p>Семь уроков, смешанная самопроверка и отдельная практика для профильного ЕНТ.</p>
        <div className="exam-actions">
          <Link className="button" href={progressionChapterPath + "/" + (next?.id ?? "review")}>
            {next ? "Перейти к уроку" : "К смешанной самопроверке"} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>
      <ol className={styles.chapter}>
        {progressionModule.map((lesson, index) => {
          const key = progressionProgressId(lesson.id);
          const status = progress.completedLessons[key] ? "Самопроверка пройдена"
            : progress.lessonPositions[key] ? "Продолжить" : "Открыть";
          return (
            <li key={lesson.id}>
              <Link className="exam-panel exam-horizontal" href={progressionChapterPath + "/" + lesson.id}>
                <div><small className="muted">Урок {index + 1} · {lesson.reference}</small>
                  <h2>{lesson.title}</h2><p>{lesson.goal}</p></div>
                <span className="text-link">{status} <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="exam-actions">
        <Link className="button secondary" href={progressionChapterPath + "/review"}>Смешанная самопроверка</Link>
        <Link className="button secondary" href={untProgressionPracticePath}>Практика профильного ЕНТ</Link>
      </div>
    </div>
  );
}

export function ArithmeticTermLesson() {
  return <ProgressionPreview course={{ id: progressionProgressId(progressionLegacyTopic), next: progressionChapterPath + "/arithmetic-sum" }} />;
}

export function ChapterLesson({ lesson, next, children, chapterPath = progressionChapterPath,
  positionId = progressionProgressId(lesson.id) }: {
  lesson: ProgressionLesson; next: string; children?: ReactNode; chapterPath?: string; positionId?: string;
}) {
  const { progress, setLessonPosition, completeLesson } = useProgress();
  const heading = useRef<HTMLHeadingElement>(null);
  const steps = [
    { id: "idea", title: "Разберём идею" },
    { id: "example", title: lesson.examples[0].title },
    { id: "apply", title: lesson.examples[1].title },
    { id: "check", title: "Самопроверка" },
    { id: "recap", title: "Что запомнить" },
  ];
  const index = Math.max(0, steps.findIndex(step => step.id === progress.lessonPositions[positionId]));
  const isLast = index === steps.length - 1;
  const completed = Boolean(progress.completedLessons[positionId]);
  const level = progress.explanationLevel;
  function go(nextIndex: number) {
    setLessonPosition(positionId, steps[nextIndex].id);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <article className={`stack lesson-reader exam-reader ${styles.preview}`} lang="ru">
      <Link className="text-link" href={chapterPath}>← К главе</Link>
      <header className="page-header"><div>
        <p className="eyebrow">Алгебра · 9 класс · {lesson.reference}</p>
        <h1>{lesson.title}</h1><p className="muted">{lesson.goal}</p>
      </div></header>
      <ExplanationSelector />
      <LessonReadingLayout steps={steps} index={index} onStep={go} nextHref={next}
        outlineLabel="Шаги урока" progressLabel="Текущий шаг урока" progressText={`Шаг ${index + 1} из ${steps.length}`}
        note={completed ? "Самопроверка пройдена" : "Шаг урока сохраняется"}
        next={isLast ? <Link className="button" href={next}>{next.endsWith("/review") ? "К самопроверке главы" : "Следующий урок"}
          <ArrowRight size={16} aria-hidden="true" /></Link> : (
          <button className="button" type="button" onClick={() => go(index + 1)}>Следующий шаг <ArrowRight size={16} aria-hidden="true" /></button>
        )}>
        {steps.map((step, stepIndex) => (
          <section key={step.id} hidden={index !== stepIndex} className={`card reading-block ${styles.step}`}>
            <h2 className="block-heading" tabIndex={-1} ref={index === stepIndex ? heading : undefined}>{step.title}</h2>
            {step.id === "idea" && <>
              {level === "foundations" && <div className={styles.note}><p>{lesson.foundations}</p></div>}
              <ExplanationSteps steps={lesson.concept} />
              {children}
              {level === "advanced" && <div className={styles.note}><ExplanationSteps steps={lesson.deeper} /></div>}
            </>}
            {step.id === "example" && <><ExplanationSteps steps={lesson.examples[0].steps} /><PracticeTask question={lesson.examples[0].task} /></>}
            {step.id === "apply" && <><ExplanationSteps steps={lesson.examples[1].steps} /><PracticeTask question={lesson.examples[1].task} /></>}
            {step.id === "check" && <SelfCheck questions={lesson.check} onPass={() => completeLesson(positionId)} />}
            {step.id === "recap" && <p>{lesson.takeaway}</p>}
          </section>
        ))}
      </LessonReadingLayout>
    </article>
  );
}

export function ChapterReview() {
  const { completeLesson, progress } = useProgress();
  const id = progressionProgressId("review");
  return (
    <article className={`exam-page exam-reader ${styles.preview}`} lang="ru">
      <header className="exam-heading">
        <Link className="text-link" href={progressionChapterPath}>← К главе</Link>
        <h1>Самопроверка по прогрессиям</h1>
        <p>Перед вычислениями реши, что нужно найти: один член, конечную сумму или бесконечную сумму.</p>
      </header>
      <section className={`card reading-block ${styles.step}`}>
        <h2>Четыре смешанные задачи</h2>
        {progress.completedLessons[id] && <p className="muted">Ты уже проходил эту самопроверку.</p>}
        <SelfCheck questions={progressionReview} onPass={() => completeLesson(id)} />
      </section>
      <Link className="button secondary" href={untProgressionPracticePath}>Практика профильного ЕНТ</Link>
    </article>
  );
}
