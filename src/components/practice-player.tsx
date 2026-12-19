"use client";

import {useState,useMemo,useEffect,type FormEvent} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowRight,Maximize2,Minimize2,Clock3,Lightbulb,RotateCcw} from "lucide-react";
import {useProgress} from "@/lib/progress";
import {playSound} from "@/lib/sounds";
import {isCorrectAnswer} from "@/lib/answers";
import {catalog,problem,check,shownAnswer,nextItem,type Problem} from "@/lib/practice-bank";
import {attempt,deadline,endTime,practiceHistory,result,storePractice,summarize,type Item,type PracticeRun,type Settings} from "@/lib/practice-run";
import {ExplanationSteps,Formula} from "./explanations";
import {PracticeScratchpad} from "./practice-scratchpad";
import {clock,setupHref,usePracticeText} from "./practice-labels";
import css from "./practice.module.css";

function Figure({data}:{data:NonNullable<Problem["figure"]>}){
  const {kind,a,b}=data;
  if(kind==="table")return <table className={css.table}><thead><tr><th>Футбол</th><th>Теннис</th><th>Бег</th></tr></thead><tbody><tr><td>{a}</td><td>{b}</td><td>3</td></tr></tbody></table>;
  if(kind==="sectors")return <svg className={css.figure} viewBox="0 0 280 150" role="img" aria-label={a+"°"}>
    <circle cx="140" cy="75" r="68" fill="var(--line)"/><path d={`M140 75V7 A68 68 0 0 1 ${140+68*Math.sin(a*Math.PI/180)} ${75-68*Math.cos(a*Math.PI/180)} Z`} fill="#5077c9"/></svg>;
  if(kind==="triangle"){
    const w=144*b/Math.max(a,b),h=144*a/Math.max(a,b),x=140-w/2;
    return <svg className={css.figure} viewBox="0 0 280 200" role="img" aria-label={`Right angle C, BC = ${a}, AC = ${b}`}>
      <g transform={`translate(${x},${100+h/2})`}>
        <path d={`M0 0H${w}V-${h}Z`} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2"/>
        <path d={`M${w-9} 0v-9h9`} stroke="currentColor" fill="none"/>
        <text x="-18" y="6">A</text><text x={w+5} y={-h-3}>B</text><text x={w+4} y="14">C</text>
        <text x={w/2} y="20" textAnchor="middle">{b}</text><text x={w+10} y={-h/2+4}>{a}</text>
      </g></svg>;
  }
  return <svg className={css.figure} viewBox="-148 -108 296 216" role="img" aria-label={`Line through (0, ${b}) and (1, ${a+b})`}>
    {Array.from({length:15},(_,j)=><path key={j} stroke="var(--line)" d={`M${(j-7)*14} -98v196 M-98 ${(j-7)*14}h196`}/>)}
    <path d="M-100 0H100 M0 -100V100" stroke="currentColor"/>
    <g fontSize={11}><text x="105" y="4">x</text><text x="-12" y="-96">y</text>
      {[-6,-4,-2,2,4,6].map(n=><g key={n}><text textAnchor="middle" x={n*14} y="13">{n}</text><text x="-5" y={-n*14+4} textAnchor="end">{n}</text></g>)}</g>
    <svg x="-98" y="-98" width="196" height="196" viewBox="-98 -98 196 196" overflow="hidden">
      <path d={`M-98 ${14*(7*a-b)} L98 ${-14*(7*a+b)}`} stroke="var(--accent)" strokeWidth="2.5"/>
      {[0,1].map(x=><circle key={x} cx={x*14} cy={-14*(a*x+b)} r="4" fill="var(--accent)" stroke="var(--surface)"/>)}
    </svg></svg>;
}
function Solution({p}:{p:Problem}){
  const {l}=usePracticeText();
  return <div className={css.solution}><ExplanationSteps steps={p.steps}/><b>{l("Ответ","Жауап","Answer")} · {shownAnswer(p)}</b></div>;
}
type Props={run:PracticeRun;start:(settings:Settings)=>void};
function Report({run,start,end,titles}:Props&{end:number;titles:Map<string,string>}){
  const {name,t,l,locale}=usePracticeText();
  const score=result(run),bad=run.items.filter(i=>i.outcome!=="solo"&&(i.outcome||i.skipped||run.length));
  const revisit=[...new Set(bad.map(i=>i.topic))];
  const rows=[...new Set(run.items.filter(i=>i.outcome||i.skipped||run.length).map(i=>i.topic))];
  const categories=[l("Самостоятельно","Өз бетімше","Independent"),l("С подсказкой","Көмекпен","With help"),l("С ошибкой","Қатемен","Incorrect first try"),t("drillSkipped")];
  return <div className={"exam-page "+css.player}>
    <Link className={css.back} href="/questions"><ArrowLeft size={16}/>{t("drillQuestions")}</Link>
    <section className={css.panel}>
      <div className={css.row}><b>{name(run.direction)}</b><span><Clock3 size={15}/>{clock(end-run.started)}</span></div>
      <h1>{end===deadline(run)?l("Время вышло","Уақыт аяқталды","Time’s up"):t("roundDone")}</h1>
      {score.percent===null?<p>{l("Нет ответов. Результат не рассчитан.","Жауап жоқ. Нәтиже есептелмеді.","No answers. No score calculated.")}</p>:<>
        <div className={css.score}><strong>{score.percent}%</strong><span>{score.solo} / {score.total} · {categories[0]}</span></div>
        <div className={css.bar}>{[score.solo,score.help,score.miss,score.skipped].map((v,j)=><i key={j} style={{flex:v}}/>)}</div>
        <div className={css.legend}>{categories.map((v,j)=><span key={v}><i/>{v} <b>{[score.solo,score.help,score.miss,score.skipped][j]}</b></span>)}</div>
        <p>{t("drillScoreRule")}</p>
        <b>{t(score.percent>=80?"drillPraiseHigh":score.percent>=50?"drillPraiseMid":"drillPraiseLow")}</b>
      </>}
      {revisit.length>0&&<p>{l("Начни повторение с темы","Алдымен қайтала","Review first")} «{titles.get(revisit[0])}».</p>}
      <div className={css.actions}>
        {revisit.length>0&&<button className="button" onClick={()=>start({direction:run.direction,level:"adaptive",minutes:0,length:5,topics:revisit})}><RotateCcw size={16}/>{score.miss?t("drillRetry"):l("Повторить темы","Қайталау","Review topics")} · 5</button>}
        <Link href={setupHref(run.direction)} className={"button"+(bad.length?" secondary":"")}>{t("drillNew")}</Link>
      </div>
    </section>
    {rows.length>0&&<section className={css.panel}><h2>{l("По темам","Тақырыптар","By topic")}</h2><p>{categories[0]} / {l("Всего показано","Барлығы","Shown")}</p>
      {rows.map(id=>{
        const items=run.items.filter(i=>i.topic===id&&(i.outcome||i.skipped||run.length)),s=summarize(items);
        return <div className={css.topic} key={id}><span>{titles.get(id)}</span><b>{s.solo} / {s.total}</b></div>;
      })}
    </section>}
    {bad.length>0&&<section className={css.panel}><h2>{l("Разбор заданий","Есептерді талдау","Review answers")}</h2>
      {bad.map((i,j)=>{
        const p=problem(i,run.direction,locale);
        return <details className={css.chapter} key={j}><summary>{titles.get(i.topic)}<small>{i.outcome==="miss"?categories[2]:i.outcome==="help"?categories[1]:categories[3]}</small></summary>
          <b>{p.prompt}</b>{p.formula&&<Formula value={p.formula}/>}{p.figure&&<Figure data={p.figure}/>}
          {i.first&&<p>{t("answer")} · {i.first.replaceAll("|",", ")}</p>}<Solution p={p}/>
        </details>;
      })}
    </section>}
  </div>;
}

