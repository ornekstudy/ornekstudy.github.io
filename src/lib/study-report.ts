import { addDays, dateKey } from "./dates";
import { examLessonPositionId, examTopics, examTopicHref } from "./exam-lessons";
import { examTrackTopics, isTrackId, localize, sampleResult, samples, trackIds, type Locale } from "./exams";
import { resolveDrill } from "./exam-drill";
import { linearReview, reviewHref } from "./linear-review";
import { isIndependent } from "./mastery";
import { problems } from "./content";
import { schoolCatalog } from "./school-catalog";
import { practiceHistory, schoolIds, type Direction } from "./practice-run";
import { latestRuns, trainingResult } from "./training";
import type { Progress } from "./progress-data";

export type Scope = "all" | "unt" | "school" | Direction;
export function includesCourse(scope:Scope, d:Direction) {
  if (scope === "all") return true;
  if (scope === "unt") return d === "unt-profile" || d === "unt-literacy";
  if (scope === "school") return !isTrackId(d);
  return scope === d;
}

type StudyTopic = {
  direction:Direction;id:string;title:string;href:string;minutes:number;
  complete:boolean;skipped:boolean;started:boolean;repair?:{due:string;href:string}
};
export function courseTopics(p:Progress, direction:Direction, locale:Locale, today:string):StudyTopic[] {
  if (isTrackId(direction)) return examTrackTopics(p.examPreparation,direction).map(({topic,status,skipped})=>{
    const repair = status.complete ? linearReview(p.examPreparation,today,topic)[0] : undefined;
    return {direction,id:topic.id,title:localize(topic.title,locale),href:examTopicHref(topic),
      minutes:topic.minutes,complete:status.complete,skipped,
      started:status.answered>0 || !!p.lessonPositions[examLessonPositionId(topic)],
      repair:repair ? {due:repair.due,href:reviewHref(direction,topic)} : undefined};
  });
  return schoolCatalog[schoolIds.indexOf(direction)].chapters.flatMap(c=>c.lessons.map(item=>({
    direction,id:item.key,title:item.title,href:item.href,minutes:item.minutes??15,
    complete:!!p.completedLessons[item.key],skipped:false,
    started:p.lastLesson===item.key || !!p.lessonPositions[item.key],repair:undefined
  })));
}
const problemLessons=new Map(problems.map(q=>[q.id,q.lessonId]));
export function studyReport(p:Progress,scope:Scope,locale:Locale,today:string) {
  const exam=p.examPreparation;
  const directions=[...trackIds,...schoolIds].filter(d=>includesCourse(scope,d));
  const topics=directions.flatMap(d=>courseTopics(p,d,locale,today)).map(topic=>({
    ...topic, correct:0, total:0, recent:[] as ("solo"|"miss"|"help")[]
  }));
  const byId=new Map(topics.map(t=>[t.direction+":"+t.id,t]));
  const schoolById=new Map(topics.filter(t=>!isTrackId(t.direction)).map(t=>[t.id,t]));
  const days=Array.from({length:7},(_,i)=>({date:addDays(today,i-6),count:0}));
  const sets=practiceHistory(exam).filter(r=>includesCourse(scope,r.direction));
  const runs=latestRuns(exam).filter(r=>includesCourse(scope,r.track));
  let correct=0,total=0;
  type Topic=typeof topics[number];
  function count(topic:Topic|undefined, right:boolean, date?:string,solo=false){
    total++;
    if(right) correct++;
    if(topic){
      topic.total++;
      if(right) topic.correct++;
      if(date)topic.recent.push(!right?"miss":solo?"solo":"help");
      if(topic.recent.length>5) topic.recent.shift();
    }
    const day=date && days.find(d=>d.date===date);
    if(day) day.count++;
  }
  // Lesson answers have no timestamp. Never assign them a day on the activity chart.
  for(const d of trackIds.filter(d=>includesCourse(scope,d))){
    for(const topic of examTopics[d]){
      for(const q of [...topic.practice,...topic.check]){
        if(exam.answers[q.id]!==undefined) count(byId.get(d+":"+topic.id),sampleResult(q,exam.answers[q.id])===true);
      }
    }
    for(const q of samples.filter(q=>q.track===d && exam.answers[q.id]!==undefined)){
      count(byId.get(d+":"+q.skill),sampleResult(q,exam.answers[q.id])===true);
    }
  }
  const events:{date:string;at:number;topic:Topic|undefined;right:boolean;solo:boolean}[]=[];
  for(const r of sets){
    const date=dateKey(new Date(r.started));
    for(const i of r.items) if(i.outcome) events.push({date,at:r.started,topic:byId.get(r.direction+":"+i.topic),right:i.outcome!=="miss",solo:i.outcome==="solo"});
  }
  for(const r of runs){
    const date=dateKey(new Date(r.started));
    for(const id of r.order){
      const a=r.answers[id];
      if(!a) continue;
      const topic=r.kind==="drill"?resolveDrill(r.track,r.topic,id)?.topicId:r.topic;
      events.push({date,at:r.started,topic:byId.get(r.track+":"+topic),right:trainingResult(r,id,a.first)===true,solo:!a.helped});
    }
  }
  for(const a of p.attempts){
    const topic=schoolById.get(problemLessons.get(a.problemId)??"");
    if(topic) events.push({date:a.date,at:Date.parse(a.answeredAt??"")||0,topic,right:a.correct,solo:isIndependent(a)});
  }
  events.sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at).forEach(a=>count(a.topic,a.right,a.date,a.solo));
  const weak=topics.filter(t=>t.repair || t.recent.at(-1)==="miss")
    .sort((a,b)=>Number(!!b.repair)-Number(!!a.repair) || (b.total-b.correct)-(a.total-a.correct));
  const strong=topics.filter(t=>!t.repair && t.recent.length>=3 && t.recent.slice(-3).every(outcome=>outcome==="solo"));
  return {sets,runs,topics,days,total,correct,percent:total?Math.round(correct/total*100):null,
    weak,strong,completed:topics.filter(t=>t.complete).length};
}
export type StudyReport=ReturnType<typeof studyReport>;
