"use client";

import { useState } from "react";
import { ChevronDown, Lightbulb } from "lucide-react";
import { schoolScenes } from "@/lib/school-scenes";
import { useProgress } from "@/lib/progress";
import type { Guide } from "@/lib/lessons/nine-guides";
import { Formula } from "./explanations";
import { NinePicture } from "./nine-picture";
import css from "./nine-guide.module.css";

export function NineStart({ id, guide, basics }: { id: string; guide: Guide; basics?: string }) {
  const {progress} = useProgress();
  const [frame, setFrame] = useState(0);
  const scene = schoolScenes[id];
  const statement = scene.frames[frame];
  return <div className={css.start}>
    <p className={css.question}>{guide.question}</p>
    {basics && <details className={css.help} key={progress.explanationLevel}
      open={progress.explanationLevel==="foundations"}>
      <summary>Вспомнить основу<ChevronDown size={15} aria-hidden/></summary>
      <p>{basics}</p>
    </details>}
    <div className={css.panel}>
      <div className={css.tabs} role="group" aria-label="Разбор примера">
        {["Условие","Решение","Итог"].map((name,i)=><button key={name} type="button"
          aria-pressed={frame === i} onClick={()=>setFrame(i)}>{name}</button>)}
      </div>
      <div className={css.display}>
        <NinePicture id={id} i={frame} />
        <div aria-live="polite" aria-atomic="true" className={css.readout}>
          <div key={frame} className={css.math}>
            {scene.picture==="math"?<Formula value={statement}/>:statement}
          </div>
          <p>{guide.narration[frame]}</p>
        </div>
      </div>
      <div className={css.controls}>
        <details className={css.help}>
          <summary><Lightbulb size={16} aria-hidden/>Объясни по-другому<ChevronDown size={15} aria-hidden/></summary>
          <p>{guide.anotherWay}</p>
        </details>
        <button type="button" className={css.advance} onClick={()=>setFrame((frame+1)%3)}>
          {["Как решить?","Показать итог","Ещё раз"][frame]}
        </button>
      </div>
    </div>
    <ChoiceCheck id={id} misses={guide.misses}/>
  </div>;
}

export function ChoiceCheck({id,misses}:{id:string;misses:Guide["misses"]}) {
  const [answer, setAnswer] = useState<number>();
  const scene = schoolScenes[id];
  const correct = answer === scene.correct;
  return <div className={css.quiz} role="group" aria-label="Короткая проверка">
      <h3>{scene.question[0]}</h3>
      <div className={css.options}>
        {scene.options.map((label,i)=><button key={label} type="button" aria-pressed={i===answer}
          data-right={i===answer?correct:undefined} onClick={()=>setAnswer(i)}>{label}</button>)}
      </div>
      <div role="status" data-right={correct}>
        {answer!==undefined && <><strong>{correct?"Верно. ":"Попробуй ещё. "}</strong>
          {correct?scene.reason[0]:misses[scene.options[answer]]}</>}
      </div>
    </div>;
}

export function Meaning({text}:{text:string}) {
  return <details className={css.help}>
    <summary><Lightbulb size={16} aria-hidden/>Что от меня требуется?<ChevronDown size={15} aria-hidden/></summary>
    <p>{text}</p>
  </details>;
}
