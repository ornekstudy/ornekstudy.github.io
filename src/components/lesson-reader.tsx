"use client";
import { LessonRule } from "./lesson-rule";
import { nineRules } from "@/lib/lessons/nine-rules";
import { upperRules } from "@/lib/lessons/upper-rules";
import { StudyArt } from "./study-art";
import { LessonMotion } from "./lesson-motion";
import { schoolScenes } from "@/lib/school-scenes";
import Link from "next/link";
import { LessonWorkspaceAction } from "./workspace/integration";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { lessons } from "@/lib/content";
import { lessonBlocks } from "@/lib/learning";
import { useProgress } from "@/lib/progress";
import { playSound } from "@/lib/sounds";
import { FirstMove } from "./first-move";
import { olympiadChecks, seniorOpeners } from "@/lib/lessons/senior-openers";
import { ConceptLab } from "./concept-lab";
import {
  ExplanationBody,
  ReaderTools,
  ExplanationSteps,
  Formula,
} from "./explanations";
import { FocusToggle } from "./learning-feedback";
import { LessonReadingLayout } from "./lesson-reading-layout";
import type { Guide } from "@/lib/lessons/nine-guides";
import type { ProgressionQuestion } from "@/lib/lessons/progression-preview";
import { Meaning, NineStart } from "./nine-start";
import { PracticeTask } from "./progression-reader";
import type { SeniorIntro } from "@/lib/lessons/senior";
import { SeniorStart } from "./senior-start";

