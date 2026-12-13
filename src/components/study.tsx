"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { SavePracticeButton } from "./workspace/integration";
import { useExamText } from "./exam-locale";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Lightbulb,
} from "lucide-react";
import { lessons, problems, type Problem, type Track } from "@/lib/content";
import { isCorrectAnswer, parseNumericAnswer } from "@/lib/answers";
import { useProgress } from "@/lib/progress";
import { ExplanationBody, ExplanationSelector, Formula } from "./explanations";

import { FocusToggle } from "./learning-feedback";
import { PracticeScratchpad } from "./practice-scratchpad";
import { revisionQueue } from "@/lib/learning";
import { answerGuidance } from "@/lib/problem-guidance";
import { canAnswerIndependently, isIndependent, orderedAttempts, problemMastery } from "@/lib/mastery";
import { todayKey } from "@/lib/dates";
import { playSound } from "@/lib/sounds";
import { progressionChapterPath, progressionModule, progressionProgressId } from "@/lib/lessons/progression-chapter";
import { countingPath, countingTopics, countingKey } from "@/lib/lessons/counting-map";
import { ChapterArt } from "./chapter-art";
import chapter from "./counting.module.css";

type TrackFilter = "Все" | "9 класс" | Track;
const tracks: TrackFilter[] = ["Все", "9 класс", "10 класс", "11 класс", "Олимпиада"];

function TrackTabs({
  value,
  onChange,
  includeGrade9 = false,
}: {
  value: TrackFilter;
  onChange: (track: TrackFilter) => void;
  includeGrade9?: boolean;
}) {
  return (
    <div className="track-tabs" role="group" aria-label="Направление обучения">
      {tracks.filter(track => includeGrade9 || track !== "9 класс").map((track) => (
        <button
          key={track}
          className={track === value ? "active" : ""}
          type="button"
          aria-pressed={track === value}
          onClick={() => onChange(track)}
        >
          {track}
        </button>
      ))}
    </div>
  );
}

