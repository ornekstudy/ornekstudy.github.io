"use client";
import { LessonRule } from "./lesson-rule";
import { nineRules } from "@/lib/lessons/nine-rules";
import { StudyArt } from "./study-art";
import { NineStart } from "./nine-start";
import { guides } from "@/lib/lessons/nine-guides";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { useProgress } from "@/lib/progress";
import { untProgressionPracticePath } from "@/lib/lessons/unt-progressions";
import {
  progressionChapterPath, progressionLegacyTopic, progressionModule, progressionProgressId, progressionReview,
  type ProgressionLesson,
} from "@/lib/lessons/progression-chapter";
import { ExplanationSteps, ReaderTools } from "./explanations";
import { LessonReadingLayout } from "./lesson-reading-layout";
import { SchoolChapter } from "./school-chapter";
import { PracticeTask, ProgressionPreview, SelfCheck, useReadingPosition } from "./progression-reader";
import styles from "./progression.module.css";

export function ProgressionChapter() {
  return <SchoolChapter id="progressions" goals={progressionModule.map(l => l.goal)} practice={untProgressionPracticePath} />;
}

export function ArithmeticTermLesson() {
  return <ProgressionPreview course={{ id: progressionProgressId(progressionLegacyTopic), next: progressionChapterPath + "/arithmetic-sum" }} />;
}

export function ChapterLesson({ lesson, next, children, guide, chapterPath = progressionChapterPath,
  positionId = progressionProgressId(lesson.id) }: {
  lesson: ProgressionLesson; next: string; children?: ReactNode; chapterPath?: string; positionId?: string;
  guide?: {
    idea: ReactNode;
    boundary: ReactNode;
    example: ReactNode;
    apply: ReactNode;
    recap: ReactNode;
  };
}) {
  const { progress, setLessonPosition, completeLesson } = useProgress();
  useReadingPosition(positionId);
  const heading = useRef<HTMLHeadingElement>(null);
  const intro = guides[lesson.id];
  const meanings = intro?.meanings;
  const rule = nineRules[lesson.id];
  const steps = [
    { id: "idea", title: guide ? lesson.concept[0].title : "Разберём на примере" },
    { id: guide ? "boundary" : "rule", title: rule[0] },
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
    <article className={`stack lesson-reader exam-reader ${styles.preview}`} data-series="true" lang="ru">
      <Link className="text-link" href={chapterPath}>← К главе</Link>
      <header className="page-header">
        <StudyArt place="header" />
        <div>
        <p className="eyebrow">Алгебра · 9 класс · {lesson.reference}</p>
        <h1>{lesson.title}</h1><p className="muted reader-goal-wide">{lesson.goal}</p>
      </div></header>
      <ReaderTools locale="ru" goal={lesson.goal} />
      <LessonReadingLayout steps={steps} index={index} onStep={go} nextHref={next}
        outlineLabel="Шаги урока" progressLabel="Текущий шаг урока" progressText={`Шаг ${index + 1} из ${steps.length}`}
        note={completed ? "Самопроверка пройдена" : "Шаг урока сохраняется"}
        next={isLast ? <Link className="button" href={next}>{next.endsWith("/review") ? "К самопроверке главы" : "Следующий урок"}
          <ArrowRight size={16} aria-hidden="true" /></Link> : (
          <button className="button" type="button" onClick={() => go(index + 1)}>Следующий шаг <ArrowRight size={16} aria-hidden="true" /></button>
        )}>
        {steps.map((step, stepIndex) => (
          <section key={step.id} data-stage={step.id} hidden={index !== stepIndex} className={`card reading-block ${styles.step}`}>
            <h2 className="block-heading" tabIndex={-1} ref={index === stepIndex ? heading : undefined}>{step.title}</h2>
            {guide && (step.id === "idea" || step.id === "boundary") && <LessonRule rule={step.id === "boundary" ? rule : undefined}>
              {step.id === "idea" && lesson.id === "regions" ? null : <p>{lesson.concept[stepIndex].text}</p>}
              {step.id === "idea" && level === "foundations" && <p className={styles.note}>{lesson.foundations}</p>}
              {guide[step.id]}
              {step.id === "boundary" && level === "advanced" && <div className={styles.note}><ExplanationSteps steps={lesson.deeper} /></div>}
            </LessonRule>}
            {!guide && step.id === "idea" && <NineStart guide={intro} id={lesson.id} basics={lesson.foundations} />}
            {step.id === "rule" && <LessonRule rule={rule}>
              <ExplanationSteps steps={lesson.concept} />
              {children && <details className="exam-disclosure">
                <summary>Исследовать на рисунке</summary>
                {children}
              </details>}
              {level === "advanced" && <div className={styles.note}><ExplanationSteps steps={lesson.deeper} /></div>}
            </LessonRule>}
            {(step.id === "example" || step.id === "apply") && (() => {
              const n = step.id === "example" ? 0 : 1;
              const {steps,task} = lesson.examples[n];
              return <><ExplanationSteps steps={steps} />{guide?.[step.id]}
                <PracticeTask question={{...task,meaning:task.meaning ?? meanings?.[n]}} /></>;
            })()}
            {step.id === "check" && <SelfCheck questions={lesson.check.map((q,i)=>({...q,meaning:q.meaning ?? meanings?.[i+2]}))} onPass={() => completeLesson(positionId)} />}
            {step.id === "recap" && <><p>{lesson.takeaway}</p>{guide?.recap}</>}
          </section>
        ))}
      </LessonReadingLayout>
    </article>
  );
}

export function ChapterReview() {
  const { completeLesson, progress } = useProgress();
  const id = progressionProgressId("review");
  useReadingPosition(id);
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
