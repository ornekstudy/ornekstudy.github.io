import { addDays,parseDate } from "./dates";
import { isTrackId, type Locale } from "./exams";
import type { Direction } from "./practice-run";
import type { Progress, Task } from "./progress-data";
import { activityHref } from "./preparation-flow";
import { studyReport } from "./study-report";
import { topicForActivity } from "./exam-lessons";
import { linearReview, reviewHref } from "./linear-review";

export type PlanOptions = {
  direction:Direction; start:string; weekdays:number[]; minutes:number; budget:number;
};
export function plannedLink(p:Progress,task:Task,today:string) {
  const a=task.activity;
  if(!a) return;
  const topic=a.kind==="exam-lesson" && topicForActivity(a.id);
  if(topic && task.category==="Повторение" && linearReview(p.examPreparation,today,topic).some(q=>q.ready))
    return reviewHref(topic.track,topic);
  return activityHref(a);
}
export function upcoming(tasks:Task[],today:string){
  return tasks.filter(t=>t.date===today || (!t.done && t.date>today))
    .sort((a,b)=>Number(a.done)-Number(b.done)||a.date.localeCompare(b.date)).slice(0,3);
}
type Draft = Omit<Task,"id">;
export type PlanDay = {
  date:string;
  saved:Task[];
  suggestion?:Draft;
  reason?:"goal"|"planned"|"complete"|"review"|"daily"|"weekly";
  required?:number;
};

// Keep calendar entries visible even when no further lessons can be added.
export function previewPlan(p:Progress,o:PlanOptions,locale:Locale,today:string):PlanDay[] {
  const {start,direction,minutes,weekdays,budget}=o;
  if(!weekdays.length||!Number.isInteger(minutes)||minutes<1||minutes>240||!Number.isInteger(budget)||budget<1||budget>1680||start<today||start>"9999-12-24")return [];
  try{parseDate(start)}catch{return []}
  const days:PlanDay[]=[];
  const goal=isTrackId(direction)?p.examPreparation.goals[direction]:undefined;
  const end=goal && addDays(goal.start,goal.weeks*7);
  const report=studyReport(p,direction,locale,today);
  const blocked=new Set<string>(),finished=new Set<string>();
  for(const task of p.tasks){
    const href=task.activity&&activityHref(task.activity);
    if(!href)continue;
    if(task.done&&task.date<start)finished.add(href);
    else blocked.add(href);
  }
  // A checked-off lesson is no longer new, but can still be due for review.
  const lessonPool=report.topics.filter(t=>!t.complete&&!t.skipped&&!finished.has(t.href))
    .sort((a,b)=>Number(b.started)-Number(a.started));
  const unfinished=[...new Set([...report.weak,...lessonPool])];
  const candidates=unfinished.filter(t=>!blocked.has(t.href)).map(topic=>({
    topic, duration:report.weak.includes(topic)?10:topic.minutes
  }));
  const last=addDays(start,6);
  const week=p.tasks.filter(t=>t.date>=start&&t.date<=last);
  let remaining=budget-week.reduce((sum,t)=>sum+t.minutes,0);
  for(let i=0;i<7;i++){
    const date=addDays(start,i);
    if(!weekdays.includes(parseDate(date).getDay()))continue;
    const saved=week.filter(t=>t.date===date);
    const day:PlanDay={date,saved};
    days.push(day);
    if(saved.some(t=>t.activity))continue;
    if(goal && end && end>today && (date<goal.start || date>=end)){
      day.reason="goal";
      continue;
    }
    const used=saved.reduce((sum,t)=>sum+t.minutes,0);
    const ready=candidates.filter(({topic})=>!topic.repair||topic.repair.due<=date);
    const choice=ready.find(c=>c.duration<=Math.min(remaining,minutes-used));
    if(!choice){
      if(!ready.length)day.reason=candidates.length?"review":unfinished.length?"planned":"complete";
      else {
        const shortest=Math.min(...ready.map(c=>c.duration));
        day.reason=minutes-used<shortest?"daily":"weekly";
        day.required=day.reason==="daily"?used+shortest:budget-remaining+shortest;
      }
      continue;
    }
    const {topic,duration}=choice;
    day.suggestion={date,title:topic.title.slice(0,120),minutes:duration,category:report.weak.includes(topic)?"Повторение":"Теория",done:false,
      activity:{kind:isTrackId(direction)?"exam-lesson":"lesson",id:topic.id}};
    remaining-=duration;
    candidates.splice(candidates.indexOf(choice),1);
  }
  return days;
}
export function suggestPlan(p:Progress,o:PlanOptions,locale:Locale,today:string) {
  return previewPlan(p,o,locale,today).flatMap(day=>day.suggestion?[day.suggestion]:[]);
}
