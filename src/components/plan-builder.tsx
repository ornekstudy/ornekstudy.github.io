"use client";
import {useMemo,useState,type RefObject} from "react";
import {CalendarCheck, X} from "lucide-react";
import {usePracticeText} from "./practice-labels";
import {addDays,studyDate,todayKey} from "@/lib/dates";
import {isTrackId,trackIds} from "@/lib/exams";
import {schoolIds,type Direction} from "@/lib/practice-run";
import {useProgress} from "@/lib/progress";
import {previewPlan,type PlanDay} from "@/lib/study-plan";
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
  const preview=useMemo(()=>previewPlan(progress,{direction,start:from,weekdays:days,minutes:Number(minutes),budget:Number(budget)},locale,today),
    [progress,direction,from,days,minutes,budget,locale,today]);
  const fmt=(key:string,weekday=false)=>studyDate(key,locale,weekday?{weekday:"short"}:{weekday:"short",day:"numeric",month:"short"});
  const plan=preview.flatMap(day=>day.suggestion?[day.suggestion]:[]);
  const saved=preview.flatMap(day=>day.saved);
  const total=[...plan,...saved].reduce((sum,item)=>sum+item.minutes,0);
  const first=plan[0]??saved[0];
  const nextWeek=preview.length && from<="9999-12-17" ? addDays(from,7) : null;
  function explain({reason,required}:PlanDay){
    const duration=required+" "+t("minute");
    switch(reason){
      case "daily":return l("На день нужно минимум","Күніне кемінде","Daily minimum")+" "+duration;
      case "weekly":return l("На 7 дней нужно минимум","7 күнге кемінде","Weekly minimum")+" "+duration;
      case "goal":return l("Дата вне срока цели","Күн мақсат мерзімінен тыс","Outside your goal dates");
      case "planned":return l("Все оставшиеся уроки уже распределены","Қалған сабақтар жоспарланған","All remaining lessons are scheduled");
      case "complete":return l("В курсе не осталось новых уроков","Курста жаңа сабақ қалмады","No new lessons left in this course");
      case "review":return l("Повторение будет доступно позже","Қайталау кейінірек ашылады","Review becomes available later");
    }
  }
  const close=()=>dialog.current?.close();
  return <dialog className={"modal "+css.dialog} ref={dialog} aria-labelledby="builder-title">
    <div className={css.dialogHead}><h2 id="builder-title">{l("План на 7 дней","7 күндік жоспар","7-day plan")}</h2>
      <button className="icon-button" aria-label={l("Закрыть","Жабу","Close")} onClick={close}><X size={18}/></button></div>
    <form onSubmit={e=>{
      e.preventDefault();
      if(!first)return;
      if(plan.length)addPlan(plan,from);
      onSave(first.date,from);close();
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
          <p>{l("По одному уроку в день с учётом занятых минут. Сначала повторение. Дни без заданий в этом плане не прервут серию.",
            "Бос уақытқа қарай күніне бір сабақ. Алдымен қайталау. Жоспарда тапсырма жоқ күндер серияны үзбейді.",
            "One lesson a day, allowing for existing tasks. Review first. Days without tasks in this plan keep your streak.")}</p>
        </div>
        <div className={css.preview} aria-live="polite" role="region" aria-labelledby="plan-preview">
          <strong id="plan-preview">{l("Предпросмотр","Алдын ала қарау","Preview")}{total>0 && " · "+total+" "+t("minute")}</strong>
          {preview.map(day=>{
            const items=day.suggestion?[...day.saved,day.suggestion]:day.saved;
            return <div key={day.date}>
              <time dateTime={day.date}>{fmt(day.date)}</time>
              {items.map((item,index)=><div className={css.entry} key={day.saved[index]?.id??"draft"}>
                {saved.length>0&&<small className={item===day.suggestion?css.new:undefined}>{
                  item===day.suggestion?l("Добавится","Қосылады","To add"):
                  item.done?l("Выполнено","Орындалды","Done"):l("Уже в плане","Жоспарда бар","Scheduled")
                }</small>}
                <span>{item.category==="Повторение"&&t("review")+" · "}{item.title}</span>
                <b>{item.minutes} {t("minute")}</b>
              </div>)}
              {day.reason&&<span className={css.reason}>{explain(day)}</span>}
            </div>
          })}
          {!preview.length&&<p>{!days.length?l("Выбери хотя бы один день.","Кемінде бір күн таңда.","Choose at least one day."):
            !from||from<today||from>"9999-12-24"?l("Выбери дату с сегодняшнего дня.","Бүгіннен бастап күнді таңда.","Choose today or a future date."):
            l("Укажи от 1 до 240 минут в день и до 1680 за неделю.","Күніне 1–240, аптасына 1–1680 минут енгіз.","Enter 1–240 minutes per day and 1–1680 per week.")}</p>}
          {nextWeek && (saved.length>0||preview.some(day=>day.reason==="weekly")) &&
            (!activeGoal||nextWeek<addDays(activeGoal.start,activeGoal.weeks*7))&&
            <button type="button" className={css.next} onClick={()=>setFrom(nextWeek)}>{l("Следующие 7 дней","Келесі 7 күн","Next 7 days")} →</button>}
        </div>
      </div>
      <footer><button className="button" disabled={!first}><CalendarCheck size={17}/>{!plan.length&&saved.length?
        l("Открыть неделю","Аптаны ашу","Open week"):l("Добавить в план","Жоспарға қосу","Add to plan")}</button></footer>
    </form>
  </dialog>;
}
