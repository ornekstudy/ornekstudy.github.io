import type { Scene } from "../lesson-motion";
import type { Localized } from "../exams";
export const f = String.raw;
const ru = new Intl.PluralRules("ru");
export function quantity(n:number, one:string, few:string, many:string) {
  const form = ru.select(n);
  return n + " " + (form === "one" ? one : form === "few" ? few : many);
}
export const local = (s:string):Localized => [s,s,s];
export function q(prompt:string, given:string, hint:string, setup:string, method:string, calculation:string, answer:number, translation?:string) {
  return {prompt, given, hint, setup, method, calculation, answer, translation};
}
type Recipe = (a:number,b:number)=>ReturnType<typeof q>;
type Quiz = [question:string,right:string,other:string,alternative:string,reason:string];
export function unit(id:string, title:string, domain:string, idea:string, base:string, rule:string, formula:string, deeper:string, mistake:string,
  quiz:Quiz, direct:Recipe, transfer:Recipe) {
  return {id,title,domain,idea,base,rule,formula,deeper,mistake,quiz,direct,transfer};
}
export type Unit = ReturnType<typeof unit>;
export const exercises = (u:Unit) => [u.direct(4,5),u.transfer(3,7),u.direct(7,3),u.transfer(5,4)];
export function motion(u:Unit): Scene {
  const p = u.direct(2,3);
  const [question,yes,no,other,reason] = u.quiz;
  const correct = Array.from(u.id).reduce((n,c)=>n+c.charCodeAt(0),0)%3;
  const choices:[string,string,string] = [yes,no,other];
  [choices[0],choices[correct]] = [choices[correct],yes];
  return {picture:"math",frames:[p.given,p.setup,p.calculation],notes:[local(p.prompt),local(p.hint),local(p.method)],
    options:choices,question:local(question),correct,hint:local(u.base),reason:local(reason),figure:u.id};
}
