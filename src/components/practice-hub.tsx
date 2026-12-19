"use client";
import {useState,useEffect,useRef,type ReactNode} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {
  ArrowRight,ChartNoAxesCombined,ChartSpline,ChevronDown,ChevronRight,Clock3,
  DraftingCompass,History,Infinity as InfinityIcon,ListChecks,Play,RotateCcw,Shuffle,
  Triangle,Orbit,Trophy,Sigma,Timer,SlidersHorizontal
} from "lucide-react";
import {useProgress} from "@/lib/progress";
import {isTrackId,type ExamPreparation} from "@/lib/exams";
import {latestRuns,trainingResult,unfinishedDrill} from "@/lib/training";
import {catalog,startPractice} from "@/lib/practice-bank";
import {
  levels,endTime,practiceHistory,schoolIds,storePractice,weakTopics,result,
  type Direction,type Level,type Settings
} from "@/lib/practice-run";
import {practiceHref,usePracticeText} from "@/components/practice-labels";
import {PracticePlayer} from "@/components/practice-player";
import {Scene} from "./practice-scene";
import "./practice-hub.css";

const icons={
  "unt-profile":DraftingCompass,"unt-literacy":ChartNoAxesCombined,"sat-math":ChartSpline,
  grade9:Triangle,grade10:Orbit,grade11:Sigma,olympiad:Trophy
};
const exams:Direction[]=["unt-profile","unt-literacy","sat-math"];
const validDirection=(s?:string|null)=>isTrackId(s)?s:schoolIds.find(id=>id===s);

function recommendations(exam:ExamPreparation,d:Direction,ids:string[]){
  const history=practiceHistory(exam).filter(r=>r.direction===d);
  const needs=new Set(weakTopics(history));
  const checked=new Set(history.flatMap(r=>r.items.filter(i=>i.outcome||i.skipped).map(i=>i.topic)));
  if(isTrackId(d)){
    for(const r of latestRuns(exam).filter(r=>r.track===d&&r.kind==="drill")){
      for(const [id,a] of Object.entries(r.answers).reverse()){
        const key=r.topic||id.split(":")[1];
        if(checked.has(key))continue;
        if(a.helped||!trainingResult(r,id,a.first))needs.add(key);
        checked.add(key);
      }
    }
  }
  return ids.filter(id=>needs.has(id));
}

function HistoryList({exam}:{exam:ExamPreparation}){
  const {l,t,name,locale}=usePracticeText();
  const [now,setNow]=useState(()=>Date.now());
  const box=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    const timer=setInterval(()=>setNow(Date.now()),15000);
    function outside(e:Event){
      if(box.current&&!box.current.contains(e.target as Node))box.current.open=false;
    }
    document.addEventListener("pointerdown",outside);
    return ()=>{clearInterval(timer);document.removeEventListener("pointerdown",outside)};
  },[]);
  const rows=[...practiceHistory(exam).map(r=>({
    id:r.id,d:r.direction,index:r.items.length,n:r.length,time:r.updated,
    done:!!endTime(r,now),score:result(r).percent
  })),...latestRuns(exam).filter(unfinishedDrill).map(r=>({
    id:r.id,d:r.track,index:r.index+1,n:r.order.length,time:r.started,done:false,score:null
  }))].sort((a,b)=>b.time-a.time);
  if(!rows.length)return null;
  const first=rows.find(r=>!r.done);
  return <div className="pc-saves">
    {first&&<Link href={practiceHref(first.id)} className="pc-resume">
      <Play size={14} fill="currentColor"/><span>{l("Продолжить","Жалғастыру","Resume")} · {name(first.d)} · {first.index}/{first.n||"∞"}</span>
    </Link>}
    <details ref={box} onKeyDown={e=>{if(e.key==="Escape"&&box.current)box.current.open=false;}}>
      <summary><History size={17}/>{l("История","Тарих","History")}</summary>
      <div>{rows.map(r=><Link key={r.id} href={practiceHref(r.id)}>
        <span>{name(r.d)}<small>{new Date(r.time).toLocaleDateString(locale)}</small></span>
        {r.done?r.score===null?"—":r.score+"%":t("ongoing")+" · "+r.index+"/"+(r.n||"∞")}<ChevronRight size={15}/>
      </Link>)}</div>
    </details>
  </div>;
}

