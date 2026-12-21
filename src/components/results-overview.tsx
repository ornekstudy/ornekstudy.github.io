"use client";
import { StudyArt } from "./study-art";
import Link from "next/link";
import {ArrowRight,CalendarDays,CheckCheck,RotateCcw,ChartNoAxesColumn,Target} from "lucide-react";
import {usePracticeText} from "./practice-labels";
import {studyDate} from "@/lib/dates";
import {isTrackId} from "@/lib/exams";
import {schoolIds} from "@/lib/practice-run";
import {type StudyReport,type Scope} from "@/lib/study-report";
import css from "./results.module.css";

type Props={scope:Scope;onChange:(scope:Scope)=>void;report:StudyReport;today:string};
export function ResultsOverview({scope,onChange,report,today}:Props){
  const {l,locale,t,name}=usePracticeText();
  const {total,correct,percent,days,completed,strong,weak,sets,runs,topics}=report;
  const maximum=Math.max(...days.map(d=>d.count),1);
  const weekCount=days.reduce((n,d)=>n+d.count,0);
  const dayName=(date:string)=>studyDate(date,locale,{day:"numeric",month:"long"});
  const school=scope==="school"||schoolIds.some(id=>id===scope);
  const group=school?"school":scope.startsWith("unt")?"unt":scope;
  const course=group==="school"?"grade9":group==="unt"?"unt-profile":"sat-math";
  const chosen=scope==="all"?undefined:scope==="school"||scope==="unt"?course:scope;
  const groupTabs=[
    ["all",l("Обзор","Шолу","Overview")],["unt",t("unt")],["sat-math","SAT Math"],["school",l("Школа","Мектеп","School")]
  ] as const;
  const active=topics.filter(t=>t.started&&!t.complete&&!t.skipped);
  const fresh=!total&&!completed&&!sets.length&&!runs.length&&!active.length&&!topics.some(t=>t.skipped);
  const fmt=l("Верно","Дұрыс","Correct");
  function topicRow(row:StudyReport["topics"][number],review:boolean){
    const due=row.repair && row.repair.due>today;
    const href=review && row.repair&&!due ? row.repair.href : "/questions?course="+row.direction+"&topic="+row.id;
    return <div className={css.topic} key={row.direction+row.id}>
      <div><small>{name(row.direction)}</small><h3>{row.title}</h3>
        <p>{due && row.repair ? t("review")+" · "+dayName(row.repair.due) :
          review ? row.repair ? l("Ошибка в самопроверке","Өзіндік тексеруде қате","Missed on the topic check") :
          l("Ошибка в последней попытке","Соңғы әрекетте қате","Last attempt missed") :
          l("3 верных ответа подряд без помощи","Көмексіз қатарынан 3 дұрыс жауап","3 correct in a row without help")}</p></div>
      <Link href={href} aria-label={t("practice")+" · "+row.title}>{review && row.repair&&!due?t("review"):t("practice")} <ArrowRight size={15}/></Link>
    </div>;
  }
  return <>
    <header className={css.head}><StudyArt place="header" /><h1>{t("progress")}</h1>
      <div className={css.tabs} role="group" aria-label={l("Направление","Бағыт","Course")}>
        {groupTabs.map(([id,label])=><button key={id} aria-pressed={group===id} onClick={()=>onChange(id)}>{label}</button>)}
      </div>
    </header>
    {(school||group==="unt")&&<div className={css.sub} role="group" aria-label={l("Фильтр","Сүзгі","Filter")}>
      <button aria-pressed={scope===group} onClick={()=>onChange(group)}>{l("Все","Барлығы","All")}</button>
      {(school?schoolIds:["unt-profile","unt-literacy"] as const).map(d=><button key={d} aria-pressed={scope===d} onClick={()=>onChange(d)}>{name(d)}</button>)}
    </div>}
    {fresh?<section className={css.first}>
      <div><Target size={29}/><h2>{l("С чего начать?","Неден бастауға болады?","Where to start?")}</h2>
      <p>{l("Реши несколько задач. Здесь появятся твоя точность и темы, которые стоит повторить.",
        "Бірнеше есеп шығар. Мұнда жауаптардың дәлдігі мен қайталау керек тақырыптар көрсетіледі.",
        "Solve a few problems to see your accuracy and topics to revisit.")}</p>
      <Link className="button" href={chosen?"/questions?course="+chosen:"/questions"}>{l("Начать тренировку","Жаттығуды бастау","Start practice")}<ArrowRight size={16}/></Link></div>
      <div className={css.guide}>
        <div><ChartNoAxesColumn/><span>{l("Активность за 7 дней","7 күндік белсенділік","7 days of activity")}</span></div>
        <div><CheckCheck/><span>{l("Что уже получается","Сәтті тақырыптар","What’s going well")}</span></div>
        <div><RotateCcw/><span>{l("Работа над ошибками","Қателерді түзету","Mistake review")}</span></div>
      </div>
    </section>:<>
      <div className={css.metrics} key={scope}>
        <div className={css.score}>
          <svg width="136" height="136" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="51" fill="none" stroke="var(--line)" strokeWidth="9"/>
            <circle cx="60" cy="60" r="51" fill="none" stroke="currentColor" strokeWidth="9" pathLength="100" strokeDasharray={(percent??0)+" 100"} strokeLinecap={percent?"round":"butt"} transform="rotate(-90 60 60)"/>
          </svg>
          <strong>{percent===null?"—":percent+"%"}</strong>
          <div><h2>{l("Точность","Дәлдік","Accuracy")}</h2>
            <span>{total?fmt+" · "+correct+" / "+total:l("Пока нет ответов","Әлі жауап жоқ","No answers yet")}</span>
            <span>{l("Уроки завершены","Аяқталған сабақтар","Lessons completed")} · {completed}</span>
          </div>
        </div>
        <div className={css.chart}>
          <div><h2>{l("Практика за 7 дней","7 күндік жаттығу","7 days of practice")}</h2><span>{l("Ответы","Жауаптар","Answers")} · {weekCount}</span></div>
          <ol>{days.map(d=><li key={d.date} aria-label={dayName(d.date)+" · "+d.count}>
            <span>{d.count||"–"}</span>
            <i style={{height:d.count?Math.max(5,54*d.count/maximum):2}} data-empty={!d.count}/>
            <small>{studyDate(d.date,locale,{weekday:"short"})}</small>
          </li>)}</ol>
        </div>
      </div>
      <details className={css.info}><summary>{l("Как считаются результаты?","Нәтижелер қалай есептеледі?","How is this calculated?")}</summary>
        <p>{l("Точность за всё время — доля верных ответов, включая ответы с подсказкой. В сериях учитываем первый ответ на задачу, в школьной практике — каждую попытку. Пропуски не считаем. На графике серии отнесены ко дню начала, школьные ответы — ко дню решения. Ответы уроков без даты в график не входят.",
          "Дәлдік — барлық дұрыс жауаптардың үлесі, көмекпен берілген жауаптарды да қосамыз. Серияда алғашқы жауапты, мектеп жаттығуында әр әрекетті санаймыз. Бос жауаптар есептелмейді. Графикте серия басталған күні, мектеп жауаптары берілген күні көрсетіледі. Күні белгісіз сабақ жауаптары графикке кірмейді.",
          "All-time accuracy includes answers with hints. We count the first answer per problem in a series and each school practice attempt. Skips are excluded. The chart uses the series start date and school attempt dates. Undated lesson answers are excluded from the chart.")}</p>
      </details>
      {(!!weak.length||!!strong.length)&&<div className={css.insights}>
        {([true,false] as const).map(review=>{
          const rows=review?weak:strong;
          if(!rows.length)return null;
          return <section key={String(review)} data-review={review}>
            <h2>{review?<RotateCcw size={18}/>:<CheckCheck size={19}/>}{review?
              l("Стоит повторить","Қайталау керек","Worth revisiting"):l("Хорошо получается","Жақсы нәтиже","Going well")}</h2>
            {rows.slice(0,3).map(row=>topicRow(row,review))}
            {rows.length>3&&<details><summary>{l("Ещё","Тағы","More")} · {rows.length-3}</summary>{rows.slice(3).map(row=>topicRow(row,review))}</details>}
            {review&&<Link className={css.plan} href={"/planner?plan=1&course="+rows[0].direction}><CalendarDays size={16}/>{l("Запланировать повторение","Қайталауды жоспарлау","Schedule review")}</Link>}
          </section>
        })}
      </div>}
      {!weak.length&&!strong.length&&!!total&&<p className={css.note}>{l("Реши в практике три задачи по теме подряд без помощи, чтобы увидеть её среди сильных тем.","Жаттығуда бір тақырыптан қатарынан үш есепті көмексіз дұрыс шығарсаң, ол мықты тақырыптар тізіміне енеді.","Solve three practice problems in a row without help to see the topic in your strengths.")}</p>}
      {active.length>0&&<div className={css.continue}><span>{t("ongoing")} · {name(active[0].direction)}</span><Link href={active[0].href}>{active[0].title} <ArrowRight size={16}/></Link></div>}
      {topics.some(row=>!isTrackId(row.direction)&&row.complete)&&<details className={css.completed}>
        <summary>{l("Пройденные школьные уроки","Аяқталған мектеп сабақтары","Completed school lessons")}</summary>
        {topics.filter(row=>!isTrackId(row.direction)&&row.complete).map(row=><Link key={row.id} href={row.href}>{name(row.direction)} · {row.title}</Link>)}
      </details>}
    </>}
  </>;
}
