"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Moon, Trophy, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { studyDate, todayKey, weekDays } from "@/lib/dates";
import { milestones, streakFor, studyHistory } from "@/lib/streak";
import { useProgress } from "@/lib/progress";
import { useExamText } from "./exam-locale";
import css from "./study-streak.module.css";

// Only the curves above the diamond change. Both tips return to their first pose.
const tallTip = (curve: string) =>
  `M15 38.4C6 37 1.5 29.3 3.8 21.6c1 2.3 2.4 3.4 4.3 3.9${curve}L18 20l-6.4 6.4 6.4 6.4Z`;
const shortTip = (curve: string) =>
  `M18 20l6.4 6.4L18 32.8l-5.2 6h6c8.6 0 14.8-6.4 14-15.1${curve}l-2.4-2.7Z`;
const tall = [
  "C5.5 15.7 17.8 12.6 16.1 3.2C21.1 5.9 23.7 10 23.5 14.6",
  "C5.7 16.1 17.5 12.2 18.3 1.6C20.7 5.8 24.1 9.7 23.5 14.6",
  "C5.3 15.2 18.1 13.4 15.2 4.5C20.5 6.3 23.5 10.1 23.5 14.6",
  "C5.5 15.7 16.5 11.2 16.8 2.8C20.8 6 23.9 9.6 23.5 14.6",
  "C5.2 15.8 17 12.4 13.8 2C19.8 5.5 23.2 9.8 23.5 14.6",
].map(tallTip);
const short = [
  "C32.3 18.6 29.2 15.1 25.8 12.2C26.2 15.5 25.4 17.9 23.7 19.5",
  "C32.5 19 29.6 15.7 26.6 13.4C26.8 16.1 25.5 18 23.7 19.5",
  "C32 18.3 29.7 14 25.3 10.9C26.5 15.1 25.1 17.8 23.7 19.5",
  "C32.3 19 29.7 16 26.1 12.9C26.1 15.8 25.3 17.9 23.7 19.5",
].map(shortTip);

