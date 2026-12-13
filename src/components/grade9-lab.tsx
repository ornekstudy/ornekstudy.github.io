"use client";

import { useState } from "react";
import styles from "./course.module.css";

function Slider({ name, min, max, value, change, step = 1 }: {
  name: string; min: number; max: number; value: number; change: (v: number) => void; step?: number;
}) {
  return <label>{name}<input type="range" min={min} max={max} value={value} step={step}
    onChange={e => change(Number(e.target.value))} /></label>;
}

function Systems({ topic }: { topic: string }) {
  const [c, setC] = useState(4);
  const [x, setX] = useState(-1);
  const [side, setSide] = useState(3);
  if (topic === "models") return <>
    <h3>Сохрани периметр 22 м</h3>
    <svg viewBox="0 0 240 170" role="img" aria-label={"Прямоугольник со сторонами " + side + " и " + (11-side)}>
      <rect x={120-7*side} y={85-7*(11-side)} width={14*side} height={14*(11-side)} fill="currentColor" fillOpacity=".15" stroke="currentColor" strokeWidth="2"/>
      <text x="120" y={81-7*(11-side)} textAnchor="middle" fontSize="11" fill="var(--text)">{side} м</text>
      <text x={125+7*side} y="89" fontSize="11" fill="var(--text)">{11-side} м</text>
    </svg>
    <Slider min={1} max={10} name={"Ширина x = " + side + " м"} value={side} change={setSide}/>
    <output>Площадь {side} × {11-side} = {side*(11-side)} м²</output>
    <p>Сумма соседних сторон всегда 11 м. При каких двух значениях ширины площадь равна 24 м²?</p>
  </>;
  const region = topic === "regions" || topic === "overlap";
  const roots = c > 0 ? [-Math.sqrt(c), Math.sqrt(c)] : c === 0 ? [0] : [];
  const height = (y: number) => 144 - y * 14;
  const limit = height(c);
  const width = 36 * Math.sqrt(Math.max(0,c));
  return <>
    <h3>{region ? "Найди общую область" : "Передвинь прямую y = c"}</h3>
    <svg viewBox="0 0 300 186" role="img" aria-label="Парабола y равен x в квадрате и горизонтальная прямая">
      {region && c > 0 && <path d={"M" + (150-width) + " " + limit + " Q150 " + (144+14*c) + " " + (150+width) + " " + limit + "Z"} fill="currentColor" opacity=".19" />}
      <path d="M6 144H294M150 3V182" stroke="var(--muted)" opacity=".6" />
      {[-3,-2,-1,0,1,2,3].map(t => <text key={t} x={150+t*36} y="158" textAnchor="middle" fill="var(--muted)" fontSize="10">{t}</text>)}
      <path d="M42 18Q150 270 258 18" stroke="currentColor" fill="none" strokeWidth="2.7"/>
      <path d={"M10 " + limit + "H290"} stroke="var(--accent)" strokeWidth="2.4"/>
      <text x="12" y={limit-5} fontSize="11" fill="var(--accent)">c={c}</text>
      {roots.map(t => <circle key={t} cx={150+t*36} cy={limit} r="4.5" fill="currentColor" />)}
      {region && <path d={"M" + (150+36*x) + " 4v177"} stroke="var(--text)" strokeDasharray="4 4" />}
    </svg>
    <Slider min={-2} max={9} name={"Высота прямой c = " + c} value={c} change={setC} />
    {region && <Slider min={-3} max={3} name={"Координата x = " + x} value={x} change={setX} />}
    <output>{region ? x*x > c ? "Нет решений при этом x" : x*x === c ? "Одна высота y = " + c : x*x + " ≤ y ≤ " + c
      : "Общих точек у y = x² и y = c: " + roots.length}</output>
    <p>{region ? "Ищем x² ≤ y ≤ c на пунктирной вертикали. Обе границы входят. Сдвинь вертикаль за край области."
      : "Приравняй высоты. Получится x² = " + c + ". " + (c > 0 ? "Два противоположных корня." : c === 0 ? "Только ноль. Прямая касается вершины." : "Квадрат не бывает отрицательным.")}</p>
  </>;
}

function fmt(v: number) {
  return Number(v.toFixed(3)).toLocaleString("ru-RU");
}

