"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { countingKey, countingPath, type CountingId } from "@/lib/lessons/counting-map";
import type { ProgressionQuestion } from "@/lib/lessons/progression-preview";
import { useProgress } from "@/lib/progress";
import { Formula } from "./explanations";
import { SelfCheck } from "./progression-reader";
import styles from "./counting.module.css";
import reader from "./progression.module.css";

function useReading(id: CountingId | "review") {
  const { ready, setLastLesson } = useProgress();
  useEffect(() => {
    if (ready) setLastLesson(countingKey(id));
  }, [id, ready, setLastLesson]);
}

const people = ["А", "Б", "В", "Г"];
const juices = ["С₁", "С₂"];
const teas = ["Ч₁", "Ч₂", "Ч₃"];
const newPlayers = ["Н₁", "Н₂", "Н₃"];
const orders = ["АБВ", "АВБ", "БАВ", "БВА", "ВАБ", "ВБА"];

function options(topic: Exclude<CountingId, "binomial">, second: boolean) {
  switch (topic) {
    case "rules": return {
      title: "Собери заказ", labels: ["Один напиток", "Сок и чай"],
      items: second ? juices.flatMap(s => teas.map(t => s + " + " + t)) : [...juices, ...teas],
      total: second ? "2 × 3 = 6" : "2 + 3 = 5",
      note: second ? "Каждый из двух соков можно взять с любым из трёх чаёв." : "С — сок, Ч — чай. Номер обозначает вкус. Для заказа достаточно одного напитка.",
    };
    case "permutations": return {
      title: "Поставь книги на полку", labels: ["Любой порядок", "А в начале"],
      items: orders.filter(order => !second || order.startsWith("А")),
      total: second ? "1 × 2 × 1 = 2" : "3 × 2 × 1 = 6",
      note: second ? "Первая книга уже стоит. Поменять местами можно только Б и В." : "Цветом выделены варианты, в которых книга А стоит первой.",
    };
    case "constraints": {
      const mixed = newPlayers.flatMap(n => people.map(p => n + " + " + p));
      return {
        title: "Собери пару с новичком", labels: ["Ровно один", "Хотя бы один"],
        items: second ? [...mixed, "Н₁ + Н₂", "Н₁ + Н₃", "Н₂ + Н₃"] : mixed,
        total: second ? "12 + 3 = 15" : "3 × 4 = 12",
        note: second ? "Теперь можно брать и двух новичков. Появились ещё три пары." : "Н₁, Н₂, Н₃ — новички. Буквами А, Б, В и Г обозначены опытные игроки.",
      };
    }
    default: return {
      title: "Что изменится, если поменять А и Б местами?", labels: ["С ролями", "Без ролей"],
      items: people.flatMap((a,i) => people.filter((_,j) => second ? j > i : j !== i).map(b => a+b)),
      total: second ? "12 ÷ 2 = 6" : "4 × 3 = 12",
      note: second ? "АБ и БА — одна команда. Оставляем одну запись из каждых двух." : "Первый — капитан, второй — помощник. У АБ и БА разные капитаны.",
    };
  }
}

const rows = [[1], [1,1], [1,2,1], [1,3,3,1], [1,4,6,4,1], [1,5,10,10,5,1]];

function Pascal() {
  const [k, setK] = useState(2);
  const power = 5 - k;
  const factor = rows[5][k];
  const term = (power === 0 || factor !== 1 ? String(factor) : "") +
    (power === 0 ? "" : power === 1 ? "x" : "x^" + power);
  return <>
    <h3>Треугольник Паскаля</h3>
    <p>Выбери число в нижней строке. Это коэффициенты разложения (x + 1)⁵ от старшей степени до свободного члена.</p>
    <div className={styles.triangle}>
      {rows.map((row, n) => <div key={n}>
        {row.map((number, i) => n === 5 ?
          <button key={i} type="button" aria-label={"Коэффициент при степени " + (5-i)}
            aria-pressed={k === i} onClick={() => setK(i)}>{number}</button> :
          <span key={i} data-parent={n === 4 && (i === k || i === k-1)}>{number}</span>)}
      </div>)}
    </div>
    <div aria-live="polite">
      <Formula value={"C_5^{" + k + "}x^{" + power + "}=" + term} />
      <p>{k === 0 || k === 5 ? "По краям всегда единицы. Все пять раз берём одно и то же слагаемое."
        : "Сложи двух соседей сверху. Получится " + rows[4][k-1] + " + " + rows[4][k] + " = " + factor + "."}
        {" Из пяти скобок берём единицу " + k + " раз, а x — " + power + "."}</p>
    </div>
  </>;
}

export function CountingDemo({ topic }: { topic: CountingId }) {
  useReading(topic);
  const [second, setSecond] = useState(topic === "combinations");
  if (topic === "binomial") return <div className={styles.lab}><Pascal /></div>;
  const { title, labels, items, total, note } = options(topic, second);
  return <div className={styles.lab}>
    <h3>{title}</h3>
    <div className={styles.toggle} role="group" aria-label={title}>
      {labels.map((label, i) => <button type="button" key={label} aria-pressed={second === !!i}
        onClick={() => setSecond(!!i)}>{label}</button>)}
    </div>
    <div className={styles.tokens}>
      {items.map((item, i) => <span key={item} data-highlight={
        topic === "permutations" ? i < 2 : topic === "constraints" ? i >= 12 :
        topic === "rules" ? item.startsWith(second ? "С₁" : "С") : item === "АБ" || item === "БА"
      }>{item}</span>)}
    </div>
    <div aria-live="polite"><strong>{total}</strong><p>{note}</p></div>
  </div>;
}

export function CountingReview({ questions }: { questions: ProgressionQuestion[] }) {
  useReading("review");
  const { completeLesson, progress } = useProgress();
  const id = countingKey("review");
  return <article className={"exam-page exam-reader " + reader.preview} lang="ru">
    <header className="exam-heading">
      <Link className="text-link" href={countingPath}>← К главе</Link>
      <h1>Самопроверка по комбинаторике</h1>
      <p>Сначала представь один допустимый результат. Важен ли порядок? Можно ли брать элемент повторно?</p>
    </header>
    <section className={"card reading-block " + reader.step}>
      <h2>Шесть задач на разные методы</h2>
      <SelfCheck questions={questions} onPass={() => completeLesson(id)} />
    </section>
    {progress.completedLessons[id] && <div className="exam-feedback" data-correct="true">
      <p>Самопроверка пройдена. Теперь попробуй применить подсчёт исходов в задачах на вероятность.</p>
      <Link className="button secondary" href="/learn/probability">Перейти к вероятности</Link>
    </div>}
  </article>;
}
