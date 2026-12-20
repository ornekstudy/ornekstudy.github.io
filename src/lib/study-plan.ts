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
export function suggestPlan(p:Progress,o:PlanOptions,locale:Locale,today:string) {
  const {start,direction,minutes,weekdays,budget}=o;
  const draft:Omit<Task,"id">[]=[];
  if(!Number.isInteger(minutes)||minutes<1||minutes>240||!Number.isInteger(budget)||budget<1||budget>1680||start<today||start>"9999-12-24")return draft;
  try{parseDate(start)}catch{return draft}
  const goal=isTrackId(direction)?p.examPreparation.goals[direction]:undefined;
  const end=goal && addDays(goal.start,goal.weeks*7);
  const report=studyReport(p,direction,locale,today);
  const blocked=new Set(p.tasks.flatMap(t=>{
    if(!t.activity || (t.date<start && t.done)) return [];
    return [activityHref(t.activity)];
  }));
  const lessonPool=report.topics.filter(t=>!t.complete&&!t.skipped)
    .sort((a,b)=>Number(b.started)-Number(a.started));
  const candidates=[...new Set([...report.weak,...lessonPool])].filter(t=>!blocked.has(t.href));
  const week=p.tasks.filter(t=>t.date>=start&&t.date<=addDays(start,6));
  let remaining=budget-week.reduce((sum,t)=>sum+t.minutes,0);
  for(let i=0;i<7 && remaining>0;i++){
    const date=addDays(start,i);
    if(goal && end && end>today && (date<goal.start || date>=end))continue;
    if(!weekdays.includes(parseDate(date).getDay()))continue;
    const occupied=week.filter(t=>t.date===date);
    if(occupied.some(t=>t.activity))continue;
    const free=minutes-occupied.reduce((sum,t)=>sum+t.minutes,0);
    const topic=candidates.find(t=>!t.repair||t.repair.due<=date);
    if(!topic)continue;
    const review=report.weak.includes(topic);
    const duration=review?10:topic.minutes;
    if(duration>Math.min(remaining,free))continue;
    draft.push({date,title:topic.title.slice(0,120),minutes:duration,category:review?"Повторение":"Теория",done:false,
      activity:{kind:isTrackId(direction)?"exam-lesson":"lesson",id:topic.id}});
    remaining-=duration;
    candidates.splice(candidates.indexOf(topic),1);
  }
  return draft;
}