function Angle({ topic }: { topic: string }) {
  const [a, setA] = useState(topic === "reduction" ? 120 : 30);
  const [b, setB] = useState(45);
  const r = a*Math.PI/180;
  const x = Math.cos(r), y = Math.sin(r);
  const px = 110 + 82*x, py = 104 - 82*y;
  const compare = topic === "double" ? a*2 : topic === "addition" ? a+b : topic === "products" ? b : null;
  const extra = (compare ?? 0)*Math.PI/180;
  const values: Record<string,string> = {
    radians: "Дуга на единичной окружности при положительном повороте имеет длину, равную углу в радианах.",
    circle: "Горизонтальная координата — косинус. Вертикальная — синус.",
    properties: "Сравни значения после поворота на 180° и 360°. При x = 0 тангенс не определён.",
    identity: "Квадрат длины радиуса равен сумме квадратов координат. cos² a + sin² a = 1.",
    reduction: "Сравни a и 180° − a. Высота сохраняется, горизонтальная координата меняет знак.",
    addition: "Пунктир — поворот ещё на b. Синус суммы ≈ " + fmt(Math.sin(extra)) + ".",
    double: "Пунктир — угол 2a. Сравни высоту с 2sin a cos a ≈ " + fmt(2*x*y) + ".",
    products: "Пунктир — угол b. Сумма высот ≈ " + fmt(y+Math.sin(extra)) + ". Полусумма углов " + fmt((a+b)/2) + "°, полуразность " + fmt((a-b)/2) + "°.",
  };
  return <>
    <h3>Поверни радиус</h3>
    <svg viewBox="0 0 225 210" role="img" aria-label={"Единичная окружность, угол " + a + " градусов"}>
      <circle cx="110" cy="104" r="82" stroke="var(--muted)" strokeWidth="1.3" fill="none"/>
      <path d="M6 104H214M110 4V204" stroke="var(--muted)" opacity=".7"/>
      <text x="211" y="98" fontSize="12" fill="var(--muted)">x</text><text x="118" y="12" fontSize="12" fill="var(--muted)">y</text>
      <path d={"M110 104H" + px + "V" + py + "Z"} fill="currentColor" fillOpacity=".13" stroke="currentColor" strokeDasharray="3 3"/>
      <path d={"M110 104L" + px + " " + py} strokeWidth="2.7" stroke="currentColor"/>
      {compare !== null && <line x1="110" y1="104" x2={110+82*Math.cos(extra)} y2={104-82*Math.sin(extra)} stroke="var(--accent)" strokeWidth="2.6" strokeDasharray="5 3" />}
      <circle cx={px} cy={py} r="5" fill="currentColor" />
    </svg>
    <Slider name={"Угол a = " + a + "° ≈ " + fmt(r) + " рад"} min={-360} max={540} step={15} value={a} change={setA} />
    {(topic === "addition" || topic === "products") && <Slider name={"Угол b = " + b + "°"} min={0} max={180} step={15} value={b} change={setB} />}
    <output>cos a ≈ {fmt(x)} · sin a ≈ {fmt(y)} · tan a {Math.abs(x)<1e-8 ? "не определён" : "≈ " + fmt(y/x)}</output>
    <p>{values[topic]}</p>
  </>;
}

function Chance({ topic }: { topic: string }) {
  const [value,setValue] = useState(3);
  const frequency = topic === "frequency", geometry = topic === "geometry";
  const count = frequency || geometry ? 10 : 6;
  return <>
    <h3>{geometry ? "Выдели часть отрезка" : frequency ? "Измени число попаданий" : "Какие грани подходят?"}</h3>
    {geometry ? <svg viewBox="0 0 300 50" role="img" aria-label={"Выделено от 0 до " + value}>
      <path d="M10 20H290" stroke="var(--line)" strokeWidth="9" />
      <path d={"M10 20h" + value*28} stroke="currentColor" strokeWidth="9"/>
      {Array.from({length:11},(_,i)=><text x={10+i*28} y="42" key={i} textAnchor="middle" fontSize="11" fill="var(--text)">{i}</text>)}
    </svg> : <div className={styles.row} aria-hidden="true">{Array.from({length:count},(_,i) =>
      <span key={i} data-good={i<value}>{frequency ? i<value ? "✓" : "–" : i+1}</span>)}</div>}
    <Slider name={(geometry ? "Правый конец" : frequency ? "Попаданий из десяти" : "На кубике выпало не больше") + " · " + value} min={0} max={count} value={value} change={setValue} />
    <output>{frequency ? "Частота" : "Вероятность"} = {value}/{count} ≈ {fmt(value/count)}</output>
    <p>{frequency ? "Это пример серии из десяти попыток. Частота не гарантирует результат следующей." : geometry ? "Точку выбирают равномерно между 0 и 10. Сравни длину выделенной части со всей длиной." :
      "У честного кубика шесть равновозможных исходов. Подходят " + value + " из 6. На противоположное событие остаётся " + (6-value) + "."}</p>
  </>;
}

export function GradeLab({ unit, topic }: { unit: string; topic: string }) {
  return <div className={styles.lab} data-art={unit}>
    {unit === "systems" ? <Systems topic={topic}/> : unit === "angles" ? <Angle topic={topic}/> : <Chance topic={topic}/>}
  </div>;
}