export function LearnPage() {
  const params = useSearchParams();
  const router = useRouter();
  const track = tracks.find((item) => item === params.get("track")) ?? "Все";
  const { progress } = useProgress();
  const { locale, t } = useExamText();
  const visibleLessons = lessons.filter(
    (lesson) => track === "Все" || lesson.track === track,
  );
  const chapters = [
    { href: countingPath, title: "Элементы комбинаторики", description: "От подсчёта вариантов до бинома Ньютона. Меняй условия и сравнивай результаты.",
      keys: countingTopics.map(t => countingKey(t.id)) },
    { href: progressionChapterPath, title: "Последовательности и прогрессии", description: "Арифметическая и геометрическая прогрессии. В конце — практика профильного ЕНТ.",
      keys: progressionModule.map(t => progressionProgressId(t.id)) },
  ];
  const chapterKeys = chapters.flatMap(c => c.keys);
  const completed = lessons.filter((lesson) =>
    Object.hasOwn(progress.completedLessons, lesson.id),
  ).length + chapterKeys.filter(key => progress.completedLessons[key]).length;
  return (
    <div className="stack">
      <header className="page-header">
        <div lang={locale}>
          <h1>{t("learnMath")}</h1>
          <p className="muted">{t("mathIntro")}</p>
          {locale !== "ru" && <p className="muted">{t("schoolLanguage")}</p>}
        </div>
        <span className="pill">
          <BookOpen size={16} />
          {completed} из {lessons.length + chapterKeys.length} изучено
        </span>
      </header>
      <ExplanationSelector />
      <TrackTabs
        value={track}
        includeGrade9
        onChange={(nextTrack) =>
          router.replace(
            nextTrack === "Все"
              ? "/learn"
              : `/learn?track=${encodeURIComponent(nextTrack)}`,
            { scroll: false },
          )
        }
      />
      {(track === "Все" || track === "9 класс") && (
        <div className={chapter.tiles} lang="ru">
          {chapters.map(({ href, title, description, keys }) => (
            <Link key={href} href={href} className={chapter.tile} data-sequence={href === progressionChapterPath}>
              <div className={chapter.top}>
                <span className="eyebrow">Алгебра · 9 класс</span>
                <ChapterArt sequence={href === progressionChapterPath} />
              </div>
              <h2>{title}</h2>
              <p>{description}</p>
              <div className={chapter.bottom}>
                <span>Пройдено {keys.filter(key => progress.completedLessons[key]).length} из {keys.length}</span>
                <span>К главе <ArrowRight size={16} aria-hidden="true" /></span>
              </div>
            </Link>
          ))}
        </div>
      )}
      <div className="lesson-grid">
        {visibleLessons.map((lesson) => {
          const done = Object.hasOwn(progress.completedLessons, lesson.id);
          return (
            <Link
              href={`/learn/${lesson.id}`}
              key={lesson.id}
              className="card lesson-card"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="pill">{lesson.track}</span>
                {done && (
                  <span className="text-sm flex items-center gap-1">
                    <CheckCircle2 size={16} />
                    Изучено
                  </span>
                )}
              </div>
              <Formula value={lesson.formula} />
              <p className="eyebrow">{lesson.topic}</p>
              <h2>{lesson.title}</h2>
              <p className="muted">{lesson.description}</p>
              <div className="flex items-center justify-between gap-3 mt-auto pt-4">
                <span className="muted text-sm flex items-center gap-1">
                  <Clock3 size={14} />
                  {lesson.minutes} мин
                </span>
                <span className="text-sm flex items-center gap-2">
                  {done
                    ? "Повторить"
                    : progress.lessonPositions[lesson.id]
                      ? "Продолжить"
                      : "Начать урок"}
                  <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export { LessonDetail } from "./lesson-reader";

function ProblemWorkspace({
  problem,
  onNext,
  assessment,
  review,
}: {
  problem: Problem;
  onNext?: () => void;
  assessment: boolean;
  review: boolean;
}) {
  const { recordAttempt, recordSupport, ready, progress } = useProgress();
  const today = todayKey();
  const previous = assessment ? orderedAttempts(progress.attempts.filter(attempt =>
    attempt.problemId === problem.id && attempt.date === today &&
    (attempt.context === "independent" || attempt.context === "review"),
  )).at(-1) : undefined;
  const [answer, setAnswer] = useState(previous?.answer ?? "");
  const [feedback, setFeedback] = useState<
    "correct" | "incorrect" | "invalid" | null
  >(previous ? previous.correct ? "correct" : "incorrect" : null);
  const support = progress.practiceSupport[problem.id];
  const todaySupport = support?.date === todayKey() ? support : undefined;
  const [hintCount, setHintCount] = useState(todaySupport?.hintsUsed ?? 0);
  const [showSolution, setShowSolution] = useState(!assessment && progress.solutionMode === "always");
  const solutionSeen = useRef(showSolution || !!todaySupport?.solutionViewed);
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const [wasIndependent, setWasIndependent] = useState(!!previous && isIndependent(previous));
  useEffect(() => {
    if (showSolution) {
      solutionSeen.current = true;
      recordSupport(problem.id, hintCount, true);
    }
  }, [showSolution, hintCount, problem.id, recordSupport]);
  const [submitted, setSubmitted] = useState<string | null>(previous?.answer ?? null);
  const lastSubmitted = useRef<string | null>(previous?.answer ?? null);
  const showHelp = !assessment || submitted !== null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = answer.trim();
    if (!ready || trimmed === lastSubmitted.current || (assessment && lastSubmitted.current !== null)) return;
    if (parseNumericAnswer(trimmed) === null) {
      setFeedback("invalid");
      return;
    }
    const correct = isCorrectAnswer(trimmed, problem.answer);
    lastSubmitted.current = trimmed;
    setSubmitted(trimmed);
    setFeedback(correct ? "correct" : "incorrect");
    const independent = canAnswerIndependently(progress, problem.id, todayKey(), hintCount, solutionSeen.current);
    setWasIndependent(independent);
    recordAttempt(problem.id, correct, {
      answer: trimmed, hintsUsed: Math.max(hintCount, todaySupport?.hintsUsed ?? 0),
      solutionViewed: solutionSeen.current || !!todaySupport?.solutionViewed,
      independent, durationMs: startedAt.current === null ? undefined : Math.max(0, Date.now() - startedAt.current),
      context: review ? "review" : assessment ? "independent" : "practice",
    });
    playSound(
      correct ? "correct" : "incorrect",
      !progress.soundMuted,
      progress.soundVolume,
    );
  }

  function editAnswer(value: string) {
    setAnswer(value);
    if (value.trim() === submitted) {
      setFeedback(
        isCorrectAnswer(value, problem.answer) ? "correct" : "incorrect",
      );
      return;
    }
    setFeedback(null);
  }

  return (
    <div className="problem-workspace">
      <section
        className="card problem-condition stack"
        aria-labelledby="problem-title"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="pill">{problem.track}</span>
          <span className="muted text-sm">
            {problem.difficulty} · {problem.topic}
          </span>
        </div>
        <div>
          <p className="eyebrow">УСЛОВИЕ</p>
          <h2 id="problem-title" tabIndex={-1}>
            {problem.title}
          </h2>
          <p className="problem-prompt">{problem.prompt}</p>
        </div>
        <Formula value={problem.formula} />
        <SavePracticeButton problemId={problem.id} />
        <form className="answer-form" onSubmit={submit}>
          <label htmlFor="answer">Твой ответ</label>
          <input
            id="answer"
            name="answer"
            type="text"
            inputMode="text"
            autoComplete="off"
            maxLength={128}
            placeholder="Например, −0,5 или 1/6"
            value={answer}
            readOnly={assessment && submitted !== null}
            aria-describedby="answer-help answer-feedback"
            aria-invalid={feedback === "invalid"}
            onChange={(event) => editAnswer(event.target.value)}
          />
          <p id="answer-help" className="muted text-sm">
            Введи число или дробь. При округлении сохрани хотя бы 6 знаков после
            запятой.
          </p>
          <button
            type="submit"
            className="button"
            disabled={!ready || !answer.trim() || answer.trim() === submitted || (assessment && submitted !== null)}
          >
            Проверить ответ
            <ArrowRight size={16} />
          </button>
        </form>
        <div id="answer-feedback" aria-live="polite" aria-atomic="true">
          {feedback === "invalid" && (
            <p className="feedback error">
              Введи корректное число, например 2,4 или 2/15. Знаменатель дроби
              должен отличаться от нуля.
            </p>
          )}
          {feedback === "incorrect" && (
            <div className="feedback error">
              <strong>{answerGuidance(problem.id, submitted ?? "").recognized ? "В этом ответе можно проверить конкретный шаг." : "Ответ не совпал. Проверь следующий шаг."}</strong>
              <p>{answerGuidance(problem.id, submitted ?? "").text}</p>
            </div>
          )}
          {feedback === "correct" && (
            <div className="feedback success">
              <strong className="flex items-center gap-2">
                <CheckCircle2 size={18} />
                Верно!
              </strong>
              <p>{wasIndependent ? "Самостоятельный ответ сохранён. Для подтверждения памяти повтори задачу в другой день." : "Верный ответ сохранён как тренировка с помощью или повтор в тот же день. Самостоятельно проверь себя в другой день."}</p>
              {onNext && (
                <button className="button" onClick={onNext}>
                  Следующая задача <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
        </div>
        {showHelp && <div className="problem-hints">
          <div className="hint-heading">
            <h3>Лестница подсказок</h3>
            <span>
              {hintCount} / {problem.hints.length}
            </span>
          </div>
          {hintCount < problem.hints.length && (
            <button
              type="button"
              className="button secondary"
              onClick={() => { setHintCount(hintCount + 1); recordSupport(problem.id, hintCount + 1, solutionSeen.current); }}
            >
              <Lightbulb size={16} />
              {hintCount ? "Следующая подсказка" : "Первый ориентир"}
            </button>
          )}
          <div className="hint-list" aria-live="polite">
            {problem.hints.slice(0, hintCount).map((hint) => (
              <div key={hint.title}>
                <h3>{hint.title}</h3>
                <p>{hint.text}</p>
                {hint.formula && <Formula value={hint.formula} />}
              </div>
            ))}
          </div>
        </div>}
        {showHelp && <Link
          href={`/learn/${problem.lessonId}`}
          className="muted text-sm flex items-center gap-2"
        >
          <BookOpen size={16} />
          Разобраться в теории
        </Link>}
      </section>
      <div className="stack">
        <PracticeScratchpad questionId={"school:" + problem.id} />
        {showHelp && <section className="card solution-panel" aria-labelledby="solution-title">
          <div className="section-title">
            <h2 id="solution-title">Пошаговый разбор</h2>
            <button
              type="button"
              className="text-button"
              aria-expanded={showSolution}
              aria-controls="full-solution"
              onClick={() => { if (!showSolution) { solutionSeen.current = true; recordSupport(problem.id, hintCount, true); } setShowSolution(!showSolution); }}
            >
              {showSolution ? "Скрыть разбор" : "Показать разбор"}
            </button>
          </div>
          {showSolution ? (
            <div id="full-solution">
              <ExplanationBody explanation={problem.explanation} />
            </div>
          ) : (
            <p className="muted">
              Сначала попробуй самостоятельно. Разбор можно открыть в любой момент; ответ после его просмотра сохранится как тренировка с помощью.
            </p>
          )}
        </section>}
      </div>
    </div>
  );
}

export function PracticePage() {
  const params = useSearchParams();
  return (
    <PracticeSession
      key={params.toString()}
    />
  );
}

function PracticeSession() {
  const params = useSearchParams();
  const lessonId = params.get("lesson");
  const linkedLesson = lessons.find((lesson) => lesson.id === lessonId);
  const [track, setTrack] = useState<TrackFilter>("Все");
  const [selectedId, setSelectedId] = useState(params.get("problem") ?? "");
  const { progress } = useProgress();
  const review = params.get("review") === "1";
  const assessment = review || params.get("mode") === "independent";
  const modeParams = new URLSearchParams(params.toString());
  if (assessment) {
    modeParams.delete("mode");
    modeParams.delete("review");
  } else modeParams.set("mode", "independent");
  const [reviewIds] = useState(
    () =>
      new Set(
        revisionQueue(progress, todayKey())
          .filter((r) => r.ready && r.kind === "practice")
          .map((r) => r.id),
      ),
  );
  const visibleProblems = problems.filter(
    (problem) =>
      (track === "Все" || problem.track === track) &&
      (!lessonId || problem.lessonId === lessonId) &&
      (!review || reviewIds.has(problem.id)),
  );
  const selected =
    visibleProblems.find((problem) => problem.id === selectedId) ??
    visibleProblems[0];
  const solvedIds = new Set(problems.filter(p => problemMastery(progress, p.id, todayKey()).independent).map(p => p.id));
  const solvedCount = visibleProblems.filter((problem) =>
    solvedIds.has(problem.id),
  ).length;
  const selectedIndex = selected
    ? visibleProblems.findIndex((problem) => problem.id === selected.id)
    : -1;

  function moveTo(index: number) {
    setSelectedId(visibleProblems[index].id);
    requestAnimationFrame(() => {
      const title = document.getElementById("problem-title");
      title?.focus({ preventScroll: true });
      document
        .querySelector(".problem-picker")
        ?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div className="stack practice-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">PRACTICE</p>
          <h1>
            {review ? "Вспомнить. И понять глубже." : "От понимания к решению."}
          </h1>
          <p className="muted">
            Реши самостоятельно или открой разбор. Использование помощи учитывается в прогрессе.
          </p>
        </div>
        <div className="practice-heading-actions">
          <FocusToggle />
          <span className="pill">
            <CheckCircle2 size={16} />
            {solvedCount} из {visibleProblems.length} самостоятельно
          </span>
        </div>
      </header>
      <ExplanationSelector />
      {lessonId && (
        <div className="flex flex-wrap items-center justify-between gap-3 card">
          <span>Тема урока · {linkedLesson?.title ?? "Урок не найден"}</span>
          <Link
            href="/practice"
            className="button secondary"
            onClick={() => setTrack("Все")}
          >
            Все задачи
          </Link>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TrackTabs value={track} onChange={setTrack} />
        <Link className="button secondary" href={"/practice?" + modeParams.toString()}>
          {assessment ? "Перейти к тренировке" : "Проверить себя без помощи"}
        </Link>
        <Link
          className="button secondary"
          href={review ? "/practice" : "/practice?review=1"}
        >
          {review ? "Вся практика" : "Пора повторить"}
        </Link>
      </div>
      {review && (
        <p className="muted">
          Здесь ошибки и задачи, которые уже пора вспомнить. Подборка
          фиксируется при открытии, чтобы можно было спокойно пройти её до
          конца.
        </p>
      )}
      {assessment && <p className="muted">Подсказки и разбор появятся после сдачи ответа. Чтобы исправить ответ сразу, перейди к тренировке.</p>}
      {selected ? (
        <>
          <div className="problem-picker">
            <label className="problem-select-label" htmlFor="practice-problem">
              Выбери задачу
              <select
                id="practice-problem"
                value={selected.id}
                onChange={(event) => setSelectedId(event.target.value)}
              >
                {visibleProblems.map((problem) => (
                  <option key={problem.id} value={problem.id}>
                    {problem.title}
                    {" · "}{problemMastery(progress, problem.id, todayKey()).label}
                  </option>
                ))}
              </select>
            </label>
            <div className="problem-navigation">
              <span className="muted small-text">
                {selectedIndex + 1} из {visibleProblems.length}
              </span>
              <button
                className="icon-button"
                type="button"
                aria-label="Предыдущая задача"
                disabled={selectedIndex === 0}
                onClick={() => moveTo(selectedIndex - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="icon-button"
                type="button"
                aria-label="Следующая задача"
                disabled={selectedIndex === visibleProblems.length - 1}
                onClick={() => moveTo(selectedIndex + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <ProblemWorkspace
            key={selected.id}
            problem={selected}
            assessment={assessment}
            review={review}
            onNext={
              selectedIndex < visibleProblems.length - 1
                ? () => moveTo(selectedIndex + 1)
                : undefined
            }
          />
          <div className="practice-next">
            <span className="muted">
              Можно возвращаться к разборам в любое время.
            </span>
            {selectedIndex < visibleProblems.length - 1 ? (
              <button
                className="button secondary"
                onClick={() => moveTo(selectedIndex + 1)}
              >
                Следующая задача <ArrowRight size={16} />
              </button>
            ) : (
              <Link className="button secondary" href="/analytics">
                Посмотреть результаты <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <h2>
            {review
              ? "Сейчас нет задач для повторения"
              : "В этой подборке пока нет задач"}
          </h2>
          <p className="muted">
            {review
              ? "Можно взять новую задачу или сделать паузу. Приложение сохранит даты следующих повторений."
              : "Выбери другое направление или открой весь список."}
          </p>
          <Link
            href="/practice"
            className="button secondary"
            onClick={() => setTrack("Все")}
          >
            Все задачи
          </Link>
        </div>
      )}
    </div>
  );
}
