"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays, ArrowLeft, CalendarPlus, Clock3,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  addDays,
  parseDate,
  todayKey,
  weekDays, studyDate,
} from "@/lib/dates";
import { useProgress, type Task } from "@/lib/progress";
import Link from "next/link";
import { activityHref, activityTitle } from "@/lib/preparation-flow";
import { topicForActivity } from "@/lib/exam-lessons";
import { isStudyActivity, type StudyActivity } from "@/lib/progress-data";
import { usePracticeText } from "./practice-labels";
import { PlanBuilder } from "./plan-builder";
import { plannedLink } from "@/lib/study-plan";
import { isTrackId, localize, trackIds } from "@/lib/exams";
import { schoolIds } from "@/lib/practice-run";
import css from "./schedule.module.css";

const categoryNames={
  "Теория":["Теория","Теория","Theory"],
  "Повторение":["Повторение","Қайталау","Review"],
  "Практика":["Практика","Жаттығу","Practice"]
} as const;

export function TaskRow({
  task,
  onEdit,
}: {
  task: Task;
  onEdit?: (task: Task) => void;
}) {
  const { progress, toggleTask, deleteTask } = useProgress();
  const { t,l,locale } = usePracticeText();
  const href = plannedLink(progress,task,todayKey());
  const edit=l("Редактировать","Өзгерту","Edit"),remove=l("Удалить","Жою","Delete");
  return (
    <div className={`task-row${task.done ? " done" : ""}`}>
      <button
        type="button"
        className="task-check"
        aria-pressed={task.done}
        aria-label={`${task.done ? l("Вернуть в план","Жоспарға қайтару","Reopen") : l("Выполнить","Орындалды","Complete")} «${task.title}»`}
        onClick={() => toggleTask(task.id)}
      >
        {task.done && <Check size={14} aria-hidden="true" />}
      </button>
      <div className="task-info">
        <strong>{task.title}</strong>
        <span className="muted">
          {localize(categoryNames[task.category],locale)} · {task.minutes} {t("minute")}
        </span>
        {href && <Link className="text-link" href={href}>{t("open")}</Link>}
      </div>
      {onEdit && (
        <button
          type="button"
          className="icon-button"
          aria-label={`${edit} «${task.title}»`}
          title={edit}
          onClick={() => onEdit(task)}
        >
          <Pencil size={16} aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        className="icon-button"
        aria-label={`${remove} «${task.title}»`}
        title={remove}
        onClick={() => deleteTask(task.id)}
      >
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

type TaskDraft = {
  title: string;
  date: string;
  minutes: string;
  category: Task["category"];
};

function emptyDraft(date: string): TaskDraft {
  return { title: "", date, minutes: "30", category: "Практика" };
}

export function PlannerPage() {
  const { progress, ready, saveTask } = useProgress();
  const searchParams = useSearchParams();
  const {locale,t,l}=usePracticeText();
  const builder=useRef<HTMLDialogElement>(null);
  const [buildKey,setBuildKey]=useState(0);
  const requested=searchParams.get("course");
  const course=isTrackId(requested)?requested:schoolIds.find(d=>d===requested)??progress.examPreparation.active??
    trackIds.find(d=>progress.examPreparation.goals[d])??"unt-profile";
  const formatDate=(key:string,options:Intl.DateTimeFormatOptions={day:"numeric",month:"long"})=>
    studyDate(key,locale,options);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [view, setView] = useState<"day" | "week">("day");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activity, setActivity] = useState<StudyActivity>();
  const [draft, setDraft] = useState<TaskDraft>(() => emptyDraft(todayKey()));
  const [formError, setFormError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const handledQuery = useRef<string | null>(null);
  const [range,setRange]=useState<string|null>(null);
  const week = range && selectedDate>=range && selectedDate<=addDays(range,6)
    ? Array.from({length:7},(_,i)=>addDays(range,i)) : weekDays(selectedDate);
  const weekly=progress.tasks.filter(task=>week.includes(task.date));
  const finished=weekly.filter(task=>task.done).length;
  const total=weekly.reduce((n,task)=>n+task.minutes,0);
  const anchor=view==="week" && range===week[0]?range:selectedDate;
  const start=anchor<todayKey()?todayKey():anchor;
  const fullDate=(day:string)=>formatDate(day,{weekday:"long",day:"numeric",month:"long"});
  function moveWeek(step:number) {
    setRange(range===week[0]?addDays(range,step*7):null);
    setSelectedDate(addDays(selectedDate,step*7));
  }
  function openBuilder(){
    setBuildKey(n=>n+1);
    requestAnimationFrame(()=>builder.current?.showModal());
  }
  const visibleDays = view === "day" ? [selectedDate] : week;

  const openEditor = useCallback(
    (task: Task | null = null, date = selectedDate, seed?: StudyActivity) => {
      setEditingTask(task);
      setActivity(task?.activity ?? seed);
      setDraft(
        task
          ? {
              title: task.title,
              date: task.date,
              minutes: String(task.minutes),
              category: task.category,
            }
          : seed ? {
              ...emptyDraft(date),
              title: (activityTitle(seed, locale) ?? "").slice(0, 120),
              minutes: seed.kind === "exam-lesson" ? String(topicForActivity(seed.id)?.minutes ?? 15)
                : seed.kind === "sample" ? "15" : "30",
              category: seed.kind === "lesson" ? "Теория" : "Практика",
            }
          : emptyDraft(date),
      );
      setFormError("");
      dialogRef.current?.showModal();
    },
    [locale, selectedDate],
  );

  useEffect(() => {
    if (!ready) return;
    const query = searchParams.toString();
    if (handledQuery.current === query) return;
    handledQuery.current = query;
    let initialDate = todayKey();
    const requestedDate = searchParams.get("date");
    if (requestedDate) {
      try {
        parseDate(requestedDate);
        initialDate = requestedDate;
        // Apply the date from the URL to the already open planner.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedDate(requestedDate);
      } catch {
        // An invalid deep link leaves the currently selected calendar day intact.
      }
    }
    if (searchParams.get("plan") === "1") builder.current?.showModal();
    if (searchParams.get("new") === "1") {
      const requested = { kind: searchParams.get("kind"), id: searchParams.get("activity") };
      const seed = isStudyActivity(requested) && activityHref(requested) ? requested : undefined;
      openEditor(null, initialDate, seed);
    }
  }, [searchParams, ready, openEditor]);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.title.trim()) {
      setFormError(l("Добавьте название задания.","Атауын енгіз.","Enter a task title."));
      return;
    }
    try {
      parseDate(draft.date);
    } catch {
      setFormError(l("Выберите корректную дату.","Күнді дұрыс таңда.","Select a valid date."));
      return;
    }
    const minutes = Number(draft.minutes);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) {
      setFormError(l("Укажите время от 1 до 240 минут.","1–240 минут аралығын таңда.","Enter 1–240 minutes."));
      return;
    }
    saveTask({
      id: editingTask?.id ?? crypto.randomUUID(),
      title: draft.title.trim(),
      date: draft.date,
      minutes,
      category: draft.category,
      done: editingTask?.done ?? false,
      ...(activity ? { activity } : {}),
    });
    setSelectedDate(draft.date);
    dialogRef.current?.close();
  }

  return (
    <div className={"exam-page "+css.planner}>
      <Link className={css.back} href="/today"><ArrowLeft size={15}/>{t("today")}</Link>
      <header className={"exam-heading "+css.head}>
        <h1>{l("План занятий","Сабақ жоспары","Study plan")}</h1>
        <div>
          <button type="button" className="button secondary" disabled={!ready} onClick={()=>openEditor()}><Plus size={17}/>{l("Задание","Тапсырма","Task")}</button>
          <button type="button" className="button" disabled={!ready} onClick={openBuilder}><CalendarPlus size={17}/>{l("Составить план","Жоспар құру","Build a plan")}</button>
        </div>
      </header>
      <section className={css.calendar} aria-label={t("scheduleTab")}>
        <div className={css.toolbar}>
          <div>
            <button className="icon-button" aria-label={l("Предыдущая неделя","Өткен апта","Previous week")} onClick={()=>moveWeek(-1)}><ChevronLeft size={17}/></button>
            <strong>{formatDate(week[0],{day:"numeric",month:"short"})} – {formatDate(week[6],{day:"numeric",month:"short",year:"numeric"})}</strong>
            <button className="icon-button" aria-label={l("Следующая неделя","Келесі апта","Next week")} onClick={()=>moveWeek(1)}><ChevronRight size={17}/></button>
          </div>
          <button className={css.jump} onClick={()=>setSelectedDate(todayKey())}>{t("today")}</button>
          <div className={css.switcher}>
            <button aria-pressed={view==="day"} onClick={()=>setView("day")}>{l("День","Күн","Day")}</button>
            <button aria-pressed={view==="week"} onClick={()=>setView("week")}>{l("Неделя","Апта","Week")}</button>
          </div>
        </div>
        <div className={css.week}>
          {week.map(day=>{
            const tasks=weekly.filter(task=>task.date===day);
            return <button key={day} aria-pressed={day===selectedDate} aria-current={day===todayKey()?"date":undefined}
              aria-label={fullDate(day)+" · "+tasks.length}
              onClick={()=>{setSelectedDate(day);setView("day")}}>
              <span>{formatDate(day,{weekday:"short"})}</span><strong>{formatDate(day,{day:"numeric"})}</strong>
              <i>{tasks.slice(0,3).map(task=><b key={task.id} data-done={task.done}/>)}</i>
            </button>
          })}
        </div>
        {weekly.length>0&&<div className={css.summary}>
          <span><Clock3 size={15}/>{total} {t("minute")}</span>
          <progress value={finished} max={weekly.length} aria-label={l("За неделю","Аптада","This week")}/>
          <span>{l("Готово","Дайын","Done")} {finished}/{weekly.length}</span>
        </div>}
      </section>
      <div className={css.agenda}>
        {visibleDays.map(day=>{
          const tasks=weekly.filter(task=>task.date===day);
          return <section key={day}>
            <div className={css.dayHeading}>
              <h2>{fullDate(day)}</h2>
              {tasks.length>0&&<span>{tasks.reduce((n,task)=>n+task.minutes,0)} {t("minute")}</span>}
              <button className="icon-button" aria-label={l("Добавить задание","Тапсырма қосу","Add task")+" · "+fullDate(day)} onClick={()=>openEditor(null,day)}><Plus size={18}/></button>
            </div>
            {tasks.map(task=><TaskRow key={task.id} task={task} onEdit={openEditor}/>)}
            {!tasks.length&&(view==="day"?<div className={css.empty}><CalendarDays size={24}/><div>
              <strong>{l("На этот день занятий нет","Бұл күнге сабақ жоспарланбаған","Nothing planned for this day")}</strong>
              <p>{l("Добавь задание вручную или подбери уроки на неделю по своему расписанию.","Тапсырманы өзің қос немесе бос уақытыңа қарай апталық жоспар құр.","Add a task or build a week of lessons around your availability.")}</p>
            </div></div>:<p className="muted">{l("Свободный день","Бос күн","Free day")}</p>)}
          </section>
        })}
      </div>
      <PlanBuilder key={buildKey} dialog={builder} start={start} course={course} onSave={(date,from)=>{setSelectedDate(date);setRange(from);setView("week")}}/>
      <dialog
        className="modal"
        ref={dialogRef}
        aria-labelledby="task-dialog-title"
      >
        <div className="section-title">
          <h2 id="task-dialog-title">
            {editingTask ? l("Редактировать задание","Тапсырманы өзгерту","Edit task") : l("Новое задание","Жаңа тапсырма","New task")}
          </h2>
          <button
            type="button"
            className="icon-button"
            aria-label={l("Закрыть окно","Жабу","Close")}
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <form className="modal-form" onSubmit={save}>
          <label className="form-field">
            {l("Название","Атауы","Title")}
            <input
              autoFocus
              name="title"
              required
              maxLength={120}
              placeholder={l("Например, разобрать производные","Мысалы, туындыларды қайталау","For example, revise derivatives")}
              value={draft.title}
              onChange={(event) =>
                setDraft({ ...draft, title: event.target.value })
              }
            />
          </label>
          <div className="form-row">
            <label className="form-field">
              {l("Дата","Күні","Date")}
              <input
                name="date"
                type="date"
                required
                value={draft.date}
                onChange={(event) =>
                  setDraft({ ...draft, date: event.target.value })
                }
              />
            </label>
            <label className="form-field">
              {l("Время, мин","Уақыт, мин","Time, min")}
              <input
                name="minutes"
                type="number"
                required
                min={1}
                max={240}
                step={1}
                value={draft.minutes}
                onChange={(event) =>
                  setDraft({ ...draft, minutes: event.target.value })
                }
              />
            </label>
          </div>
          <label className="form-field">
            {l("Тип занятия","Сабақ түрі","Activity")}
            <select
              name="category"
              value={draft.category}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  category: event.target.value as Task["category"],
                })
              }
            >
              {Object.entries(categoryNames).map(([key,value])=><option key={key} value={key}>{localize(value,locale)}</option>)}
            </select>
          </label>
          {formError && <p role="alert">{formError}</p>}
          <div className="modal-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => dialogRef.current?.close()}
            >
              {l("Отмена","Бас тарту","Cancel")}
            </button>
            <button type="submit" className="button">
              {editingTask ? l("Сохранить","Сақтау","Save") : l("Добавить в план","Жоспарға қосу","Add to plan")}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
