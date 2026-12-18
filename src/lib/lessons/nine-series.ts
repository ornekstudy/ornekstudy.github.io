import { guides } from "./nine-guides";
import { nine } from "../series/nine";
import { exact } from "../series/school";
import type { ProgressionQuestion } from "./progression-preview";

export function guidedSeries(id:string) {
  const unit = nine.find(item=>item.id===id);
  if(!unit) return;
  const intro = guides[id];
  // Distinct from the worked examples and the four problems in the practice bank.
  const practice = [unit.direct(5, 7),unit.transfer(6, 5)].map((p,i):ProgressionQuestion=>({
    title:"Попробуй сам",id:id+"-warmup-"+i,prompt:p.prompt,formula:p.given,answer:p.answer,
    meaning:intro.meanings[i],feedback:{},retry:p.hint,hints:[p.hint,unit.mistake],
    solution:[{title:"Первый шаг",text:p.hint,formula:p.setup},
      {title:"Вычисление",text:p.method,formula:p.calculation},
      {title:"Ответ",text:"Сверь итоговое число.",formula:exact(p.answer)}]
  }));
  return {intro,practice};
}
