"use client";
import {useMemo,useState,type RefObject} from "react";
import {CalendarCheck, X} from "lucide-react";
import {usePracticeText} from "./practice-labels";
import {addDays,studyDate,todayKey} from "@/lib/dates";
import {isTrackId,trackIds} from "@/lib/exams";
import {schoolIds,type Direction} from "@/lib/practice-run";
import {useProgress} from "@/lib/progress";
import {suggestPlan} from "@/lib/study-plan";
import css from "./schedule.module.css";

export function PlanBuilder({dialog,start,course,onSave}:{
  dialog:RefObject<HTMLDialogElement|null>;start:string;course:Direction;onSave:(date:string,from:string)=>void;
}){
  const {progress,addPlan}=useProgress();
  const {locale,l,name,t}=usePracticeText();
  const [direction,choose]=useState(course);
  const [from,setFrom]=useState(start);
  const [days,setDays]=useState([1,3,5]);
  const [minutes,setMinutes]=useState("30");
  const [limit,setLimit]=useState("");
  const goal=isTrackId(direction)?progress.examPreparation.goals[direction]:undefined;
  const today=todayKey();
  const activeGoal=goal&&addDays(goal.start,goal.weeks*7)>today?goal:undefined;
  const budget=limit || String(activeGoal?.weeklyMinutes??(Number(minutes)*days.length));
  const plan=useMemo(()=>suggestPlan(progress,{direction,start:from,weekdays:days,minutes:Number(minutes),budget:Number(budget)},locale,today),
    [progress,direction,from,days,minutes,budget,locale,today]);
  const fmt=(key:string,weekday=false)=>studyDate(key,locale,weekday?{weekday:"short"}:{weekday:"short",day:"numeric",month:"short"});
  const total=plan.reduce((sum,item)=>sum+item.minutes,0);
  const close=()=>dialog.current?.close();
  return <dialog className={"modal "+css.dialog} ref={dialog} aria-labelledby="builder-title">
    <div className={css.dialogHead}><h2 id="builder-title">{l("План на 7 дней","7 күндік жоспар","7-day plan")}</h2>
      <button className="icon-button" aria-label={l("Закрыть","Жабу","Close")} onClick={close}><X size={18}/></button></div>
    <form onSubmit={e=>{
      e.preventDefault();
      if(!plan.length)return;
      addPlan(plan);onSave(plan[0].date,from);close();
    }}>
      <div className={css.fields}>
        <div className={css.options}>
          <label>{l("Направление","Бағыт","Course")}
            <select value={direction} onChange={e=>{choose(e.target.value as Direction);setLimit("")}}>
              {[...trackIds,...schoolIds].map(d=><option key={d} value={d}>{name(d)}</option>)}
            </select>
          </label>
          <label>{l("Первый день","Бірінші күн","Start date")}
            <input type="date" required min={today} max="9999-12-24" value={from} onChange={e=>setFrom(e.target.value)}/>
          </label>
          <fieldset><legend>{l("Когда удобно заниматься?","Қай күндері оқисың?","Which days work for you?")}</legend>
            <div className={css.pickDays}>{[1,2,3,4,5,6,0].map((key,i)=><button type="button" key={key} aria-pressed={days.includes(key)}
              onClick={()=>setDays(days.includes(key)?days.filter(n=>n!==key):[...days,key])}>{fmt(addDays("2026-01-05",i),true)}</button>)}</div>
          </fieldset>
          <div className={css.inputs}>
            <label>{l("Минут в день","Күніне минут","Minutes per day")}<input required type="number" min={1} max={240} value={minutes} onChange={e=>setMinutes(e.target.value)}/></label>
            <label>{l("За 7 дней, мин","7 күнге, мин","7 days, min")}<input type="number" min={1} max={1680} placeholder={budget} value={limit} onChange={e=>setLimit(e.target.value)}/></label>
          </div>
          {activeGoal&&<p>{l("В твоей цели","Мақсатыңда","Your goal")} · {activeGoal.weeklyMinutes} {t("minute")} / {t("week")} · {l("до","соңғы күн","until")} {fmt(addDays(activeGoal.start,activeGoal.weeks*7))}</p>}
          <p>{l("Сначала повторение, затем начатые и новые уроки. Учтём занятое время. Длительность примерная.",
            "Алдымен қателерді қайталау, кейін басталған және жаңа сабақтар. Күніне бір сабақ. Бос емес уақыт ескерілді.",
            "Review mistakes first, then continue or start lessons. One per day, allowing for existing tasks.")}</p>
        </div>
        <div className={css.preview} aria-live="polite" role="region" aria-labelledby="plan-preview">
          <strong id="plan-preview">{l("Предпросмотр","Алдын ала қарау","Preview")}{plan.length>0 && " · "+total+" "+t("minute")}</strong>
          {plan.map(item=><div key={item.date}><time>{fmt(item.date)}</time><span>{item.category==="Повторение"&&t("review")+" · "}{item.title}</span><b>{item.minutes} {t("minute")}</b></div>)}
          {!plan.length&&<p>{!days.length?l("Выбери хотя бы один день.","Кемінде бір күн таңда.","Choose at least one day."):
            l("Нет подходящих занятий. Проверь даты, свободное время и уже добавленные уроки.","Сәйкес сабақ жоқ. Күндерді, бос уақытты және жоспарды тексер.","No lessons fit. Check dates, available time and existing tasks.")}</p>}
        </div>
      </div>
      <footer><button className="button" disabled={!plan.length}><CalendarCheck size={17}/>{l("Добавить в план","Жоспарға қосу","Add to plan")}</button></footer>
    </form>
  </dialog>;
}
