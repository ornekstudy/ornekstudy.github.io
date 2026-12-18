import {verify} from "./checks";
import type {Explanation,Lesson,Problem,Track} from "../content-types";
import {exercises, motion, type Unit, type q} from "./model";
import {nine} from "./nine";
import {ten} from "./ten";
import {eleven} from "./eleven";
import {goals} from "./goals";

const step=(title:string,text:string,formula?:string)=>({title,text,formula});
function explain(u:Unit,p:ReturnType<typeof q>):Explanation {
  return {
    foundations:[step("Что понадобится",u.base)],
    steps:[step("Выбери правило",u.rule,u.formula),step("Подставь данные",p.hint,p.setup),
      step("Заверши расчёт",p.method,p.calculation),step("Проверка ответа",verify[u.id],exact(p.answer))],
    advanced:[step("Связь с теорией",u.deeper)]
  };
}
export function exact(n:number){
  if(Number.isInteger(n))return String(n);
  for(let d=2;d<=100;d++){
    const numerator=Math.round(n*d);
    if(Math.abs(n*d-numerator)<1e-9)return "\\frac{"+numerator+"}{"+d+"}";
  }
  throw new Error("No exact fraction for "+n);
}
const bank = [...nine,...ten,...eleven];
export const schoolMotions = Object.fromEntries(bank.map(u=>[u.id,motion(u)]));
export const schoolSeries = bank.map(u=>{
  const track:Track=nine.includes(u)?"9 класс":ten.includes(u)?"10 класс":"11 класс";
  const tasks:Problem[]=exercises(u).map((p,i)=>({
    id:u.id+"-task-"+(i+1),lessonId:u.id,title:u.title+" · "+(i+1),track,topic:u.domain,
    difficulty:i%2===0?"Базовая":"Средняя",
    prompt:p.prompt,formula:p.given,answer:p.answer,explanation:explain(u,p),
    hints:[step("Первый ориентир",p.hint),step("Вспомни правило",u.rule,u.formula),step("Следующее действие",p.method,p.setup)]
  }));
  const lesson:Lesson={
    id:u.id,title:u.title,topic:u.domain,description:u.idea,track,formula:u.formula,minutes:u.domain==="Геометрия"?16:14,
    goals:[goals[u.id]],theory:{
      foundations:[step("Опорная идея",u.base)],
      steps:[step("Главная закономерность",u.rule,u.formula),step("Как себя проверить",verify[u.id]),
        step("Переходим к другой задаче",u.transfer(5,6).prompt,u.transfer(5,6).given),
        step("С чего начать",u.transfer(5,6).hint,u.transfer(5,6).setup),
        step("Проверь ход решения",u.transfer(5,6).method,u.transfer(5,6).calculation)],
      advanced:[step("Почему так",u.deeper)]
    },
    examples:[u.direct(6,7),u.transfer(8,4)].map((p,i)=>({title:i?"Меняем условие":"Прямое применение",prompt:p.prompt,formula:p.given,explanation:explain(u,p)})),
    commonMistakes:[step("Обрати внимание",u.mistake)],recap:[u.rule,u.transfer(5,6).hint],problemIds:tasks.map(t=>t.id)
  };
  return {lesson,tasks};
});

export function freshVariant(id:string,seed:number) {
  const unit=bank.find(u=>u.id===id);
  if(!unit)return;
  const a=2+Math.floor(seed/16)%15, b=2+seed%16;
  const p=(seed>=240?unit.transfer:unit.direct)(a,b);
  return {...p,solution:explain(unit,p)};
}