function CourseMenu({direction,select}:{direction:Direction;select:(d:Direction)=>void}){
  const {l,t,name}=usePracticeText();
  function button(d:Direction){
    const Icon=icons[d];
    const short=d==="unt-profile"?l("Профильная","Бейіндік","Profile"):d==="unt-literacy"?l("Грамотность","Сауаттылық","Literacy"):name(d);
    const unt=d.startsWith("unt-");
    return <button key={d} data-course={d} data-tint={d} aria-pressed={d===direction} aria-label={name(d)}
      onClick={()=>{select(d);}}>
      <span className="pc-badge"><Icon size={19} strokeWidth={1.9}/></span>
      <span className="pc-short">{unt&&<small>{t("unt")} </small>}{short}</span>
    </button>;
  }
  return <nav className="pc-menu" aria-label={l("Направление","Бағыт","Course")}>
    <div className="pc-menu-list">
      <div><h2>{l("Экзамены","Емтихандар","Exams")}</h2>{exams.map(button)}</div>
      <div><h2>{l("Школа и олимпиада","Мектеп және олимпиада","School & Olympiad")}</h2>{schoolIds.map(button)}</div>
    </div>
  </nav>;
}

function Section({title,children}:{title:string;children:ReactNode}){
  return <fieldset className="pc-field"><legend>{title}</legend>{children}</fieldset>;
}
type Choice={mode:number;chosen:string[]};
function SettingsPanel({initial,topic,start}:{initial:Direction;topic?:string|null;start:(s:Settings)=>void}){
  const {progress:{examPreparation:exam},devicePractice}=useProgress();
  const {name,locale,t,l,levelName}=usePracticeText();
  const [direction,select]=useState<Direction>(initial);
  const [memory,setMemory]=useState<Partial<Record<Direction,Choice>>>(()=>
    topic&&catalog(initial,locale).some(c=>c.topics.some(item=>item.id===topic))?
      {[initial]:{mode:1,chosen:[topic]}}:{});
  const [length,setLength]=useState(5);
  const [level,setLevel]=useState<Level>("adaptive");
  const [minutes,setMinutes]=useState(0);
  const [timing,showTiming]=useState(false);
  const chapters=catalog(direction,locale);
  const topics=chapters.flatMap(c=>c.topics);
  const ids=topics.map(t=>t.id);
  const weak=recommendations(exam,direction,ids);
  const {mode,chosen}=memory[direction]??{mode:0,chosen:[]};
  const active=mode===1?chosen:mode===2?weak:ids;
  const modes=[
    [Shuffle,l("Все темы","Барлық тақырып","All topics")],
    [ListChecks,l("Выбрать темы","Тақырып таңдау","Pick topics")],
    [RotateCcw,l("Ошибки","Қателер","Mistakes")]
  ] as const;
  const reset=(next:Choice)=>setMemory(prev=>({...prev,[direction]:next}));
  function toggle(list:string[]){
    reset({mode,chosen:list.every(id=>chosen.includes(id))?chosen.filter(id=>!list.includes(id)):[...new Set([...chosen,...list])]});
  }
  const min=l("мин","мин","min");
  const noLimit=l("Без лимита","Шектеусіз","No limit");
  const empty=l("Выбери хотя бы одну тему","Кемінде бір тақырып таңда","Choose at least one topic");
  const unt=direction.startsWith("unt-");
  const shortLevel=(v:Level)=>v==="adaptive"?l("Авто","Авто","Auto"):v==="mixed"?l("Микс","Аралас","Mixed"):levelName(v);
  const title=name(direction).split(" · ").at(-1);
  const count=length?String(length)+" "+l("задач","есеп","questions"):l("Без конца","Шексіз","Endless");
  const timer=minutes?minutes+" "+min:noLimit;
  const category=unt?t("unt"):direction==="sat-math"?l("Задачи на английском","Ағылшынша есептер","Questions in English"):direction==="olympiad"?l("Математическая логика","Математикалық логика","Mathematical reasoning"):l("Математика","Математика","Mathematics");
  const scene=<Scene direction={direction} label={[l("Приостановить движение","Қозғалысты тоқтату","Pause animation"),l("Включить движение","Қозғалысты қосу","Play animation")]}/>;
  const action=<button className="pc-start" disabled={!active.length} onClick={()=>start({direction,topics:active,length,level,minutes})}>
    {active.length?l("Начать тренировку","Жаттығуды бастау","Start practice"):l("Выбери темы","Тақырып таңда","Pick topics")}<ArrowRight size={18}/>
  </button>;
  const footer=<div className="pc-footer">
    <div><b>{count} <span>·</span> {shortLevel(level)}</b><small><Clock3 size={14}/>{timer}</small></div>{action}
  </div>;
  return <div className="pc" data-tint={direction}>
    <header className="pc-header"><h1>{t("drillQuestions")}</h1><HistoryList exam={exam}/></header>
    <div className="pc-layout">
      <CourseMenu direction={direction} select={select}/>
      <div className="pc-workspace">
        <div className="pc-side">
        <section className="pc-board">
          <div className="pc-titles" key={direction} aria-live="polite">
            <span>{category}</span><h2>{title}</h2>
          </div>
          {scene}
          <div className="pc-board-info">
            <strong>{count}</strong><span>{shortLevel(level)} · {timer}</span>
          </div>
        </section>
        {footer}
        </div>
        <div className="pc-form">
          <Section title={l("Что тренируем?","Нені жаттықтырамыз?","What to practice")}>
            <div className="pc-modes">{modes.map(([Icon,title],index)=>
              <button key={index} data-mode={index} aria-pressed={mode===index}
                disabled={index===2&&!weak.length} title={index===2&&!weak.length?l("Пока нет ошибок","Әзірше қате жоқ","No mistakes yet"):title}
                onClick={()=>reset({mode:index,chosen})}><Icon size={17}/>{title}{index===2&&weak.length?" · "+weak.length:""}</button>)}
            </div>
            {mode===0&&<p className="pc-caption">{l("Задачи из разных тем в случайном порядке.","Әртүрлі тақырыптардан кездейсоқ есептер.","Random questions from across the course.")}</p>}
            {mode===1&&<div className="pc-topics" key={direction}>
              <div><span aria-live="polite">{chosen.length?l("Выбрано","Таңдалды","Selected")+" · "+chosen.length+"/"+ids.length:empty}</span>
                <button onClick={()=>toggle(ids)}>{chosen.length===ids.length?l("Снять все","Тазарту","Clear all"):l("Выбрать все","Барлығын таңдау","Select all")}</button></div>
              {chapters.map((c,j)=>{
                const keys=c.topics.map(k=>k.id),n=keys.filter(k=>chosen.includes(k)).length;
                return <details key={keys[0]} open={j===0&&!topic||keys.includes(topic??"")||undefined}>
                  <summary><ChevronRight size={15}/>{c.title}<small>{n}/{keys.length}</small></summary>
                  {keys.length>1&&<button onClick={()=>toggle(keys)}>{n===keys.length?l("Снять выбор","Тазарту","Clear chapter"):l("Вся глава","Бүкіл тарау","Whole chapter")}</button>}
                  {c.topics.map(item=><label key={item.id}><input type="checkbox" checked={chosen.includes(item.id)} onChange={()=>toggle([item.id])}/>{item.name}</label>)}
                </details>;
              })}
            </div>}
            {mode===2&&<div className="pc-weak"><p>{l("Новые задачи по темам, где была ошибка, пропуск или подсказка.","Қате, көмек немесе өткізу болған тақырыптарға жаңа есептер.","Fresh practice on mistakes, skips and assisted answers.")}</p>
              {topics.filter(k=>weak.includes(k.id)).map(k=><span key={k.id}>{k.name}</span>)}</div>}
          </Section>
          <Section title={l("Количество задач","Есептер саны","Questions per set")}>
            <div className="pc-length">{[5,10,15,20,30,0].map(n=><button key={n} data-length={n}
              aria-label={n?String(n):l("Бесконечная серия","Шексіз","Endless")} title={n?undefined:l("Без конца","Шексіз","Endless")}
              aria-pressed={n===length} onClick={()=>setLength(n)}>{n||<InfinityIcon size={21}/>}</button>)}</div>
          </Section>
          <Section title={l("Сложность","Күрделілік","Difficulty")}>
            <div className="pc-levels">{levels.map(v=><button key={v} data-level={v} onClick={()=>setLevel(v)}
              aria-pressed={level===v}>{v==="adaptive"&&<SlidersHorizontal size={14}/>}{shortLevel(v)}</button>)}</div>
            <p className="pc-caption" aria-live="polite">{level==="adaptive"?l("Два верных ответа подряд без помощи повысят уровень. Ошибка или подсказка его снизит.","Екі дұрыс дербес жауап деңгейді көтереді. Қате не көмек оны төмендетеді.","Two correct answers without help raise the level. A mistake or a hint lowers it."):
            level==="mixed"?l("Лёгкие и сложные задачи будут чередоваться в случайном порядке.","Күрделілігі әртүрлі есептер аралас беріледі.","A random mix of difficulty levels."):
              l("Выбранный уровень останется до конца серии.","Деңгей соңына дейін сақталады.","The level stays fixed for the whole set.")}</p>
          </Section>
          <div className="pc-time">
            <button aria-expanded={timing} onClick={()=>showTiming(!timing)}><Timer size={18}/>{l("Таймер","Таймер","Timer")}<span>{timer}</span><ChevronDown size={16}/></button>
            {timing&&<><div className="pc-minutes">{[0,5,10,15,20,30,45,60].map(n=><button key={n} data-time={n} aria-pressed={minutes===n} onClick={()=>setMinutes(n)}>{n?n+" "+min:noLimit}</button>)}</div>
              <p className="pc-caption">{l("Время отсчитывается с начала тренировки, даже при закрытой вкладке.","Уақыт қойындыны жапқанда да тоқтамайды.","Time runs from the start, even if you close the tab.")}</p></>}
          </div>
        </div>
      </div>
    </div>
    <p className="pc-rule">{t("drillScoreRule")}</p>
    {devicePractice&&<p className="pc-rule">{l("Новые серии пока сохраняются только в этом браузере. Продолжай их на этом устройстве.","Жаңа жаттығулар әзірше тек осы браузерде сақталады.","New sets are currently saved only in this browser. Continue on this device.")}</p>}
  </div>;
}

export function PracticeHub({course,runId,topic}:{course?:string|null;runId?:string|null;topic?:string|null}){
  const {progress,updateExam}=useProgress();
  const router=useRouter();
  const exam=progress.examPreparation;
  const run=runId?exam.practiceRuns?.[runId]:undefined;
  function start(settings:Settings){
    const r=startPractice(settings,practiceHistory(exam),Date.now());
    updateExam(e=>storePractice(e,r));
    router.push(practiceHref(r.id));
  }
  if(run&&Object.hasOwn(exam.practiceRuns??{},run.id))return <PracticePlayer key={run.id} run={run} start={start}/>;
  const initial=validDirection(course)??practiceHistory(exam)[0]?.direction??exam.active??"unt-profile";
  return <SettingsPanel key={initial+(topic??"")} initial={initial} topic={topic} start={start}/>;
}
