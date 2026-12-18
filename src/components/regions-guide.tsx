"use client";

import { useState, type ReactNode } from "react";
import { Check, ChevronDown, Lightbulb } from "lucide-react";
import { describeRegion, integerHeights, type Sign } from "@/lib/lessons/regions";
import { schoolScenes } from "@/lib/school-scenes";
import css from "./regions-guide.module.css";

function Help({ title, children }: { title: string; children: ReactNode }) {
  return <details className={css.help}>
    <summary><Lightbulb size={16} aria-hidden />{title}<ChevronDown size={15} aria-hidden /></summary>
    <p>{children}</p>
  </details>;
}

function TryIt({ question, options, correct, feedback, help, drawings }: {
  question: string; options: readonly string[]; correct: number; feedback: string[]; help: string; drawings?: Sign[];
}) {
  const [choice, setChoice] = useState<number>();
  return <div className={css.tryIt}>
    <h3>{question}</h3>
    <div className={css.choices} data-graphs={!!drawings} role="group" aria-label={question}>
      {options.map((label, i) => <button type="button" key={label}
        aria-pressed={choice === i} data-right={choice === i ? i === correct : undefined}
        onClick={() => setChoice(i)}>
        {drawings && <SmallGraph sign={drawings[i]} />}{label}
      </button>)}
    </div>
    <div role="status" className={css.verdict} data-right={choice === undefined ? undefined : choice === correct}>
      {choice !== undefined && <p><strong>{choice === correct ? "Верно. " : "Попробуй ещё. "}</strong>{feedback[choice]}</p>}
    </div>
    <Help title="Объясни по-другому">{help}</Help>
  </div>;
}

const X = (x: number) => 160 + 38 * x;
const Y = (y: number) => 169 - 22 * y;
const ticks = [-2, -1, 0, 1, 2];
// The quadratic Bézier follows y = x² exactly between x = ±√7.
const curve = `M${X(-Math.sqrt(7))} 15 Q160 ${Y(-7)} ${X(Math.sqrt(7))} 15`;

function Plane({ children, label }: { children: ReactNode; label: string }) {
  return <svg viewBox="0 0 320 216" className={css.plane} role="img" aria-label={label}>
    <g stroke="var(--line)" strokeWidth=".8">
      {[-3,...ticks,3].map(x => <path key={x} d={`M${X(x)} 15V203`} />)}
      {[-1,1,2,3,4,5,6,7].map(y => <path key={y} d={`M14 ${Y(y)}H304`} />)}
    </g>
    <path d="M14 169H305l-5 -3m5 3l-5 3 M160 203V9l-3 5m3 -5l3 5" stroke="var(--muted)" fill="none" strokeWidth="1.25"/>
    <g fill="var(--muted)" fontSize="12" textAnchor="middle">
      {[-3,-2,-1,1,2,3].map(x => <text key={x} x={X(x)} y="184">{x}</text>)}
      {[1,2,3,4,5,6].map(y => <text key={y} x="148" y={Y(y)+4}>{y}</text>)}
      <text x="148" y="184">0</text><text x="308" y="160">x</text><text x="173" y="15">y</text>
    </g>
    {children}
  </svg>;
}

