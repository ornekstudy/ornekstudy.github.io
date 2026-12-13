"use client";

import Link from "next/link";
import { ArrowRight, Check, ListChecks } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { gradeNine, chapterState } from "@/lib/lessons/grade9-map";
import type { ProgressionQuestion } from "@/lib/lessons/progression-preview";
import { CourseArt } from "./course-art";
import { SelfCheck, useReadingPosition } from "./progression-reader";
import reader from "./progression.module.css";
import styles from "./counting.module.css";
import course from "./course.module.css";

export function SchoolChapter({ id, goals, intro, practice }: {
  id: string; goals: readonly string[]; intro?: string; practice?: string;
}) {
  const { progress } = useProgress();
  const unit = gradeNine.find(u => u.id === id)!;
  const { next, done, started, finished } = chapterState(unit, progress);
  const items = [...unit.lessons, unit.review];
  return <div className="exam-page" lang="ru">
    <header className="exam-heading">
      <Link className="text-link" href="/learn?track=9%20класс">← Все темы 9 класса</Link>
      <div className={course.hero} data-art={id}>
        <div>
          <p>Алгебра · 9 класс</p><h1>{unit.title}</h1>
          <p>{intro ?? unit.description}</p>
          <Link className="button" href={next.href}>
            {finished ? "Повторить самопроверку" : next === unit.review ? "К самопроверке" : started ? "Продолжить" : "Начать первый урок"}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <CourseArt id={id} />
      </div>
    </header>
    <div className={styles.meter}>
      <strong>Уроки главы</strong><span>Пройдено {done} из {unit.lessons.length}</span>
    </div>
    <ol className={styles.list}>
      {items.map((item, i) => {
        const passed = !!progress.completedLessons[item.key];
        return <li key={item.key}>
          <Link href={item.href} prefetch={false} data-active={item === next && !passed} data-done={passed}>
            <span className={styles.mark}>{passed ? <Check size={18} aria-label="Пройдено" />
              : item === unit.review ? <ListChecks size={20} aria-hidden="true" /> : i + 1}</span>
            <div><h2>{item === unit.review ? "Самопроверка по главе" : item.title}</h2>
              <p>{goals[i] ?? "Задачи на разные методы. Выбери подходящий способ самостоятельно."}</p></div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </li>;
      })}
    </ol>
    {practice && <Link className="button secondary" href={practice}>Практика профильного ЕНТ</Link>}
  </div>;
}

export function SchoolReview({ id, questions }: { id: string; questions: ProgressionQuestion[] }) {
  const { progress, completeLesson } = useProgress();
  const unit = gradeNine.find(u => u.id === id)!;
  const key = unit.review.key;
  useReadingPosition(key);
  const { finished, next } = chapterState(unit, progress);
  const after = gradeNine[gradeNine.indexOf(unit)+1];
  return <article className={"exam-page exam-reader " + reader.preview} lang="ru">
    <header className="exam-heading">
      <Link className="text-link" href={unit.href}>← К главе</Link>
      <h1>{unit.review.title}</h1>
      <p>Дробные ответы можно вводить через косую черту, например 2/3. Не округляй промежуточные значения.</p>
    </header>
    <section className={"card reading-block " + reader.step}>
      <h2>Четыре задачи на разные методы</h2>
      <SelfCheck questions={questions} onPass={() => completeLesson(key)} />
    </section>
    {progress.completedLessons[key] && <Link className="button secondary" href={!finished ? next.href : after?.href ?? "/learn?track=9%20класс"}>
      {!finished ? "К уроку · " + next.title : after ? "Следующая глава · " + after.title : "Все главы 9 класса"}
    </Link>}
  </article>;
}