export function LessonDetail({ id, guided }: { id: string; guided?: {intro:Guide | SeniorIntro; practice:ProgressionQuestion[]} }) {
  const { progress, ready, completeLesson, setLastLesson, setLessonPosition } =
    useProgress();
  const lesson = lessons.find((l) => l.id === id);
  const [celebrate, setCelebrate] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (lesson && ready) setLastLesson(id);
  }, [id, lesson, ready, setLastLesson]);
  if (!lesson)
    return (
      <div className="empty-state">
        <h1>Урок не найден</h1>
        <Link className="button secondary" href="/learn">
          Все уроки
        </Link>
      </div>
    );
  const sceneId = id==="sequences" ? "legacy-sequences" : id;
  const rule = upperRules[sceneId] ?? nineRules[id];
  const blocks = lessonBlocks(lesson, progress.explanationLevel).map(item =>
    rule && item.kind === "theory" && item.index === 0 ? {...item, title:rule[0]} : item);
  const index = Math.max(
    0,
    blocks.findIndex((b) => b.id === progress.lessonPositions[id]),
  );
  const block = blocks[index];
  const senior = guided && "slides" in guided.intro ? guided.intro : undefined;
  const series = !!senior || schoolScenes[id]?.picture==="math";
  const complete = !!progress.completedLessons[id];
  const example =
    block.kind === "example" ? lesson.examples[block.index!] : null;
  function go(next: number) {
    if (block.kind === "recap") setCelebrate(false);
    setLessonPosition(id, blocks[next].id);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }
  function finish() {
    completeLesson(id);
    setCelebrate(true);
    playSound("correct", !progress.soundMuted, progress.soundVolume);
  }
  return (
    <article className="stack lesson-reader" data-series={series}>
      <div className="reader-top">
        <Link className="text-link" href={"/learn?track="+encodeURIComponent(lesson.track)}>
          <ArrowLeft size={16} />
          {lesson.track} · Все главы
        </Link>
        <FocusToggle />
      </div>
      <header className="page-header">
        <StudyArt place="header" />
        <div>
          <p className="eyebrow">
            {lesson.track} · {lesson.topic}<span className="reader-minutes"> · ~{lesson.minutes} мин</span>
          </p>
          <h1>{lesson.title}</h1>
          {!guided && (!series || index===0) && <p className="muted reader-goal-wide">{lesson.description}</p>}
        </div>
        <span className="pill">
          <Clock3 size={15} />~{lesson.minutes} мин
        </span>
      </header>
      <ReaderTools goal={!guided ? lesson.description : undefined}><LessonWorkspaceAction lesson={lesson}/></ReaderTools>
      <LessonReadingLayout steps={blocks} index={index} onStep={go} nextHref={`/practice?lesson=${id}`}
        outlineLabel="Шаги урока" progressLabel="Текущий шаг урока"
        progressText={`Шаг ${index + 1} из ${blocks.length}`}
        note={complete ? "Урок отмечен изученным" : "Место сохраняется автоматически"}
        outlineLink={
          <Link className="text-link" href={`/practice?lesson=${id}`}>
            Открыть практику <ArrowRight size={15} />
          </Link>
        }
        next={index < blocks.length - 1 ? (
          <button className="button" type="button" onClick={() => go(index + 1)}>
            Следующий шаг <ArrowRight size={16} />
          </button>
        ) : (
          <Link href={`/practice?lesson=${id}`} className="button">
            К задачам <ArrowRight size={16} />
          </Link>
        )}>
          <section key={block.id} className="card reading-block" data-stage={block.kind}>
            <p className="eyebrow">ШАГ {index + 1}</p>
            <h2 tabIndex={-1} ref={heading} className="block-heading">
              {block.title}
            </h2>
            {block.kind === "intro" && (
              guided ? ("slides" in guided.intro
                ? <SeniorStart key={id} intro={guided.intro} id={id} sceneId={sceneId} />
                : <NineStart key={id} guide={guided.intro} id={id}/>) : <>
                {seniorOpeners[id] ? <FirstMove task={seniorOpeners[id]}/> : <p className="reading-lead">
                  {series ? lesson.theory.foundations[0].text : "Начнём с наглядной идеи, а затем разберём, почему она работает."}
                </p>}
                <details className="exam-disclosure"><summary>Чему научимся</summary>
                <div className="learning-goals">
                  <h3>После урока ты сможешь</h3>
                  <ul>
                    {lesson.goals.map((goal) => (
                      <li key={goal}>
                        <Check size={16} />
                        <span>{goal}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                </details>
                <ConceptLab key={id} id={id} />
              </>
            )}
            {block.kind === "foundations" && (
              <ExplanationSteps steps={lesson.theory.foundations} />
            )}
            {block.kind === "theory" && (
              <LessonRule rule={block.index===0 ? rule : undefined}>
              <ExplanationSteps
                afterFirst={!guided && block.index===0 ? <LessonMotion scene={schoolScenes[sceneId]} /> : undefined}
                steps={lesson.theory.steps.slice(
                  block.index! * 2,
                  block.index! * 2 + 2,
                ).map((item,i) => !i && (item.title === block.title || item.title === "Главная закономерность")
                  ? {...item, title:undefined} : item)}
              />
              {senior && block.index===0 && <details className="exam-disclosure">
                <summary>{schoolScenes[sceneId].picture==="math"?"Ещё один пример по шагам":"Поэкспериментировать с числами"}</summary>
                {schoolScenes[sceneId].picture==="math"
                  ? <LessonMotion scene={schoolScenes[sceneId]} showCheck={false}/>
                  : <ConceptLab id={id}/>}
              </details>}
              </LessonRule>
            )}
            {block.kind === "advanced" && (
              <ExplanationSteps steps={lesson.theory.advanced} />
            )}
            {example && (
              <>
                <p className="example-prompt">{example.prompt}</p>
                <Formula value={example.formula} />
                {guided && <Meaning text={("slides" in guided.intro ? guided.intro.examples : guided.intro.meanings)[block.index!]} />}
                <ExplanationBody explanation={example.explanation} />
                {olympiadChecks[id] && <FirstMove task={olympiadChecks[id][block.index!]}/> }
                {guided && <PracticeTask question={guided.practice[block.index!]} />}
              </>
            )}
            {block.kind === "mistakes" && (
              <div className="common-mistakes">
                {lesson.commonMistakes.map((m) => (
                  <div key={m.title}>
                    <h3>{m.title}</h3>
                    <p>{m.text}</p>
                    {m.formula && <Formula value={m.formula} />}
                  </div>
                ))}
              </div>
            )}
            {block.kind === "recap" && (
              <>
                <ul className="recap-list">
                  {lesson.recap.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={18} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div
                  className="lesson-finish"
                  data-complete={complete || undefined}
                  data-celebrate={celebrate || undefined}
                >
                  <h3 className="lesson-finish-title">
                    {complete && <CheckCircle2 className="lesson-completion-mark" size={20} aria-hidden="true" />}
                    {complete
                      ? "Ещё одна идея стала понятнее."
                      : "Готов перейти от понимания к решению?"}
                  </h3>
                  <p className="muted">
                    Отметь урок, когда сможешь объяснить главную идею своими
                    словами. Затем реши {lesson.problemIds.length} задачи по
                    теме.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      className="button secondary"
                      disabled={complete}
                      onClick={finish}
                    >
                      <Check size={17} />
                      {complete ? "Урок изучен" : "Отметить изученным"}
                    </button>
                    <Link className="button" href={`/practice?lesson=${id}`}>
                      Закрепить практикой <ArrowRight size={17} />
                    </Link>
                  </div>
                  <p role="status" className="completion-note">
                    {complete
                      ? "Готово. Прогресс обновлён в дереве знаний."
                      : "Можно вернуться к любому шагу — время не ограничено."}
                  </p>
                </div>
              </>
            )}
          </section>
      </LessonReadingLayout>
    </article>
  );
}
