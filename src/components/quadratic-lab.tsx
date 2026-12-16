"use client";

import { useState } from "react";
import { useExamText } from "./exam-locale";
import { localize, type Localized } from "@/lib/exams";
import { Formula } from "./explanations";
import styles from "./quadratic-lab.module.css";

const values = [0,1,2,3,4,5];
const heightAt = (x: number) => x*x - 5*x + 4;
const px = (x:number) => 24 + x*48;
const py = (y:number) => 92 - y*18;

export function RootExplorer() {
  const {locale} = useExamText();
  const tr = (words: Localized) => localize(words,locale);
  const [x,setX] = useState(2);
  const [found,setFound] = useState<number[]>([]);
  const y = heightAt(x);
  function choose(n:number) {
    setX(n);
    if (heightAt(n)===0 && !found.includes(n)) setFound([...found,n]);
  }
  return <div className={styles.lab}>
    <strong>{tr(["При каких x точка лежит на оси x?", "Қандай x мәндерінде нүкте x осінде жатады?", "When is the point on the x-axis?"])}</strong>
    <svg viewBox="0 0 288 142" aria-hidden="true">
      {values.map(n=><path key={n} d={`M${px(n)},10v130`} stroke="var(--line)" />)}
      <path d="M10 92H280M24 6V140" stroke="currentColor" opacity=".6"/>
      <text x="277" y="85">x</text><text x="9" y="14">y</text>
      <path d="M24 20 Q144 245 264 20" stroke="var(--accent)" strokeWidth="2.6" fill="none"/>
      <text x="9" y="87">0</text>
      <path d={`M${px(x)} 92V${py(y)}`} stroke="currentColor" strokeDasharray="3 3"/>
      {found.map(n=><circle key={n} cx={px(n)} cy={92} r="6" fill="var(--surface)" stroke="var(--success)" strokeWidth="3"/>)}
      <circle cx={px(x)} cy={py(y)} r="6" fill={y===0?"var(--success)":"var(--accent)"} stroke="var(--surface)" strokeWidth="2"/>
    </svg>
    <div className={styles.choices} role="group" aria-label={tr(["Выбери x","x мәнін таңда","Choose x"])}>
      {values.map(n=><button type="button" aria-pressed={x===n} key={n} onClick={()=>choose(n)}>{n}</button>)}
    </div>
    <div aria-live="polite">
      <Formula value={x+"^2-5\\cdot "+x+"+4="+y}/>
      {found.length===2 && y===0 ? tr(["Оба корня найдены. При x = 1 и x = 4 высота точки равна нулю.","Екі түбір де табылды. x = 1 және x = 4 болғанда нүктенің биіктігі нөлге тең.","Both roots found. The height is zero at x = 1 and x = 4."]) :
        y===0 ? tr(["Это корень! Найди второе пересечение.","Бұл түбір! Екінші қиылысуды тап.","A root! Find the other crossing."]) :
        tr(["Точка "+(y<0?"ниже":"выше")+" оси. Выбери число под одним из пересечений.",y<0?"Нүкте осьтен төмен. Қиылысу тұсындағы санды таңда.":"Нүкте осьтен жоғары. Қиылысу тұсындағы санды таңда.", "The point is "+(y<0?"below":"above")+" the axis. Choose a number under a crossing."])}
    </div>
  </div>;
}

export function FractionExample() {
  const {locale}=useExamText();
  const tr=(words:Localized)=>localize(words,locale);
  const [choice,choose]=useState("");
  return <div className={styles.lab}>
    <strong>{tr(["А если один корень дробный?", "Бір түбір бөлшек болса ше?", "What if one root is a fraction?"])}</strong>
    <Formula value={"2x^2+9x=-7"}/>
    <p>{tr(["Прибавим 7 к обеим частям. Справа получим ноль, слева свободный член +7. Теперь a = 2, b = 9, c = 7.", "Екі жаққа 7 қосамыз. Оң жақта нөл, сол жақта бос мүше +7 болады. Енді a = 2, b = 9, c = 7.","Add 7 to both sides. The right side becomes zero and the constant on the left is +7. Now a = 2, b = 9, c = 7."])}</p>
    <Formula value={"D=9^2-4\\cdot2\\cdot7=25"}/>
    <p>{tr(["Корень из 25 равен 5. Знак ± даёт два вычисления. В обоих делим весь числитель на 2a, то есть на 4.","25-тің квадрат түбірі 5. ± таңбасы екі есептеу жолын береді. Екі жағдайда да алымның барлығын 2a-ға, яғни 4-ке бөлеміз.","The square root of 25 is 5. The ± sign gives two calculations. Divide the entire numerator by 2a, or 4, each time."])}</p>
    <Formula value={"\\frac{-9+5}{4}=-1,\\quad\\frac{-9-5}{4}=-3.5"}/>
    <strong>{tr(["Какой корень больше?", "Қай түбір үлкен?", "Which root is greater?"])}</strong>
    <div className={styles.choices}>{["−3.5","−1"].map(n=><button key={n} type="button" aria-pressed={choice===n} onClick={()=>choose(n)}>{n}</button>)}</div>
    <div aria-live="polite">{choice && (choice==="−1" ? tr(["Верно. −1 правее −3,5 на числовой прямой.", "Дұрыс. Сан түзуінде −1 саны −3,5-тен оң жақта.","Correct. −1 is to the right of −3.5 on the number line."]) : tr(["Сравни температуры. При −3,5° холоднее, чем при −1°. Какое число ближе к нулю?","Температураны салыстыр. −3,5° кезінде −1°-қа қарағанда суығырақ. Қай сан нөлге жақын?","Compare temperatures. −3.5° is colder than −1°. Which number is closer to zero?"]))}</div>
  </div>;
}