export function PointTest() {
  const scene = schoolScenes.regions;
  const [index, setIndex] = useState(0);
  const y = 5 - index;
  return <>
    <p>У точки <strong>(2; 5)</strong> первая координата x = 2, а высота y = 5. Считаем 2² = 2 · 2 = 4. Получилось 5 &gt; 4. Теперь выбери другую точку и сравни её высоту с 4.</p>
    <div className={css.lab}>
      <Plane label={`Точка (2; ${y}). При x = 2 нужно подняться выше 4. ${scene.notes[index][0]}`}>
        <path d="M236 169V15 M160 81H236" stroke="var(--accent)" strokeDasharray="4 4" fill="none" />
        <path d="M236 76V15l-4 6m4 -6l4 6" fill="none" stroke="var(--accent)" strokeWidth="3" />
        <circle cx="236" cy="81" r="4.5" strokeWidth="2" stroke="var(--accent)" fill="var(--surface)" />
        <g className={css.marker} style={{transform: `translate(236px,${Y(y)}px)`}}>
          {y !== 4 && <path d="M-76 0H0" stroke="var(--muted)" strokeDasharray="2 3"/>}
          <circle r="6.5" stroke="var(--surface)" strokeWidth="2" fill={y > 4 ? "var(--success)" : "var(--answer-error)"} />
          <text x="12" y="5" fill="var(--text)" fontSize="13" fontWeight="600">(2; {y})</text>
        </g>
      </Plane>
      <div className={css.controls}>
        <h3>Меняй высоту точки</h3>
        <div className={css.choices} role="group" aria-label="Выбери точку">
          {[5,4,3].map((n,i) => <button type="button" key={n} aria-pressed={index === i}
            onClick={() => setIndex(i)}>(2; {n})</button>)}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <strong className={css.equation}>{scene.frames[index]}</strong>
          <p>{scene.notes[index][0]}</p>
        </div>
      </div>
    </div>
    <Help title="Как читать рисунок?">От нуля отсчитай 2 деления вправо. Здесь x равен 2. Теперь двигайся вверх. На высоте 4 у нас равенство. Синяя стрелка показывает все высоты выше 4. Даже 4,1 подходит.</Help>
    <TryIt question={scene.question[0]} options={scene.options} correct={scene.correct}
      feedback={["8 меньше 9. Нужно число больше 9.", "9 равно 3². Нужна высота строго больше 9.",scene.reason[0]]} help={scene.hint[0]} />
  </>;
}

const signs: Sign[] = [">","≥","<","≤"];

function SmallGraph({ sign }: { sign: Sign }) {
  const { above, inclusive } = describeRegion(sign);
  const path = "M18 4Q50 92 82 4";
  return <svg viewBox="0 0 100 60" aria-hidden>
    <path d={path + (above ? "Z" : "H96V56H4V4Z")} fill="var(--accent)" opacity=".23" />
    <path d="M50 3V57M4 48H96" stroke="var(--muted)" strokeWidth=".8" />
    <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeDasharray={inclusive ? undefined : "5 4"} />
  </svg>;
}

export function BoundaryTest() {
  const [sign, setSign] = useState<Sign>(">");
  const {above,inclusive,side,line} = describeRegion(sign);
  return <>
    <p>Посмотри, где <strong>y = x²</strong>. Это точки (−2; 4), (0; 0), (2; 4) и ещё бесконечно много других. Вместе они образуют плавную кривую — <strong>параболу</strong>. Это и есть граница. Закраской покажем все подходящие точки сразу.</p>
    <div className={css.lab}>
      <Plane label={`y ${sign} x². Закрашена область ${side} параболы. Линия ${line}.`}>
        <g className={css.reveal}>
          <path className={css.wash} key={side} fill="var(--accent)" opacity=".16"
            d={curve + (above ? "Z" : " H304V203H14V15Z")} />
        </g>
        <path d={curve} className={css.curve} stroke="var(--accent)" fill="none" strokeWidth="2.6"
          strokeDasharray={inclusive ? undefined : "5 5"} strokeLinecap="round"/>
        {ticks.map(x => <circle key={x} className={css.sample} style={{animationDelay: (x+2)*80+"ms"}} cx={X(x)} cy={Y(x*x)} r="4" stroke="var(--accent)"
          strokeWidth="1.8" fill={inclusive ? "var(--accent)" : "var(--surface)"} />)}
      </Plane>
      <div className={css.controls}>
        <h3>Смени знак и сравни</h3>
        <div className={css.choices} role="group" aria-label="Знак неравенства">
          {signs.map(op => <button key={op} type="button" aria-label={`y ${op} x²`} aria-pressed={op === sign} onClick={() => setSign(op)}>{op}</button>)}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <strong className={css.equation}>y {sign} x²</strong>
          <p>Закрась область <b>{side}</b> кривой. {inclusive ? "Равенство разрешено, поэтому сама кривая входит в ответ. Проведи её сплошной линией." : "Равенство не подходит. Саму кривую исключаем и рисуем пунктиром."}</p>
        </div>
      </div>
    </div>
    <Help title="Зачем нужен пунктир?">У точки (2; 4) высота точно равна 2². Для знака &gt; она не подходит, ведь 4 не больше 4. Для ≥ подходит. Пунктир и сплошная линия позволяют увидеть эту разницу без вычислений.</Help>
    <TryIt question="Какой рисунок подходит для y ≤ x²?" options={["Выше, сплошная","Ниже, сплошная","Ниже, пунктир"]} drawings={["≥","≤","<"]} correct={1}
      feedback={["Знак ≤ разрешает меньшие высоты. Проверь точку (2; 3).", "При x = 2 подойдут и 3, и 4. Закрашиваем всё ниже параболы вместе с ней.", "Сторону выбрал верно. Подходит ли сама точка (2; 4)?"]}
      help="Прочитай ≤ как «меньше или равно». «Меньше» отвечает за сторону, а «или равно» — за то, входит ли линия." />
  </>;
}

