"use client";

import Link from "next/link";
import { courseAttempts } from "@/lib/learning";
import { isIndependent, problemMastery } from "@/lib/mastery";
import { LearningFeedback } from "./learning-feedback";
import { SoundSettings } from "./sound-settings";
import { LocaleControl, useExamText } from "./exam-locale";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Monitor,
  Moon,
  Sigma,
  Sun,
  Target,
} from "lucide-react";
import { useProgress } from "@/lib/progress";
import { lessons, problems } from "@/lib/content";
import { addDays, formatDate, todayKey } from "@/lib/dates";

function useStats() {
  const { progress } = useProgress();
  const solved = new Set(problems.filter(p => problemMastery(progress, p.id, todayKey()).independent).map(p => p.id));
  const dates = new Set([
    ...courseAttempts(progress).map((a) => a.date),
    ...Object.values(progress.completedLessons),
  ]);
  const accuracy = courseAttempts(progress).length
    ? Math.round(
        (courseAttempts(progress).filter((a) => a.correct).length /
          courseAttempts(progress).length) *
          100,
      )
    : 0;
  return { solved, accuracy, dates };
}

function Stat({
  icon,
  value,
  label,
  detail,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  detail: string;
}) {
  return (
    <div className="card stat-card">
      <div className="stat-label">
        {label}
        <span>{icon}</span>
      </div>
      <strong className="stat-value">{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

export function AnalyticsPage() {
  const { progress } = useProgress();
  const { solved, dates, accuracy } = useStats();
  const days = Array.from({ length: 7 }, (_, i) => addDays(todayKey(), i - 6));
  const counts = days.map(
    (day) => courseAttempts(progress).filter((a) => a.date === day).length,
  );
  const maximum = Math.max(1, ...counts);
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">ANALYTICS</p>
          <h1>
            Твой прогресс в деталях<span className="accent">.</span>
          </h1>
          <p className="muted">
            Каждый решённый пример и каждый пройденный урок имеют значение.
          </p>
        </div>
      </div>
      <LearningFeedback />
      <p className="muted">Самостоятельность подтверждается первым ответом за день без подсказок и разбора. Старые попытки сохранены в истории, но их самостоятельность неизвестна.</p>
      <section className="stats-grid">
        <Stat
          icon={<Sigma size={19} />}
          value={String(solved.size)}
          label="Самостоятельно сейчас"
          detail="Самостоятельные ответы после последней ошибки"
        />
        <Stat
          icon={<Target size={19} />}
          value={courseAttempts(progress).length ? `${accuracy}%` : "—"}
          label="Точность ответов"
          detail={`${courseAttempts(progress).length} проверенных ответов`}
        />
        <Stat
          icon={<BookOpen size={19} />}
          value={String(Object.keys(progress.completedLessons).length)}
          label="Пройдено уроков"
          detail={`Всего доступно ${lessons.length}`}
        />
        <Stat
          icon={<CalendarDays size={19} />}
          value={String(days.filter((day) => dates.has(day)).length)}
          label="Дней с учёбой за неделю"
          detail="Уроки и практика"
        />
      </section>
      <div className="dashboard-columns">
        <section className="card">
          <div className="section-title">
            <h2>Практика за неделю</h2>
            <span className="muted small-text">Количество попыток</span>
          </div>
          <div className="bar-chart">
            {days.map((day, i) => (
              <div className="bar-column" key={day}>
                <span>{counts[i]}</span>
                <div className="bar-space">
                  <div
                    className="bar"
                    style={{
                      height: `${(counts[i] / maximum) * 100}%`,
                      minHeight: counts[i] ? 4 : 2,
                    }}
                  />
                </div>
                <small>{formatDate(day, { weekday: "short" })}</small>
              </div>
            ))}
          </div>
          <p className="muted small-text">
            Повторные ответы тоже входят в число попыток.
          </p>
        </section>
        <section className="card">
          <div className="section-title">
            <h2>По направлениям</h2>
          </div>
          {(["9 класс", "10 класс", "11 класс", "Олимпиада"] as const).map((track) => {
            const items = problems.filter((p) => p.track === track);
            const count = items.filter((p) => solved.has(p.id)).length;
            return (
              <div className="topic-stat" key={track}>
                <div>
                  <strong>{track}</strong>
                  <span>
                    {count} / {items.length} задач
                  </span>
                </div>
                <div className="progress-track">
                  <div style={{ width: `${(count / items.length) * 100}%` }} />
                </div>
              </div>
            );
          })}
          <Link href="/practice" className="text-link">
            Перейти к практике <ArrowRight size={16} />
          </Link>
        </section>
      </div>
      <section className="card">
        <div className="section-title">
          <h2>Учебный план</h2>
        </div>
        <p className="muted">
          Выполнено {progress.tasks.filter((t) => t.done).length} из{" "}
          {progress.tasks.length} запланированных заданий.
        </p>
        <p className="small-text muted">
          Запланированное время —{" "}
          {progress.tasks.reduce((sum, t) => sum + t.minutes, 0)} мин. Оно
          отражает твой план занятий.
        </p>
      </section>
      <section className="card stack">
        <h2>Последние ответы</h2>
        {courseAttempts(progress).slice(-10).reverse().map(a => <div key={a.id} className="topic-stat">
          <strong>{problems.find(p => p.id === a.problemId)?.title}</strong>
          <p>{a.date} · {a.correct ? "Верно" : "Ошибка"} · {a.answer !== undefined ? `Твой ответ: ${a.answer}` : "Ответ в старом сохранении неизвестен"}</p>
          <small>{isIndependent(a) ? "Самостоятельно" : "С помощью / самостоятельность не подтверждена"} · Подсказок: {a.hintsUsed ?? "неизвестно"} · Разбор: {a.solutionViewed === undefined ? "неизвестно" : a.solutionViewed ? "открыт" : "не открыт"}</small>
        </div>)}
        {!courseAttempts(progress).length && <p className="muted">Здесь появятся твои проверенные ответы.</p>}
      </section>
    </div>
  );
}

export function SettingsPage() {
  const { progress, setTheme, setSolutionMode, exportProgress } = useProgress();
  const { t } = useExamText();
  const themes = [{ value: "light", icon: Sun }, { value: "dark", icon: Moon }, { value: "system", icon: Monitor }] as const;
  return (
    <div className="exam-page settings-page">
      <header className="exam-heading"><h1>{t("settings")}</h1></header>
      <section className="exam-panel">
        <div className="exam-horizontal"><h2>{t("language")}</h2><LocaleControl /></div>
        <p>{t("schoolLanguage")}</p>
      </section>
      <section className="exam-panel">
        <h2>{t("appearance")}</h2>
        <div className="theme-options">
          {themes.map(({ value, icon: Icon }) => (
            <button key={value} aria-pressed={progress.theme === value} onClick={() => setTheme(value)}
              className={progress.theme === value ? "theme-option selected" : "theme-option"}>
              <Icon size={22} aria-hidden="true" />
              <span>{t(value === "system" ? "systemTheme" : value)}</span>
              {progress.theme === value && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </section>
      <SoundSettings />
      <section className="exam-panel">
        <h2>{t("solutions")}</h2>
        <label>{t("solutionTiming")}
          <select value={progress.solutionMode} onChange={e => setSolutionMode(e.target.value as typeof progress.solutionMode)}>
            <option value="after-attempt">{t("onRequest")}</option>
            <option value="always">{t("byPrompt")}</option>
          </select>
        </label>
        <p>{t("solutionHelp")}</p>
      </section>
      <section className="exam-panel">
        <h2>{t("data")}</h2>
        <p>{t("dataHelp")}</p>
        <button className="button secondary" onClick={exportProgress}>{t("export")}</button>
      </section>
    </div>
  );
}
