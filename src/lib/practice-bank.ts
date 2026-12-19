import {parseNumericAnswer,isCorrectAnswer} from "./answers";
import {variantFamilies} from "./drill-variants";
import {isTrackId,localize,emptyPreparation,type Locale} from "./exams";
import {examProgram} from "./exam-program";
import {schoolCatalog} from "./school-catalog";
import {schoolProblem} from "./practice-school";
import {difficulty,schoolIds,type Direction,type Item,type PracticeRun,type Settings} from "./practice-run";

export function catalog(id:Direction,locale:Locale){
  if(isTrackId(id))return examProgram(emptyPreparation(),id,{},"2000-01-01").chapters.map(c=>({
    title:localize(c.title,locale),topics:c.items.map(({entry:{topic}})=>({id:topic.id,name:localize(topic.title,locale)}))
  }));
  return schoolCatalog[schoolIds.indexOf(id)].chapters.map(c=>({title:c.title,topics:c.lessons.map(l=>({id:l.key,name:l.title}))}));
}
export type Problem={
  prompt:string; formula?:string; hint:string;
  steps:{text:string;formula?:string}[];
  answer:number|string; options?:string[]; multi?:boolean; expression?:boolean;
  mistake?:{answer:number;note:string};
  figure?:{kind:"line"|"triangle"|"sectors"|"table";a:number;b:number};
};
export function exactNumber(v:number){
  if(Number.isInteger(v))return String(v);
  for(let d=2;d<=5000;d++)if(Math.abs(v-Math.round(v*d)/d)<1e-12)return Math.round(v*d)+"/"+d;
  return String(v);
}
function rich(i:Item):Problem|undefined {
  const {topic,seed,level}=i;
  const a=2+seed%13,b=2+Math.floor(seed/13)%11;
  const solution=(text:string,formula:string)=>[{text,formula}];
  if(topic==="frequency-tables"){
    const total=a+b+3;
    return {prompt:level===1?"Сколько учеников ответило на вопрос о любимом виде спорта?":
      "Какую долю всех голосов получил футбол? Ответ дай дробью.",
      figure:{kind:"table",a,b},answer:level===1?total:a/total,
      hint:"Каждый ученик голосовал один раз. Сложи числа во всех трёх столбцах.",
      steps:solution(level===1?"Сложи голоса.":"Раздели голоса за футбол на сумму всех голосов.",
        level===1?`${a}+${b}+3=${total}`:`\\frac{${a}}{${a}+${b}+3}=\\frac{${a}}{${total}}`)};
  }
  if(topic==="chart-parts")return {prompt:`В опросе участвовали ${36*a} человек. Синий сектор занимает ${10*b}°. Сколько человек он представляет?`,
    hint:"Доля сектора равна его углу, делённому на 360°.",answer:a*b,figure:{kind:"sectors",a:b*10,b:0},
    steps:solution("Умножь число участников на долю сектора.",`${36*a}\\cdot\\frac{${10*b}}{360}=${a*b}`)};
  if(topic==="sat-right")return {prompt:level===3?"In the right triangle shown, what is the tangent of angle B?":"In the right triangle shown, what is the tangent of angle A?",
    hint:"Найди катет напротив нужного угла и раздели его длину на длину прилежащего катета.",
    answer:level===3?b/a:a/b,figure:{kind:"triangle",a,b},
    steps:solution("Гипотенуза в отношении не участвует.",level===3?`\\tan B=\\frac{${b}}{${a}}`:`\\tan A=\\frac{${a}}{${b}}`)};
  if(topic==="linear-functions"){
    const m=(seed%2?-1:1)*(1+seed%3),c=(Math.floor(seed/3)%7)-3;
    return {prompt:level===1?"What is the y-intercept of the line shown?":level===2?"What is the slope of the line shown?":`The graph represents f. What is f(${b})?`,
      hint:"Сравни высоту прямой при x = 0 и x = 1. Разность высот — её наклон.",
      answer:level===1?c:level===2?m:m*b+c,figure:{kind:"line",a:m,b:c},
      steps:solution("В точке x = 0 читаем свободный член. За шаг вправо высота меняется на наклон.",
        `f(0)=${c},\\quad m=${m+c}-(${c})=${m}`).concat(level===3?[{text:"Подставь аргумент в формулу прямой.",formula:`f(${b})=${m}\\cdot${b}+(${c})`}]:[])};
  }
  if(topic==="quadratic-equations"||topic==="quadratic"){
    const c=a+b;
    return {prompt:"Выбери все корни уравнения.",formula:`x^2-${a+c}x+${a*c}=0`,
      hint:"Сумма двух корней равна коэффициенту при x с обратным знаком. Произведение равно свободному члену.",
      options:(seed%2?[a,-c,-a,c]:[-a,c,a,-c]).map(String),multi:true,answer:[a,c].map(String).sort().join("|"),
      steps:solution("Приравняй каждый множитель к нулю.",`(x-${a})(x-${c})=0`)};
  }
  if(topic==="derivative"||topic==="linear-equations"||topic==="unt-cancel"){
    const derivative=topic==="derivative", cancel=topic==="unt-cancel";
    const coef=derivative?2*a:a, constant=derivative?b:a*b;
    return {prompt:derivative?"Запиши производную в виде mx + c.":cancel?"Сократи дробь и запиши результат в виде mx + c.":"Expand the left side of the equation. Enter the left side only in the form mx + c.",
      formula:derivative?`f(x)=${a}x^2+${b}x`:cancel?`\\frac{${a}x^2-${a*b*b}}{x-${b}},\\quad x\\ne ${b}`:`${a}(x+${b})=${a*(b+2)}`,
      expression:true,answer:`${coef}x+${constant}`,
      hint:derivative?"При дифференцировании x² превращается в 2x, а x в 1.":cancel?"Вынеси общий множитель. Разложи разность квадратов и сократи общий множитель при допустимом x.":"Умножь оба слагаемых в скобках на число перед ними.",
      steps:solution(derivative?"Применяем правило степени к каждому слагаемому.":cancel?"Сокращаем общий множитель, сохраняя ограничение на x.":"Раскрой скобки только слева.",
        derivative?`f'(x)=${a}\\cdot 2x+${b}`:`${a}(x+${b})=${a}x+${a*b}`)};
  }
}
export function problem(i:Item,direction:Direction,locale:Locale):Problem{
  const extra=i.seed%5<2?rich(i):undefined;
  if(extra)return extra;
  let p:Problem;
  if(isTrackId(direction)){
    const variants=variantFamilies[i.topic],names=Object.keys(variants);
    const f=i.level===1?0:i.level===3?1+Math.floor(i.seed/241)%(names.length-1):Math.floor(i.seed/241)%names.length;
    const n=i.seed%240;
    const q=variants[names[f]](2+Math.floor(n/16),2+n%16);
    p={prompt:localize(q.prompt,direction==="sat-math"?"en":locale),formula:q.formula,answer:q.answer,
      hint:localize(q.hint??q.steps[0].text,locale),steps:q.steps.map(s=>({text:localize(s.text,locale),formula:s.formula})),
      mistake:q.mistake&&{answer:q.mistake.answer,note:localize(q.mistake.note,locale)}};
  }else{
    const q=schoolProblem(i);
    p={prompt:q.prompt,formula:q.given,hint:q.hint,answer:q.answer,steps:[{text:q.hint,formula:q.setup},{text:q.method,formula:q.calculation}]};
  }
  if(i.level!==3&&i.seed%4===0&&typeof p.answer==="number"&&Number.isSafeInteger(p.answer)){
    const v=p.answer,offset=1+Math.floor(i.seed/4)%3;
    const values=[v-offset,v+1,v+offset+1];
    values.splice(Math.floor(i.seed/12)%4,0,v);
    p.options=values.map(String);
  }
  return p;
}
// Only expanded linear expressions are accepted. No evaluation of user code.
function linear(value:string){
  const s=value.toLowerCase().replaceAll("−","-").replaceAll("х","x").replace(/\s/g,"").replaceAll("*x","x");
  const parts=s.match(/[+-]?(?:\d+x?|x)/g);
  if(!parts||parts.length!==2||parts.join("")!==s||!/[+-]/.test(s.slice(1)))return;
  const x=parts.find(t=>t.endsWith("x")),c=parts.find(t=>!t.endsWith("x"));
  if(!x||!c)return;
  return Number(x.replace(/^([+-]?)x$/,(_,sign)=>sign+"1").replace("x",""))+","+Number(c);
}
export function check(p:Problem,value:string){
  if(value.length>128||!value.trim())return null;
  if(p.expression)return linear(value)===undefined?null:linear(value)===linear(String(p.answer));
  if(p.multi)return value.split("|").sort().join("|")===p.answer;
  if(parseNumericAnswer(value)===null)return null;
  return isCorrectAnswer(value,Number(p.answer),1e-10);
}
export const shownAnswer=(p:Problem)=>typeof p.answer==="number"?exactNumber(p.answer):p.answer.split("|").join(", ");
export function fingerprint(i:Item,direction:Direction){
  const p=problem(i,direction,"ru");
  return JSON.stringify([p.prompt,p.formula,p.figure]);
}
export function nextItem(s:Settings,items:Item[],past:Item[],random=Math.random):Item{
  const counts=new Map(s.topics.map(id=>[id,0]));
  for(const i of items)counts.set(i.topic,(counts.get(i.topic)??0)+1);
  const min=Math.min(...counts.values());
  const pool=s.topics.filter(id=>counts.get(id)===min);
  const topic=pool[Math.floor(random()*pool.length)];
  const level=difficulty(s.level,[...past.filter(i=>i.outcome||i.skipped).slice(-2),...items],random);
  const recent=[...past.slice(-60),...items.slice(-100)].filter(i=>i.topic===topic);
  const seen=recent.map(i=>fingerprint(i,s.direction));
  const seed=Math.floor(random()*999900000);
  let candidate={seed,topic,level},best=-1;
  for(let n=0;n<96;n++){
    const i={seed:seed+n*1009,topic,level};
    const key=fingerprint(i,s.direction);
    const age=seen.lastIndexOf(key);
    if(age===-1)return i;
    if(best<0||age<best){best=age;candidate=i;}
  }
  return candidate;
}
export function startPractice(settings:Settings,history:PracticeRun[],now:number):PracticeRun{
  const past=history.filter(h=>h.direction===settings.direction).slice(0,6).reverse().flatMap(h=>h.items).filter(i=>settings.topics.includes(i.topic));
  return {...settings,id:crypto.randomUUID(),started:now,updated:now,items:[nextItem(settings,[],past)]};
}
