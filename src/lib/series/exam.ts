import {verify} from "./checks";
import { goals } from "./goals";
import { defineLesson, step, type Family } from "../exam-chapters/chapter";
import type { TrackId } from "../exams";
import { exercises, local, motion, type Unit, type q } from "./model";
import { profile } from "./profile";
import { literacy } from "./literacy";
import { sat } from "./sat";

// The question text stays in its authored language (SAT in English, UNT in Russian).
function questionText(p:ReturnType<typeof q>):ReturnType<typeof local>{
  return p.translation?[p.translation,p.translation,p.prompt]:local(p.prompt);
}
function guided(p:ReturnType<typeof q>) {
  return { prompt:questionText(p), formula:p.given, hint:local(p.hint), answer:p.answer,
    steps:[step(local(p.hint),p.setup), step(local(p.method),p.calculation)] };
}

function build(track:TrackId, u:Unit) {
  const [one,two,three,four] = exercises(u).map(guided);
  const example = u.transfer(4,6);
  const quick = (p:ReturnType<typeof q>) => ({prompt:questionText(p),formula:p.given,answer:p.answer});
  return defineLesson(u.id,{
    track,title:local(u.title),goal:local(goals[u.id]),domain:u.domain,minutes:track==="sat-math"?16:14,
    idea:local(u.idea),foundation:step(local(u.base)),deeper:step(local(u.deeper)),mistake:step(local(u.mistake)),
    theory:[[local("Как это устроено"),step(local(u.rule),u.formula)],[local("Как себя проверить"),step(local(verify[u.id]))]],
    takeaway:local(u.rule),
    example:{prompt:questionText(example),formula:example.given,steps:[
      [local("С чего начать"),step(local(example.hint),example.setup)],
      [local("Доводим до ответа"),step(local(example.method),example.calculation)],
      [local("Проверка"),step(local(verify[u.id]))]]},
    practice:[one,two],check:[three,four],quickCheck:[quick(u.direct(3,4)),quick(u.transfer(6,5))]
  });
}
export const additions = {
  "unt-profile":profile.map(u=>build("unt-profile",u)),
  "unt-literacy":literacy.map(u=>build("unt-literacy",u)),
  "sat-math":sat.map(u=>build("sat-math",u))
};
const units = [...profile,...literacy,...sat];
export const examMotions = Object.fromEntries(units.map(u=>[u.id,motion(u)]));
export const expandedFamilies:Record<string,Record<string,Family>> = Object.fromEntries(units.map(u=>[u.id,{
  direct:(a:number,b:number)=>guided(u.direct(a,b)),
  transfer:(a:number,b:number)=>guided(u.transfer(a,b))
}]));
