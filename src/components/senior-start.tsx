"use client";

import {useState} from "react";
import {ChevronDown,Lightbulb} from "lucide-react";
import type {SeniorIntro} from "@/lib/lessons/senior";
import {ChoiceCheck} from "./nine-start";
import {experiment,SeniorPicture,sliders} from "./senior-picture";
import css from "./nine-guide.module.css";
import style from "./senior.module.css";

export function SeniorStart({id,sceneId,intro}:{id:string;sceneId:string;intro:SeniorIntro}){
  const [frame,setFrame]=useState(0);
  const [value,setValue]=useState<number>();
  const slider=frame===2?sliders[id]:undefined;
  const [headline,explanation]=value===undefined?intro.slides[frame]:experiment(id,value);
  function choose(i:number){
    setFrame(i);
    setValue(undefined);
  }
  return <div className={css.start}>
    <p className={css.question}>{intro.question}</p>
    <div className={css.panel}>
      <div className={css.tabs} role="group" aria-label="Разбор примера">
        {["Условие","Решение","Итог"].map((name,i)=>
          <button key={name} type="button" aria-pressed={frame===i} onClick={()=>choose(i)}>{name}</button>)}
      </div>
      <div className={css.display}>
        <div>
          <SeniorPicture id={id} frame={frame} value={value}/>
          {slider&&<label className={style.control}>
            <span>{slider.label}</span>
            <input type="range" min={slider.min} max={slider.max} step={slider.step} value={value??slider.initial}
              aria-valuetext={slider.read(value??slider.initial)}
              onChange={event=>setValue(event.currentTarget.valueAsNumber)}/>
            <output>{slider.read(value??slider.initial)}</output>
          </label>}
        </div>
        <div className={css.readout} aria-live="polite" aria-atomic="true">
          <div key={frame} className={css.math}>{headline}</div>
          <p>{explanation}</p>
          {value!==undefined&&<button type="button" className={style.reset} onClick={()=>setValue(undefined)}>Вернуть рисунок из примера</button>}
        </div>
      </div>
      <div className={css.controls}>
        <details className={css.help}>
          <summary><Lightbulb size={16} aria-hidden/>Объясни по-другому<ChevronDown size={15} aria-hidden/></summary>
          <p>{intro.analogy}</p>
        </details>
        <button type="button" className={css.advance} onClick={()=>choose((frame+1)%3)}>
          {["Как решить?","Показать итог","Ещё раз"][frame]}
        </button>
      </div>
    </div>
    <ChoiceCheck id={sceneId} misses={intro.misses}/>
  </div>;
}
