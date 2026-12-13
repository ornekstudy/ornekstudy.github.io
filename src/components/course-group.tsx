"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { lessons } from "@/lib/content";
import { lessonBlocks } from "@/lib/learning";
import { useProgress } from "@/lib/progress";
import { gradeNine, chapterState } from "@/lib/lessons/grade9-map";
import { CourseArt } from "./course-art";
import styles from "./course.module.css";

export function CourseGroup({ group }: { group: string }) {
  const { progress } = useProgress();
  const school = group === "9 класс";
  const cards = school ? gradeNine.map(unit => {
    const { started, done, next, finished } = chapterState(unit, progress);
    return { ...unit, type: "Алгебра", status: done + " из " + unit.lessons.length + " уроков",
      percent: done / unit.lessons.length, finished,
      target: started && !finished ? next.href : unit.href,
      action: finished ? "Повторить" : !started ? "К главе" : next === unit.review ? "Самопроверка" : "Продолжить" };
  }) : lessons.filter(l => l.track === group).map(l => {
    const steps = lessonBlocks(l, progress.explanationLevel);
    const index = steps.findIndex(b => b.id === progress.lessonPositions[l.id]);
    const finished = !!progress.completedLessons[l.id];
    const started = index >= 0 || progress.lastLesson === l.id;
    const href = "/learn/" + l.id;
    return { ...l, href, target: href, type: l.topic, finished,
      status: finished ? "Урок пройден" : started ? "Шаг " + (Math.max(0, index) + 1) + " из " + steps.length : l.minutes + " мин · " + steps.length + " шагов",
      percent: finished ? 1 : Math.max(0, index) / steps.length,
      action: finished ? "Повторить" : started ? "Продолжить" : "К уроку" };
  });

  return <section lang="ru" className={styles.group} aria-label={group}>
    <header><h2>{group}</h2><span>{school ? "Главы" : "Уроки"} · {cards.length}</span></header>
    <div className={styles.grid}>
      {cards.map((c, index) => <article className={styles.tile} key={c.id} data-art={c.id}>
        <div className={styles.top}>
          <span>{c.type}{school && " · Глава " + (index + 1)}</span>
          <CourseArt id={c.id} />
        </div>
        <h3><Link href={c.href} prefetch={false}>{c.title}</Link></h3>
        <p>{c.description}</p>
        <div className={styles.line} aria-hidden="true"><i style={{width: c.percent * 100 + "%"}} /></div>
        <div className={styles.bottom}>
          <span>{c.finished && <CheckCircle2 size={15} aria-hidden="true" />}{c.status}</span>
          {c.href === c.target ? <strong aria-hidden="true">{c.action} <ArrowRight size={16}/></strong>
            : <Link href={c.target} aria-label={c.action + " · " + c.title}>{c.action} <ArrowRight size={16}/></Link>}
        </div>
      </article>)}
    </div>
  </section>;
}