const captions: Localized[] = [
  ["Справа стоит 5x. Что нужно вычесть, чтобы получить ноль?", "Оң жақта 5x тұр. Нөл шығу үшін нені азайтамыз?", "The right side is 5x. What can we subtract to get zero?"],
  ["Вычитаем 5x с обеих сторон. Так равенство сохраняется.", "Теңдік сақталуы үшін екі жақтан да 5x азайтамыз.", "Subtract 5x from both sides to keep the equation balanced."],
  ["Справа 5x − 5x = 0. Слева слагаемое −5x остаётся.", "Оң жақта 5x − 5x = 0. Сол жақта −5x қалады.", "On the right, 5x − 5x = 0. The term −5x stays on the left."],
  ["Ставим −5x перед +4. Порядок изменился, знаки сохранились. Теперь a = 1, b = −5, c = 4.", "−5x мүшесін +4 алдына қоямыз. Таңбалар өзгермейді. Енді a = 1, b = −5, c = 4.", "Move −5x before +4, keeping both signs. Now a = 1, b = −5, c = 4."],
];
const equations = ["x² + 4 = 5x","x² + 4 − 5x = 5x − 5x","x² + 4 − 5x = 0","x² − 5x + 4 = 0"];
const options = ["3","−7","−3"];
const responses: Localized[] = [
  ["После вычитания получится −3x. Какой знак у коэффициента?", "Азайтқанда −3x шығады. Коэффициенттің таңбасы қандай?", "Subtracting leaves −3x. Which sign belongs to the coefficient?"],
  ["−7 стоит без x. Это c. Найди число перед x вместе со знаком.", "−7 — бос мүше c. x алдындағы санды таңбасымен тап.", "−7 has no x, so it is c. Look for the signed number multiplying x."],
  ["Верно. Вычитаем 3x с обеих сторон и получаем x² − 3x − 7 = 0. Значит, b = −3.", "Дұрыс. Екі жақтан 3x азайтсақ, x² − 3x − 7 = 0. Демек b = −3.", "Correct. Subtract 3x from both sides to get x² − 3x − 7 = 0. So b = −3."],
];

export function EquationWalkthrough() {
  const {locale} = useExamText();
  const tr = (words: Localized) => localize(words,locale);
  const [step, setStep] = useState(0);
  const [previous, setPrevious] = useState(0);
  function moveTo(next: number) {
    setPrevious(step);
    setStep(next);
  }
  const [choice, setChoice] = useState<number>();
  const actions: Localized[] = [
    ["Вычесть 5x","5x азайту","Subtract 5x"],
    ["Упростить","Ықшамдау","Simplify"],
    ["Упорядочить","Реттеу","Reorder"],
    ["Сначала","Басынан","Restart"],
  ];
  return <div className={styles.walk}>
    <div className={styles.top}>
      <strong>{tr(["Как получить ноль справа","Оң жақта нөл алу","Getting zero on the right"])}</strong>
      <span>{step+1} / 4</span>
    </div>
    <div className={styles.equation} aria-hidden="true" data-frame={step} data-from={previous}>
      <span>x²</span><span>+ 4</span><span>− 5x</span><span>=</span><span>5x</span><span>− 5x</span><span>0</span>
    </div>
    <div className={styles.caption}>
      {captions.map((caption,i)=><span key={i} aria-hidden="true" style={{visibility: i===step ? "visible" : "hidden"}}>{tr(caption)}</span>)}
      <span className={styles.spoken} aria-live="polite" aria-atomic="true">{equations[step]}. {tr(captions[step])}</span>
    </div>
    <div className={styles.nav}>
      <button type="button" disabled={!step} onClick={()=>moveTo(step-1)}>{tr(["Назад","Артқа","Back"])}</button>
      <button type="button" onClick={()=>moveTo((step+1)%4)}>{tr(actions[step])}</button>
    </div>
    <div className={styles.quiz}>
      <strong>{tr(["Теперь попробуй сам","Енді өзің көр","Your turn"])}</strong>
      <Formula value="x^2-7=3x" />
      {tr(["Вычти 3x с обеих сторон. Чему равен b?", "Екі жақтан да 3x азайт. b неге тең?", "Subtract 3x from both sides. What is b?"])}
      <div className={styles.choices}>
        {options.map((n,i)=><button type="button" key={n} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{n}</button>)}
      </div>
      <div role="status" data-solved={choice===2}>{choice!==undefined && tr(responses[choice])}</div>
    </div>
  </div>;
}
