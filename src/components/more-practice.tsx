"use client";

import { useState } from "react";
import { freshVariant, schoolMotions } from "@/lib/series/school";
import { isCorrectAnswer,parseNumericAnswer } from "@/lib/answers";
import { Formula,ExplanationBody } from "./explanations";
import { PracticeScratchpad } from "./practice-scratchpad";

export function MorePractice({lessonId}:{lessonId:string}){
  const [series,setSeries]=useState<number[]>([]);
  const seed=series.at(-1);
  if(!schoolMotions[lessonId])return null;
  const task=seed===undefined?null:freshVariant(lessonId,seed);
  function another(){
    const recent=series.slice(-40).map(n=>freshVariant(lessonId,n)!);
    const start=Math.floor(Math.random()*480);
    for(let i=0;i<480;i++){
      const n=(start+i)%480;
      const p=freshVariant(lessonId,n)!;
      if(!recent.some(r=>p.prompt===r.prompt && p.given===r.given)){
        setSeries([...series.slice(-39),n]);
        break;
      }
    }
  }
  return <details className="card"><summary style={{cursor:"pointer",fontWeight:600}}>Ещё задачи по этой теме</summary>
    <p className="muted" style={{margin:"12px 0"}}>Дополнительная тренировка без оценки. Результаты основных задач сохраняются отдельно.</p>
    {task && <Bonus key={seed} task={task} id={"extra:"+lessonId+":"+seed}/>}
    <button className="button secondary" onClick={another}>{task?"Другой вариант":"Получить задачу"}</button>
  </details>;
}
function Bonus({task,id}:{task:NonNullable<ReturnType<typeof freshVariant>>;id:string}){
  const [value,change]=useState("");
  const [message,show]=useState("");
  return <div className="stack" style={{marginBottom:16}}>
    <p>{task.prompt}</p><Formula value={task.given}/>
    <form className="answer-form" onSubmit={e=>{e.preventDefault();show(parseNumericAnswer(value)===null?"Введи число или дробь.":isCorrectAnswer(value,task.answer)?"Верно!":task.hint)}}>
      <label htmlFor="extra-answer">Ответ на дополнительную задачу</label>
      <input id="extra-answer" value={value} maxLength={128} onChange={e=>{change(e.target.value);show("")}}/>
      <button className="button">Проверить</button>
    </form>
    <div role="status">{message && <p className={"feedback "+(message==="Верно!"?"success":"error")}>{message}</p>}</div>
    <PracticeScratchpad questionId={id}/>
    <details><summary style={{cursor:"pointer"}}>Открыть разбор</summary><ExplanationBody explanation={task.solution}/></details>
  </div>;
}
