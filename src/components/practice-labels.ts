import { isTrackId, localize, type Localized } from "@/lib/exams";
import {schoolNames, type Direction} from "@/lib/practice-run";
import { useExamText } from "./exam-locale";

export function usePracticeText(){
  const {locale,t,trackName}=useExamText();
  const l=(ru:string,kk:string,en:string)=>localize([ru,kk,en],locale);
  const name=(d:Direction)=>isTrackId(d)?trackName(d):localize(schoolNames[d],locale);
  const levelNames={
    easy:["Легко","Жеңіл","Easy"],medium:["Средне","Орташа","Medium"],hard:["Сложно","Қиын","Hard"],
    mixed:["Вперемешку","Аралас","Mixed"],adaptive:["По моим ответам","Жауаптарыма қарай","Adaptive"]
  } satisfies Record<string,Localized>;
  const levelName=(key:keyof typeof levelNames)=>localize(levelNames[key],locale);
  return {l,name,locale,t,levelName};
}
export function clock(ms:number){
  const sec=Math.floor(ms/1000);
  return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");
}
export const practiceHref=(id:string)=>"/questions?run="+id;
export const setupHref=(d:Direction)=>"/questions?course="+d;
