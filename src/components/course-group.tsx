"use client";

import Link from "next/link";
import {useEffect, useRef} from "react";
import { ArrowRight, Check, ChevronDown, ListChecks } from "lucide-react";
import type { CourseState } from "@/lib/school-catalog";
import { courseCount, courseSize } from "@/lib/course-counts";
import { useProgress } from "@/lib/progress";
import { useExamText } from "./exam-locale";
import { CourseArt } from "./course-art";
import { CourseIllustration } from "./course-illustration";
import styles from "./school-catalog.module.css";

export function CourseCovers({courses}:{courses:CourseState[]}) {
  const {locale}=useExamText();
  return <div className={styles.covers} lang="ru">
    {courses.map(({track,illustration,description,chapters,done,total,resume})=>{
      const href="/learn?track="+encodeURIComponent(track);
      return <article className={styles.cover} key={track} data-art={illustration}>
        <Link className={styles.face} href={href} prefetch={false} scroll={false}>
          <div className={styles.caption}>
            <h2>{track}</h2>
            <strong>{courseSize(chapters.length,total,locale)}</strong>
            <p>{description}</p>
          </div>
          <CourseIllustration kind={illustration}/>
        </Link>
        <div className={styles.foot}>
          <div className={styles.progress}>
            <div className={styles.meter} aria-hidden><i style={{width:(done/total*100)+"%"}}/></div>
            <span>Изучено {done} из {total}</span>
          </div>
          {resume ? <Link className={styles.resume} href={resume.href} title={resume.title}
            aria-label={"Продолжить · "+resume.title}>Продолжить <ArrowRight size={16}/></Link>
          : <span className={styles.open} aria-hidden>К главам <ArrowRight size={16}/></span>}
        </div>
      </article>;
    })}
  </div>;
}

export function CourseGroup({course}:{course:CourseState}){
  const {progress,ready}=useProgress();
  const {locale,t}=useExamText();
  const {track,chapters,total,active,next,resume,illustration}=course;
  const route=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!ready || !route.current) return;
    const el=route.current;
    const current=el.querySelector("details[open]");
    if(active>0 && current && current.getBoundingClientRect().top>window.innerHeight*.6){
      current.scrollIntoView({block:"start"});
    }else if(el.getBoundingClientRect().top<0){
      window.scrollTo(0,0);
    }
  },[ready,active]);
  return <section ref={route} className={styles.route} aria-label={track} data-art={illustration} lang="ru">
    <header><h2>{track}</h2><span>{courseSize(chapters.length,total,locale)}</span></header>
    {chapters.map((chapter,i)=>{
      const selected=i===active;
      const review=chapter.review;
      return <details key={chapter.art} className={styles.chapter} data-chapter={chapter.art}
        open={selected && ready} data-current={selected && !!next}>
        <summary>
          <span className={styles.thumb}><CourseArt id={chapter.art}/></span>
          <span className={styles.index}>Глава {i+1}</span>
          <strong>{chapter.title}</strong>
          <small>{courseCount(chapter.lessons.length,"lesson",locale)}{chapter.done>0 && " · изучено "+chapter.done}</small>
          <ChevronDown className={styles.chevron} size={18} aria-hidden/>
        </summary>
        <ol>
          {chapter.lessons.map((item,j)=>{
            const done=Boolean(progress.completedLessons[item.key]);
            const started=!done && (resume===item || !!progress.lessonPositions[item.key]);
            const state=done?"Изучено":started?"Продолжить":next===item?"Начать":item.minutes?item.minutes+" "+t("minute"):"";
            return <li key={item.key}>
              <Link href={item.href} prefetch={false} className={styles.row} data-next={next===item}>
                <span className={styles.number} aria-hidden>{done?<Check size={15}/>:j+1}</span>
                <span>{item.title}</span>
                <small>{state}</small><ArrowRight size={15} aria-hidden/>
              </Link>
            </li>;
          })}
        </ol>
        {chapter.href && review && <footer>
          <Link href={chapter.href} prefetch={false}>Обзор главы</Link>
          <Link href={review.href} prefetch={false}><ListChecks size={16}/>Самопроверка {progress.completedLessons[review.key] && <Check size={15} aria-label="Пройдена"/>}</Link>
        </footer>}
      </details>;
    })}
  </section>;
}
