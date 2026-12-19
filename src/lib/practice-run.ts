import type { ExamPreparation, TrackId, Localized } from "./exams";

export const schoolIds = ["grade9","grade10","grade11","olympiad"] as const;
export type Direction = TrackId | typeof schoolIds[number];
export const schoolNames: Record<typeof schoolIds[number],Localized> = {
  grade9:["9 класс","9-сынып","Grade 9"],grade10:["10 класс","10-сынып","Grade 10"],
  grade11:["11 класс","11-сынып","Grade 11"],olympiad:["Олимпиада","Олимпиада","Olympiad"]
};
export const levels = ["easy","medium","hard","mixed","adaptive"] as const;
export type Level = typeof levels[number];
export type Difficulty = 1|2|3;
export type Item = {
  topic:string; seed:number; level:Difficulty;
  hint?:boolean; solution?:boolean; skipped?:boolean;
  first?:string; last?:string; outcome?:"solo"|"help"|"miss"; solved?:boolean;
};
export type Settings = {direction:Direction; topics:string[]; level:Level; length:number; minutes:number};
export type PracticeRun = Settings & {
  id:string; started:number; updated:number; finished?:number; items:Item[];
};
export function deadline(r:PracticeRun){ return r.minutes ? r.started+r.minutes*60000 : Infinity; }
export function endTime(r:PracticeRun,now:number){
  return r.finished ?? (now>=deadline(r)?deadline(r):undefined);
}
export function practiceHistory(exam:ExamPreparation){
  return Object.values(exam.practiceRuns??{}).sort((a,b)=>b.updated-a.updated);
}
export function storePractice(exam:ExamPreparation,run:PracticeRun):ExamPreparation{
  return {...exam,practiceRuns:{...exam.practiceRuns,[run.id]:run}};
}
export function summarize(items:Item[], total=items.length){
  const solo=items.filter(i=>i.outcome==="solo").length;
  const help=items.filter(i=>i.outcome==="help").length;
  const miss=items.filter(i=>i.outcome==="miss").length;
  const answered=solo+help+miss;
  return {solo,help,miss,answered,total,skipped:total-answered,percent:answered?Math.round(100*solo/total):null};
}
export function result(r:PracticeRun){
  const touched=r.items.filter(i=>i.outcome||i.skipped);
  return summarize(touched,r.length||touched.length);
}
export function attempt(i:Item,value:string,correct:boolean):Item{
  if(i.solved||i.skipped)return i;
  return {...i,first:i.first??value,last:value,solved:correct,
    outcome:i.outcome??(!correct?"miss":i.hint||i.solution?"help":"solo")};
}
export function difficulty(level:Level,history:Item[],random=Math.random):Difficulty{
  if(level==="mixed")return [1,2,3][Math.floor(random()*3)] as Difficulty;
  if(level!=="adaptive")return level==="easy"?1:level==="medium"?2:3;
  const last=history.at(-1);
  if(!last)return 2;
  if(last.outcome!=="solo")return last.level===3?2:1;
  const prev=history.at(-2);
  return prev?.outcome==="solo" && prev.level===last.level ? last.level===1?2:3 : last.level;
}
export function weakTopics(history:PracticeRun[]){
  const latest = new Map<string,Item>();
  for(const r of history)for(const i of [...r.items].reverse()){
    if((i.outcome||i.skipped)&&!latest.has(i.topic))latest.set(i.topic,i);
  }
  return [...latest.values()].filter(i=>i.outcome!=="solo").map(i=>i.topic);
}
const idPattern=/^[a-f0-9-]{36}$/i;
const topicId=(v:unknown)=>typeof v==="string"&&/^[a-z0-9-]{1,96}$/.test(v);
const time=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>0&&v<8.64e15;
function validItem(i:Item,topics:string[]){
  return i && topics.includes(i.topic)&&Number.isInteger(i.seed)&&i.seed>=0&&i.seed<1e9&&[1,2,3].includes(i.level)
    &&[i.hint,i.solution,i.skipped,i.solved].every(x=>x===undefined||typeof x==="boolean")
    &&(i.outcome===undefined ? i.first===undefined&&i.last===undefined&&!i.solved :
      ["solo","help","miss"].includes(i.outcome)&&typeof i.first==="string"&&typeof i.last==="string"
      &&i.first.length<=128&&i.last.length<=128&&(i.outcome==="miss"||i.solved));
}
export function readPractice(value:unknown):Record<string,PracticeRun>{
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Invalid practice history");
  const runs:Record<string,PracticeRun>={};
  for(const [id,r] of Object.entries(value as Record<string,PracticeRun>)){
    if(!r||!idPattern.test(id)||id!==r.id||!["sat-math","unt-profile","unt-literacy",...schoolIds].includes(r.direction)
      ||!levels.includes(r.level)||![0,5,10,15,20,30].includes(r.length)||!Number.isInteger(r.minutes)||r.minutes<0||r.minutes>180
      ||!Array.isArray(r.topics)||!r.topics.length||r.topics.length>150||!r.topics.every(topicId)
      ||!time(r.started)||!time(r.updated)||(r.finished!==undefined&&!time(r.finished))
      ||!Array.isArray(r.items)||!r.items.length||(r.length&&r.items.length>r.length)
      ||!r.items.every(i=>validItem(i,r.topics)))throw Error("Invalid practice round");
    runs[id]=r;
  }
  return runs;
}