function Task({item,p,run,save,advance}:{item:Item;p:Problem;run:PracticeRun;save:(i:Item)=>void;advance:()=>void}){
  const {l,t}=usePracticeText();
  const {progress}=useProgress();
  const [value,setValue]=useState(item.last??"");
  const [invalid,setInvalid]=useState(false);
  const [hint,setHint]=useState(false),[solution,setSolution]=useState(false);
  const picked=value.split("|").filter(Boolean);
  function submit(e:FormEvent){
    e.preventDefault();
    const correct=check(p,value);
    setInvalid(correct===null);
    if(correct===null)return;
    save(attempt(item,value.trim(),correct));
    playSound(correct?"correct":"incorrect",!progress.soundMuted,progress.soundVolume);
  }
  const mistake=p.mistake&&item.last&&isCorrectAnswer(item.last,p.mistake.answer)?p.mistake.note:p.hint;
  return <>
    <h1>{p.prompt}</h1>
    {p.formula&&<div className="exam-formula"><Formula value={p.formula}/></div>}
    {p.figure&&<Figure data={p.figure}/>}
    {!item.solved&&<form onSubmit={submit} className={css.form}>
      {p.options?<div className={css.options}>{p.options.map(option=><button key={option} type="button" aria-pressed={picked.includes(option)}
        onClick={()=>{setInvalid(false);setValue(!p.multi?option:(picked.includes(option)?picked.filter(v=>v!==option):[...picked,option]).join("|"));}}>
        <i data-multi={!!p.multi}/>{option}</button>)}</div>:
        <label>{t("answer")}<input autoComplete="off" spellCheck={false} type="text" maxLength={128} value={value} onChange={e=>{setValue(e.target.value);setInvalid(false);}}
          placeholder={p.expression?"mx + c":l("Число или дробь, например 2/3","Сан не бөлшек, мысалы 2/3","Number or fraction, e.g. 2/3")}/></label>}
      {invalid&&<p role="alert">{p.options?l("Выбери ответ","Жауап таңда","Choose an answer"):p.expression?l("Пример записи","Мысал","Example")+" · 3x+2":l("Введи число или дробь с ненулевым знаменателем.","Сан немесе бөлімі нөл емес бөлшек енгіз.","Enter a number or a fraction with a nonzero denominator.")}</p>}
      <div className={css.actions}><button className="button" type="submit">{t("check")}</button>
        <button type="button" aria-expanded={hint} onClick={()=>{setHint(!hint);if(!item.hint)save({...item,hint:true});}}><Lightbulb size={16}/>{t("hint")}</button></div>
    </form>}
    {hint&&!item.solved&&<div className={css.note}>{p.hint}</div>}
    {item.outcome&&<div className="exam-feedback" data-correct={!!item.solved}>
      <p role="status"><strong>{t(item.solved?"correct":"incorrect")} · {item.last?.replaceAll("|",", ")}</strong></p>
      {item.solved&&item.outcome!=="solo"&&<p>{item.outcome==="help"?l("Решено с подсказкой.","Көмекпен шығарылды.","Solved with help."):l("Ошибка исправлена. В итоге учитывается первая попытка.","Қате түзетілді. Бірінші жауап есептеледі.","Corrected. The first try counts.")}</p>}
      {!item.solved&&<p>{hint&&mistake===p.hint?null:mistake} {t("drillTryAgain")}</p>}
      <button type="button" onClick={()=>{setSolution(!solution);if(!item.solution)save({...item,solution:true});}} aria-expanded={solution}>{solution?l("Скрыть разбор","Жасыру","Hide solution"):t("drillShowSolution")} <ChevronIcon open={solution}/></button>
      {solution&&<Solution p={p}/>}
    </div>}
    <div className={css.actions}>
      <button className={item.outcome?"button":css.skip} onClick={advance}>{!item.outcome?t("drillSkip"):run.length===run.items.length?l("Посмотреть итог","Нәтиже","View results"):l("Дальше","Келесі","Next")}<ArrowRight size={16}/></button>
    </div>
    <PracticeScratchpad runId={run.id} questionId={"set-"+run.items.length+"-"+item.topic}/>
  </>;
}
function ChevronIcon({open}:{open:boolean}){return <span aria-hidden="true">{open?"−":"+"}</span>}

