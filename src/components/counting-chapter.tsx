"use client";

import Link from "next/link";
import { ArrowRight, Check, ListChecks } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { countingKey, countingPath, countingTopics, resumeCounting } from "@/lib/lessons/counting-map";
import { ChapterArt } from "./chapter-art";
import styles from "./counting.module.css";

export function CountingChapter() {
  const { progress: { completedLessons, lastLesson } } = useProgress();
  const done = countingTopics.filter(t => completedLessons[countingKey(t.id)]).length;
  const remaining = countingTopics.find(t => !completedLessons[countingKey(t.id)]);
  const resume = resumeCounting(lastLesson, completedLessons);
  const next = resume?.href ?? countingPath + "/" + (remaining?.id ?? "review");
  const passed = !!completedLessons[countingKey("review")];
  const items = [...countingTopics, { id: "review", title: "Самопроверка по главе",
    goal: "Шесть задач вперемешку. Выбери подходящий метод для каждой." } as const];
  return <div className="exam-page" lang="ru">
    <header className="exam-heading">
      <Link className="text-link" href="/learn?track=9%20класс">← Все темы 9 класса</Link>
      <div className={styles.hero}>
        <div>
          <p className="eyebrow">Алгебра · 9 класс</p>
          <h1>Элементы комбинаторики</h1>
          <p>Из четырёх ребят можно собрать шесть разных пар. Почему вариантов станет вдвое больше, если в каждой паре выбрать капитана?</p>
          <Link className="button" href={next}>
            {next.endsWith("/review") ? passed ? "Повторить самопроверку" : "К самопроверке" : done || resume ? "Продолжить" : "Начать первый урок"}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ChapterArt />
      </div>
    </header>
    <div className={styles.meter}>
      <strong>Уроки главы</strong>
      <span>Пройдено {done} из {countingTopics.length}</span>
    </div>
    <ol className={styles.list}>
      {items.map(({ id, title, goal }, i) => {
        const href = countingPath + "/" + id;
        const finished = !!completedLessons[countingKey(id)];
        return <li key={id}>
          <Link href={href} data-active={href === next && !finished} data-done={finished}>
            <span className={styles.mark}>{finished ? <Check size={18} aria-label="Пройдено" />
              : id === "review" ? <ListChecks size={20} aria-hidden="true" /> : i + 1}</span>
            <div><h2>{title}</h2><p>{goal}</p></div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </li>;
      })}
    </ol>
  </div>;
}
