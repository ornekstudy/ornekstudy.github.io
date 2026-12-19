"use client";

import { useState } from "react";
import { ChevronDown, Lightbulb } from "lucide-react";
import type { ExamGuide } from "@/lib/exam-guides";
import type { Scene } from "@/lib/lesson-motion";
import { Diagram, Derivation } from "./lesson-motion";
import { Formula } from "./explanations";
import { ExamPicture } from "./exam-picture";
import css from "./nine-guide.module.css";
import motion from "./lesson-motion.module.css";
import style from "./exam-start.module.css";

const satPrompts: Record<string,string> = {
  "linear-equations": "Чему равен x в уравнении 3x + 6 = 21?",
  "linear-systems": "Если x + y = 7 и 2x + y = 10, чему равны x и y?",
  "linear-functions": "Найди наклон прямой через точки A(1, 2) и B(4, 8).",
  "linear-models": "В баке 2 литра. Каждую минуту поступает 3 литра. Сколько воды будет через 2 минуты?",
  "linear-inequalities": "Какие значения x подходят для −2x + 4 ≤ 10?",
  "sat-factors": "Найди все корни уравнения x² − 6x + 5 = 0.",
  "sat-vertex": "Какое наибольшее значение принимает y = 4 − (x − 2)²?",
  "sat-rates": "Две одинаковые тетради стоят вместе 6 долларов. Сколько стоит одна?",
  "sat-change": "Посещаемость выросла с 200 до 206 человек. На сколько процентов она увеличилась?",
  "sat-conditional": "Из пяти выпускников двое играют в шахматы. Есть ещё 20 младших учеников. Случайно выбранный ученик оказался выпускником. Какова вероятность, что он играет в шахматы?",
  "sat-growth": "Сначала было две особи. Каждые три часа численность удваивается. Сколько особей будет через шесть часов?",
  "sat-similar": "Треугольники ABC и DEF подобны в указанном порядке. AB = 2, DE = 4, BC = 3. Найди EF.",
  "sat-right": "В прямоугольном треугольнике противолежащий и прилежащий к углу A катеты равны 2 и 3 соответственно. Найди тангенс A.",
  "sat-circle": "Чему равна координата x центра окружности (x + 2)² + (y − 3)² = 25?"
};

function Translation({text}:{text?:string}) {
  return text ? <details className={css.help}>
    <summary>Перевод условия<ChevronDown size={15} aria-hidden/></summary>
    <p>{text}</p>
  </details> : null;
}

function Warmup({scene,guide}:{scene:Scene;guide:ExamGuide}) {
  const [choice,pick] = useState<number>();
  const correct = choice === scene.correct;
  return <div className={css.quiz} role="group" aria-label="Самопроверка без оценки">
    <div className={style.label}>Попробуй сам · без оценки</div>
    <h3 lang={guide.translation ? "en" : "ru"}>{guide.check ?? scene.question[0]}</h3>
    <Translation text={guide.translation}/>
    <div className={css.options}>
      {scene.options.map((label,index) => <button type="button" key={label} aria-pressed={index===choice}
        data-right={choice===index ? correct : undefined} onClick={()=>pick(index)}>{label}</button>)}
    </div>
    <div role="status" data-right={correct} aria-atomic="true">
      {choice!==undefined && <><strong>{correct ? "Верно. " : "Попробуй ещё. "}</strong>
        {correct ? scene.reason[0] : guide.misses[scene.options[choice]] ?? scene.hint[0]}</>}
    </div>
  </div>;
}

export function ExamStart({id,guide,scene,context,sat}:{
  id:string; guide:ExamGuide; scene:Scene; context:string; sat:boolean;
}) {
  const [frame,select] = useState(0);
  const expression = scene.frames[frame];
  return <div className={css.start} lang="ru" data-lesson-motion="">
    <div>
      <p className={css.question} lang={sat ? "en" : "ru"}>{guide.task}</p>
      {sat && <Translation text={satPrompts[id]}/>}
    </div>
    <div className={css.panel}>
      <div className={css.tabs} role="group" aria-label="Разбор примера">
        {["Условие","Решение","Итог"].map((label,i)=>
          <button type="button" key={label} aria-pressed={i===frame} onClick={()=>select(i)}>{label}</button>)}
      </div>
      <div className={css.display}>
        <div className={style.figure}>
          {scene.picture==="steps" ? <Derivation frames={scene.frames} step={frame}/> :
            scene.picture==="math" ? <ExamPicture id={id} i={frame}/> :
            <svg viewBox="0 0 300 126" className={motion.diagram} aria-hidden="true">
              <Diagram kind={scene.picture} i={frame}/>
            </svg>}
        </div>
        <div className={css.readout} aria-live="polite" aria-atomic="true">
          {scene.picture==="steps" ? <span className={motion.spoken}>{expression}</span> :
            <div className={css.math} key={frame}>{scene.picture==="math" ? <Formula value={expression}/> : expression}</div>}
          <p>{guide.steps[frame]}</p>
        </div>
      </div>
      <div className={css.controls}>
        <details className={css.help}>
          <summary><Lightbulb size={16} aria-hidden/>Идея урока<ChevronDown size={15} aria-hidden/></summary>
          <p>{context}</p>
        </details>
        <button type="button" className={css.advance} onClick={()=>select((frame+1)%3)}>
          {["Как решить?","Показать итог","Ещё раз"][frame]}
        </button>
      </div>
    </div>
    <Warmup scene={scene} guide={guide}/>
  </div>;
}