function Flicker({ poses, times }: { poses: string[]; times: string }) {
  const animation = useRef<SVGAnimateElement>(null);
  useEffect(() => {
    // Start once the newly lit path is on screen, including inside a popover.
    const frame = requestAnimationFrame(() => animation.current?.beginElement());
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <animate
      ref={animation}
      begin="indefinite"
      attributeName="d"
      dur="3.2s"
      repeatCount="indefinite"
      calcMode="spline"
      keyTimes={times}
      keySplines={poses.map(() => "0.38 0 0.52 1").join(";")}
      values={[...poses, poses[0]].join(";")}
    />
  );
}

function Flame({ lit, moving = false }: { lit: boolean; moving?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 36 42" aria-hidden="true" className={css.fire}>
      <defs>
        <linearGradient id={id + "a"} x1="0" y1="0" x2=".3" y2="1">
          <stop stopColor="#ffbd47" />
          <stop offset="1" stopColor="#ff762e" />
        </linearGradient>
        <linearGradient id={id + "b"} x1=".9" y1="0" x2=".4" y2="1">
          <stop stopColor="#ff9533" />
          <stop offset="1" stopColor="#e95029" />
        </linearGradient>
      </defs>
      <g
        stroke={lit ? "none" : "currentColor"}
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          fill={lit ? "url(#" + id + "a)" : "none"}
          d={tall[0]}
        >
          {lit && moving && <Flicker poses={tall} times="0;0.19;0.43;0.58;0.82;1" />}
        </path>
        <path
          fill={lit ? "url(#" + id + "b)" : "none"}
          d={short[0]}
        >
          {lit && moving && <Flicker poses={short} times="0;0.26;0.49;0.7;1" />}
        </path>
      </g>
    </svg>
  );
}

export function StudyStreak({ focus }: { focus: boolean }) {
  const { progress, ready } = useProgress();
  const { locale } = useExamText();
  const l = (ru: string, kk: string, en: string) => ({ ru, kk, en })[locale];
  const path = usePathname();
  const button = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLDivElement>(null);
  const toast = useRef<HTMLDivElement>(null);
  const previous = useRef<{ date: string; active: boolean } | null>(null);
  const [today, setToday] = useState(todayKey);
  const [motion, setMotion] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => setMotion(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  const { studyCalendar, completedLessons, attempts } = progress;
  const history = useMemo(
    () => studyHistory({ studyCalendar, completedLessons, attempts }),
    [studyCalendar, completedLessons, attempts],
  );
  const { active, rest, current, best } = useMemo(
    () => streakFor(history, today),
    [history, today],
  );
  const milestone = milestones.find((m) => m === current);
  const week = weekDays(today);
  const hasRest = week.some((d) => history[d] === "rest");
  const days = (n: number) =>
    l(
      n +
        " " +
        (n % 10 === 1 && n % 100 !== 11
          ? "день"
          : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)
            ? "дня"
            : "дней"),
      n + " күн",
      n === 1 ? "1 day" : n + " days",
    );
  const title = l("Серия занятий", "Оқу сериясы", "Study streak");
  const caption = active
    ? l(
        "Занятие за сегодня засчитано",
        "Бүгінгі сабақ есептелді",
        "Today’s study counts",
      )
    : rest
      ? l(
          "Сегодня отдых по плану",
          "Бүгін жоспар бойынша демалыс",
          "Planned rest day",
        )
      : l(
          "Заверши урок или реши задачу",
          "Сабақты аяқта немесе есеп шығар",
          "Finish a lesson or solve a problem",
        );
  useEffect(() => {
    let timer: number;
    function refresh() {
      const now = new Date();
      setToday(todayKey());
      clearTimeout(timer);
      timer = window.setTimeout(
        refresh,
        new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + 1,
        ).getTime() -
          now.getTime() +
          50,
      );
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  useEffect(() => {
    panel.current?.hidePopover?.();
  }, [path, focus]);
  useEffect(() => {
    const reposition = () => {
      if (panel.current?.matches(":popover-open")) position();
    };
    window.addEventListener("resize", reposition);
    return () => window.removeEventListener("resize", reposition);
  }, []);
  useEffect(() => {
    if (!ready) {
      previous.current = null;
      return;
    }
    const old = previous.current;
    previous.current = { date: today, active };
    if (!old || old.date !== today || old.active || !active) return;
    const el = button.current,
      notice = toast.current;
    if (el) el.dataset.celebrate = milestone ? "milestone" : "day";
    const offscreen =
      !el || el.getBoundingClientRect().top < 0 || !el.offsetWidth;
    if (notice && (offscreen || milestone)) notice.dataset.visible = "true";
    const clear = () => {
      if (el) delete el.dataset.celebrate;
      if (notice) delete notice.dataset.visible;
    };
    const timer = setTimeout(clear, milestone ? 2400 : 1800);
    return () => {
      clearTimeout(timer);
      clear();
    };
  }, [ready, active, today, milestone]);

  if (!ready)
    return focus ? null : <span className={css.space} aria-hidden="true" />;
  function position() {
    if (!panel.current || !button.current) return;
    const rect = button.current.getBoundingClientRect();
    const width = Math.min(344, window.innerWidth - 24);
    panel.current.style.left =
      Math.max(
        12,
        Math.min(
          rect.left + rect.width / 2 - width / 2,
          window.innerWidth - width - 12,
        ),
      ) + "px";
    panel.current.style.top = Math.max(8, rect.bottom + 6) + "px";
  }
  return (
    <>
      <button
        ref={button}
        className={css.trigger}
        data-lit={active}
        type="button"
        hidden={focus}
        popoverTarget="study-streak"
        aria-label={title + ", " + days(current) + ". " + caption}
        onClick={position}
        title={title}
      >
        <Flame lit={active} moving={motion && !focus} />
        <span>{current}</span>
      </button>
      {createPortal(
        <div
          ref={toast}
          className={css.celebration}
          role="status"
          data-major={!!milestone}
        >
          <Flame lit />
          <span><span className={css.noticeTitle}>{title} · </span>{days(current)}</span>
          {milestone && <Trophy size={17} />}
        </div>,
        document.body,
      )}
      <div
        id="study-streak"
        ref={panel}
        popover="auto"
        role="dialog"
        aria-label={title}
        className={css.panel}
        onToggle={(e) => {
          const visible = e.currentTarget.matches(":popover-open");
          setOpen(visible);
          if (visible) position();
        }}
      >
        <div className={css.top}>
          <span>{title}</span>
          <button
            type="button"
            aria-label={l("Закрыть", "Жабу", "Close")}
            popoverTarget="study-streak"
            popoverTargetAction="hide"
          >
            <X size={17} />
          </button>
        </div>
        <div className={css.count} data-lit={active}>
          <Flame lit={active} moving={motion && open} />
          <div>
            <strong>{days(current)}</strong>
            <p>{caption}</p>
          </div>
        </div>
        <ol className={css.week}>
          {week.map((d) => {
            const done = history[d] === "studied",
              off = history[d] === "rest";
            const status = done
              ? l("Занятие выполнено", "Сабақ аяқталды", "Studied")
              : off
                ? l("Отдых", "Демалыс", "Rest")
                : d < today
                  ? l("Без занятия", "Сабақ болмады", "No activity")
                  : l("День занятий", "Оқу күні", "Study day");
            const full =
              studyDate(d, locale, {
                weekday: "long",
                day: "numeric",
                month: "long",
              }) +
              " · " +
              status;
            return (
              <li
                key={d}
                data-state={history[d]}
                aria-label={full}
                title={full}
                aria-current={d === today ? "date" : undefined}
              >
                <span>{studyDate(d, locale, { weekday: "short" })}</span>
                <time dateTime={d}>
                  {done ? (
                    <Check size={15} strokeWidth={2.7} />
                  ) : off ? (
                    <Moon size={13} />
                  ) : (
                    Number(d.slice(-2))
                  )}
                </time>
              </li>
            );
          })}
        </ol>
        <div className={css.record}>
          <Trophy size={16} />
          {l("Личный рекорд", "Жеке рекорд", "Personal best")}
          <strong>{days(best)}</strong>
        </div>
        <p className={css.rules}>
          {l(
            "За день можно получить одну отметку. Достаточно завершить урок или решить задачу верно, даже со второй попытки.",
            "Күніне бір қадам. Сабақты аяқта немесе есепті дұрыс шығар. Қатені түзетсең де есептеледі.",
            "One day, one step. Finish a lesson or solve a problem correctly. A corrected answer counts too.",
          )}
        </p>
        <p className={css.rules}>
          <Moon size={13} />
          {hasRest
            ? l(
                "В дни отдыха серия сохраняется. Заниматься в эти дни можно по желанию.",
                "Демалыс күндері серия үзілмейді. Қаласаң, сол күні де оқи аласың.",
                "Rest days keep your streak. Studying on a rest day is optional.",
              )
            : l(
                "Без плана занятия считаются ежедневно. Дни отдыха из плана на 7 дней не прерывают серию.",
                "Жоспарсыз әр күн есептеледі. 7 күндік жоспардағы демалыс серияны үзбейді.",
                "Every day counts unless you schedule rest days in a 7-day plan.",
              )}
        </p>
      </div>
    </>
  );
}
