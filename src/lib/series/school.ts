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
// A different question on the second screen. Repeat the givens when the
// reader continues a saved calculation on the next screen.
const worked:Record<string,[string,string,string]> = {
  "input-domain":["Какие x разрешены","Когда корень в знаменателе","При 4 под корнем получается 1. Следующее целое число 5 даёт ноль в знаменателе. Значит, 4 действительно последнее допустимое целое."],
  nested:["В каком порядке считать","Когда f стоит внутри","Исходная пятёрка уже превратилась в 9. Поэтому множитель 6 применяется к девятке, а не к пятёрке."],
  "inverse-map":["Как отменить действия","Возвращаемся от выхода к входу","Проверим ответ прямым ходом. Из 12 вычтем 6, затем умножим на 5. Получим требуемые 30."],
  "sine-wave":["Высота и длина волны","Как считать полные циклы","Коэффициент 6 растягивает волну по высоте. На число повторений влияет пятёрка внутри синуса."],
  projection:["Где прямой угол","Как восстановить проекцию","Проверим длины. 132² + 55² = 17 424 + 3 025 = 20 449 = 143². Наклонная осталась длиннее обоих катетов."],
  "box-diagonal":["Два применения теоремы Пифагора","Как найти недостающее ребро","Проверяем 3² + 6² + 5² = 9 + 36 + 25 = 70. В условии уже был дан квадрат диагонали."],
  "space-point":["Почему берём среднее","Где второй конец отрезка","Сравним координаты. От 5 до 6 один шаг и от 6 до 7 тоже один. Значит, 6 расположена посередине."],
  primitive:["Зачем нужна постоянная","Выбираем одну кривую","Проверим оба условия. При x = 0 останется 6, а производная 5x² + 6 равна 10x. Без шестёрки второе условие о начальном значении нарушилось бы."],
  integral:["Что измеряет интеграл","Если отсчёт начинается не с нуля","Проверка по площади трапеции. Ширина 11 − 5 = 6, высоты 10 и 22. Средняя высота 16, поэтому площадь равна 16 · 6 = 96."],
  "between-curves":["Как найти высоту полоски","Когда зазор растёт","При x = 0 линии встречаются. При x = 6 расстояние по вертикали равно 12. Площадь треугольника равна 6 · 12 / 2 = 36."],
  "exp-derivative":["Откуда берётся множитель","Если показатель убывает","Показатель уменьшается, значит наклон должен быть отрицательным. Сдвиг на 7 вверх на наклон не влияет."],
  cylinder:["Этикетка и вместимость","Как перейти от диаметра к объёму","Один слой толщины 1 имеет объём 25π. Шесть таких слоёв дают 150π, значит нужен коэффициент 150."],
  cone:["Зачем проводить высоту","Как вычислить объём конуса","Три таких объёма составят объём цилиндра. Умножаем 150π на 3 и получаем 450π, как и при умножении площади основания на высоту."],
  "sphere-cut":["Как устроено сечение","От площади круга к положению среза","Проверяем по теореме Пифагора. Квадрат расстояния 36 плюс квадрат радиуса среза 85 дают 121, то есть 11²."]
};
export const schoolMotions = Object.fromEntries(bank.map(u=>[u.id,motion(u)]));
export const schoolSeries = bank.map(u=>{
  const sample=u.transfer(5,6);
  const context=worked[u.id];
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
      steps:[step(context?.[0]??"Главная закономерность",u.rule,u.formula),step("Как себя проверить",verify[u.id]),
        step(context?.[1]??"Переходим к другой задаче",sample.prompt,sample.given),
        step("С чего начать",sample.hint,sample.setup),
        ...(context ? [step("Доводим решение до ответа",sample.prompt,sample.given),
          step("Вычисление и проверка",sample.method+" "+context[2],sample.calculation)]
          : [step("Проверь ход решения",sample.method,sample.calculation)])],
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
