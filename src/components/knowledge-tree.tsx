"use client";
import Link from "next/link";
import { ArrowDown, ArrowRight, Check, GitBranch, Circle } from "lucide-react";
import { lessons } from "@/lib/content";
import { gradeNine } from "@/lib/lessons/grade9-map";
import { useProgress } from "@/lib/progress";
import { topicProgress } from "@/lib/learning";
const branchIds = (topic:string)=>lessons.filter(l=>l.topic===topic && l.problemIds.length===4).map(l=>l.id);
const branches = [
  {
    title: "Алгебра",
    base: "Действия с числами и буквами",
    text: "Дроби, отрицательные числа, раскрытие скобок",
    ids: ["quadratic", "logarithms", "sequences", ...branchIds("Алгебра")],
    chapters: ["systems", "progressions"],
  },
  {
    title: "Функции и геометрия",
    base: "Координаты и зависимости",
    text: "Оси, график функции, прямоугольный треугольник",
    ids: ["trigonometry", "derivative", ...branchIds("Геометрия")],
    chapters: ["angles"],
  },
  {
    title: "Счёт и рассуждения",
    base: "Доли и целые числа",
    text: "Подсчёт вариантов, деление, логические выводы",
    ids: ["probability", "remainders", "pigeonhole"],
    chapters: ["combinatorics", "chance"],
  },
];
const prerequisites: Record<string, string> = {
  quadratic: "Линейные уравнения · скобки · квадратный корень",
  logarithms:
    "Степени · отрицательные показатели · область допустимых значений",
  sequences: "Разность чисел · подстановка в формулу",
  trigonometry: "Теорема Пифагора · координаты · знаки",
  derivative: "График функции · степень · наклон прямой",
  probability: "Обыкновенные дроби · подсчёт исходов",
  remainders: "Деление с остатком · степени",
  pigeonhole: "Подсчёт объектов · распределение по группам",
};
export function KnowledgeTree() {
  const { progress, setExplanationLevel, setLessonPosition } = useProgress();
  const mastered = lessons.filter(
    (l) => topicProgress(progress, l.id).mastered,
  ).length;
  return (
    <div className="stack knowledge-map">
      <header className="page-header">
        <div>
          <p className="eyebrow">КАРТА ТВОЕГО ОБУЧЕНИЯ</p>
          <h1>Увидеть связи. Выбрать путь.</h1>
          <p className="muted">
            Каждая тема растёт из знакомых идей. Начать можно с любой.
          </p>
        </div>
        <span className="pill">
          <GitBranch size={16} />
          {mastered} из {lessons.length} закреплено
        </span>
      </header>
      <div className="tree-legend">
        <span>
          <Circle size={12} />
          Ещё впереди
        </span>
        <span>
          <Circle size={12} className="accent" />В процессе
        </span>
        <span>
          <Check size={14} />
          Закреплено
        </span>
      </div>
      <section className="map-root">
        <GitBranch size={25} />
        <div>
          <h2>Школьная база · 7–9 классы</h2>
          <p>
            Нужные понятия можно вспомнить внутри каждого урока в режиме «С
            основ».
          </p>
        </div>
      </section>
      <div className="knowledge-lanes">
        {branches.map((branch) => (
          <section key={branch.title} className="knowledge-lane">
            <div className="foundation-node">
              <p className="eyebrow">{branch.title}</p>
              <h2>{branch.base}</h2>
              <p>{branch.text}</p>
              {gradeNine.filter(unit => branch.chapters.includes(unit.id)).map(unit =>
                <div key={unit.id}><Link href={unit.href} className="text-link" prefetch={false}>
                  {unit.title} <ArrowRight size={15} aria-hidden="true" />
                </Link></div>)}
            </div>
            <div className="lane-label">
              <ArrowDown size={16} /> эти знания пригодятся
            </div>
            <div className="lane-topics">
              {branch.ids.map((id) => {
                const lesson = lessons.find((l) => l.id === id)!;
                const stat = topicProgress(progress, id);
                const started =
                  stat.state !== "unseen" || !!progress.lessonPositions[id];
                return (
                  <article
                    key={id}
                    className={`card knowledge-node ${stat.mastered ? "mastered" : started ? "started" : ""}`}
                  >
                    <div className="section-title">
                      <span className="pill">{lesson.track}</span>
                      <span className="node-state">
                        {stat.mastered ? (
                          <>
                            <Check size={14} />
                            {stat.label}
                          </>
                        ) : started ? (
                          stat.label
                        ) : (
                          "Впереди"
                        )}
                      </span>
                    </div>
                    <h3>{lesson.title}</h3>
                    <p className="prerequisite">
                      <span>Опираемся на</span>
                      {prerequisites[id] ?? lesson.theory.foundations[0].text}
                    </p>
                    <small>
                      Теория {stat.read ? "✓" : "○"} · Самостоятельно {stat.count}/
                      {lesson.problemIds.length}
                      {" · Повторено "}{stat.retained}/{lesson.problemIds.length}
                    </small>
                    <div className="node-actions">
                      <Link
                        href={`/workspace?topic=${id}`}
                        className="text-link"
                      >
                        Мои материалы
                      </Link>
                      <Link href={`/learn/${id}`} className="text-link">
                        {started ? "Продолжить" : "Урок"}
                        <ArrowRight size={14} />
                      </Link>
                      <Link
                        href={`/practice?lesson=${id}`}
                        className="text-link"
                      >
                        Задачи <ArrowRight size={14} />
                      </Link>
                    </div>
                    <Link
                      href={`/learn/${id}`}
                      className="foundation-link"
                      onClick={() => {
                        setExplanationLevel("foundations");
                        setLessonPosition(id, "foundations");
                      }}
                    >
                      Вспомнить основу
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <p className="muted small-text">
        Линии соединяют базовые знания с темами, в которых они используются.
        Подтверждение требует самостоятельных ответов на разных задачах и повторения в другой день. Ошибка или 30 дней без самостоятельного ответа возвращают задачу к повторению.
      </p>
    </div>
  );
}