export function PracticePlayer({run,start}:Props){
  const {progress,updateExam}=useProgress();
  const {name,t,l,levelName,locale}=usePracticeText();
  const [now,tick]=useState(()=>Date.now());
  const [confirm,setConfirm]=useState(false);
  const [focus,setFocus]=useState(()=>{
    const mobile=window.matchMedia("(max-width: 760px)").matches;
    try{return (localStorage.getItem("ornek-practice-focus-"+mobile)??String(mobile))==="true";}catch{return mobile;}
  });
  const end=endTime(run,now);
  useEffect(()=>{
    if(end)return;
    const timer=window.setInterval(()=>tick(Date.now()),500);
    return ()=>clearInterval(timer);
  },[end]);
  useEffect(()=>{window.scrollTo(0,0);},[run.items.length,end]);
  const titles=useMemo(()=>new Map(catalog(run.direction,locale).flatMap(c=>c.topics.map(t=>[t.id,t.name] as const))),[run.direction,locale]);
  if(!run.topics.every(k=>titles.has(k)))return <Link href="/questions">{t("drillQuestions")}</Link>;
  if(end)return <Report run={run} start={start} end={end} titles={titles}/>;
  const index=run.items.length-1, item=run.items[index];
  function commit(items:Item[],finish=false){
    const time=Date.now();
    if(endTime(run,time)){tick(time);return;}
    updateExam(exam=>{
      const latest=exam.practiceRuns?.[run.id];
      if(!latest||latest.updated!==run.updated||latest.finished)return exam;
      return storePractice(exam,{...run,items,updated:time,finished:finish?time:undefined});
    });
  }
  const replace=(i:Item)=>[...run.items.slice(0,index),i];
  function advance(){
    const items=item.outcome?run.items:replace({...item,skipped:true});
    if(items.length===run.length)commit(items,true);
    else {
      const past=practiceHistory(progress.examPreparation).filter(h=>h.direction===run.direction&&h.id!==run.id).slice(0,4).reverse().flatMap(h=>h.items).filter(i=>run.topics.includes(i.topic));
      commit([...items,nextItem(run,items,past)]);
    }
  }
  const remaining=deadline(run)-now;
  return <div className={"exam-page "+css.player} data-focus={focus}>
    <div className={css.toolbar}>
      <Link href="/questions" className={css.back}><ArrowLeft size={17}/>{t("drillQuestions")}</Link>
      <span data-alert={remaining<60000}><Clock3 size={16}/>{clock(run.minutes?Math.max(0,remaining+999):now-run.started)}</span>
      <button aria-label={t("focus")} title={t("focus")} aria-pressed={focus} onClick={()=>{
        setFocus(!focus);
        try{localStorage.setItem("ornek-practice-focus-"+window.matchMedia("(max-width: 760px)").matches,String(!focus));}catch{}
      }}>{focus?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
      <button onClick={()=>setConfirm(!confirm)}>{l("Завершить","Аяқтау","Finish")}</button>
    </div>
    {confirm&&<div className={css.panel}><b>{l("Завершить серию?","Аяқтаймыз ба?","Finish this set?")}</b>
      <p>{run.length?l("Задания без ответа останутся пропущенными.","Жауапсыз есептер өткізіледі.","Unanswered questions will be counted as skipped."):l("В итог войдут только отвеченные и пропущенные задания.","Тек орындалған және өткізілген есептер кіреді.","Only attempted and skipped questions count.")}</p>
      <div className={css.actions}><button className="button" onClick={()=>setConfirm(false)}>{l("Продолжить","Жалғастыру","Continue")}</button>
      <button onClick={()=>commit(run.items,true)}>{l("Показать итог","Нәтиже","Show results")}</button></div></div>}
    <section className={css.panel}>
      <div className={css.row}><small>{name(run.direction)} · {levelName((["easy","medium","hard"] as const)[item.level-1])}</small><b>{index+1} / {run.length||"∞"}</b></div>
      {!!run.length&&<progress value={index+Number(!!item.outcome)} max={run.length}/>}
      <div className={css.kicker}>{titles.get(item.topic)}</div>
      <Task key={index} item={item} p={problem(item,run.direction,locale)} run={run} save={i=>commit(replace(i))} advance={advance}/>
    </section>
  </div>;
}