export function ChooseHeight() {
  return <TryIt question="Какое наименьшее целое y подходит для y > 5?" options={["5","5,5","6","7"]} correct={2}
    feedback={["Условие 5 > 5 неверно. Сделай шаг вправо по числовой прямой.", "5,5 больше 5, но это дробное число. Требуется целое.", "6 больше 5, а между 5 и 6 других целых чисел нет.", "7 подходит, но есть целое число поменьше."]}
    help="Представь деления линейки с целыми числами. Деление 5 брать нельзя. Какое деление идёт сразу за ним? Без слова «целое» наименьшего ответа не было бы. Например, между 5 и 5,1 есть 5,05." />;
}

export function CountHeights() {
  const [closed, setClosed] = useState(true);
  const values = integerHeights(3, 5, closed);
  return <div className={css.lab}>
    <svg viewBox="0 0 260 220" className={css.plane} role="img" aria-label={`При x = 3 на вертикали ${values.length} подходящих точек с целой высотой.`}>
      <circle cx="113" cy="110" r="95" fill="var(--accent-soft)" stroke="var(--accent)" strokeDasharray={closed ? undefined : "5 4"} strokeWidth="2"/>
      <path d="M8 110H231 M113 6V214" stroke="var(--muted)" />
      <path d="M170 6V214" stroke="var(--muted)" strokeDasharray="3 4"/>
      <path d="M170 34V186" stroke="var(--math-ink)" strokeWidth="2"/>
      {[-4,-3,-2,-1,0,1,2,3,4].map(n => <g key={n}>
        <circle cx="170" cy={110-19*n} r="5" stroke="var(--math-ink)" strokeWidth="2"
          fill={values.includes(n) ? "var(--math-ink)" : "var(--surface)"} />
        <text x="157" y={114-19*n} textAnchor="end" fill="var(--text)" fontSize="12"
          stroke="var(--accent-soft)" strokeWidth="3" paintOrder="stroke">{n}</text>
      </g>)}
      <g fill="var(--muted)" fontSize="12"><text x="234" y="114">x</text><text x="102" y="12">y</text>
        <text x="101" y="124">0</text><text x="180" y="17">x = 3</text></g>
    </svg>
    <div className={css.controls}>
      <h3>Сравни два условия</h3>
      <div className={css.choices} role="group" aria-label="Сравни границы круга">
        <button type="button" aria-pressed={closed} onClick={() => setClosed(true)}>y² ≤ 16</button>
        <button type="button" aria-pressed={!closed} onClick={() => setClosed(false)}>y² &lt; 16</button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p>{closed ? "Оба края входят. Считай от −4 до 4, включая ноль." : "При строгом знаке исключи −4 и 4. Обе точки дают ровно 16."}</p>
        <p className={css.numbers}>{values.join(", ").replaceAll("-", "−")}</p>
        <strong>Всего {values.length} значений</strong>
      </div>
      <Help title="Откуда круг?">Для точки (x; y) число x² + y² — квадрат расстояния до начала координат по теореме Пифагора. Условие ≤ 25 означает, что расстояние не больше 5. Все такие точки образуют круг радиуса 5.</Help>
    </div>
  </div>;
}

export function RegionRecap() {
  return <div className={css.summary}>
    {signs.map(sign => {
      const {line,side,inclusive} = describeRegion(sign);
      return <p key={sign}>
        <strong>y {sign} x²</strong>
        <span>{side} параболы</span>
        <svg viewBox="0 0 28 6" width="28" aria-hidden><path d="M0 3H28" stroke="var(--accent)" strokeWidth="2" strokeDasharray={inclusive ? undefined : "4 3"} /></svg>
        {line}
      </p>;
    })}
    <p><Check aria-hidden size={16} />Если задан x, сначала подставь его. Затем проверь, что нужно найти — одно значение y или количество возможных значений.</p>
  </div>;
}
