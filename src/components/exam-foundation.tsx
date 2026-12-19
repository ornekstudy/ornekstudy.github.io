"use client";

import { practiceHistory, endTime, result } from "@/lib/practice-run";
import { practiceHref, usePracticeText } from "./practice-labels";
import { nextRepair, linearReview, reviewHref } from "@/lib/linear-review";
import { FirstLessons } from "./first-lessons";
import { resumeIndex, runHref, topicEvidence } from "@/lib/exam-evidence";
import { drillScore, latestRuns, trainingResult } from "@/lib/training";
import { resolveDrill } from "@/lib/exam-drill";
import { untProgressionTasks } from "@/lib/lessons/unt-progressions";
import { schoolResume } from "@/lib/lessons/grade9-map";
import Link from "next/link";
import { untProgressionPracticePath } from "@/lib/lessons/unt-progressions";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, BookOpen, CalendarDays, Check, ChevronDown, ClipboardList, ExternalLink, RotateCcw, Route } from "lucide-react";
import { useAccount } from "./account-boundary";
import { Formula } from "./explanations";
import { ExamQuestionForm } from "./exam-question-form";
import { PracticeScratchpad } from "./practice-scratchpad";
import { ExamRoute, examTopicCta } from "./exam-topic-map";
import { ExamCovers, ExamLandscape } from "./exam-covers";
import { scope } from "@/lib/exam-program";
import route from "./exam-route.module.css";
import { languageNames, useExamText } from "./exam-locale";
import { addDays, parseDate, todayKey } from "@/lib/dates";
import {
  examLessonProgress, examTrackTopics, examTracks, localize, sampleResult, samples, startedExamTracks, trackIds, trackPractice, validGoal,
  type ExamGoal, type Locale, type TrackId,
} from "@/lib/exams";
import { examTopics, examTopicHref, topicForActivity } from "@/lib/exam-lessons";
import { revisionQueue } from "@/lib/learning";
import { activityHref, activityTitle, preparationStep } from "@/lib/preparation-flow";
import type { Progress } from "@/lib/progress-data";
import { lessons } from "@/lib/content";
import { useProgress } from "@/lib/progress";
import { playSound } from "@/lib/sounds";

function Action({ href, children, primary = false, label }: { href: string; children: ReactNode; primary?: boolean; label?: string }) {
  return <Link className={primary ? "button" : "button secondary"} href={href} aria-label={label}>{children}<ArrowRight size={16} aria-hidden="true" /></Link>;
}

function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="exam-heading"><h1>{title}</h1>{children && <p>{children}</p>}</header>;
}

function GoalSummary({ goal, track }: { goal: ExamGoal; track: TrackId }) {
  const { t, locale } = useExamText();
  const end = addDays(goal.start, goal.weeks * 7);
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(parseDate(end));
  return (
    <dl className="exam-facts">
      <div><dt>{t("target")}</dt><dd>{goal.target === null ? t("noTarget") : goal.target + " / " + examTracks[track].target.max}</dd></div>
      <div><dt>{t("time")}</dt><dd>{goal.weeklyMinutes}</dd></div>
      <div><dt>{t("until")}</dt><dd>{date} · {goal.weeks} {t("week")}</dd></div>
    </dl>
  );
}

function TrackChoices({ track, onChange }: { track: TrackId; onChange: (value: TrackId) => void }) {
  const { t, trackName } = useExamText();
  return (
    <fieldset className="track-choices">
      <legend>{t("choose")}</legend>
      <div className="track-options">
        {trackIds.map(id => (
          <label className="track-option" key={id}>
            <input type="radio" name="exam-track" value={id} checked={track === id} onChange={() => onChange(id)} />
            <span>{trackName(id)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function EntryPage() {
  const { progress } = useProgress();
  const user = useAccount();
  return startedExamTracks(progress.examPreparation, progress.lessonPositions).length > 0 || progress.lastLesson || user
    ? <TodayPage /> : <WelcomePage />;
}

function WelcomePage() {
  const { t, trackName } = useExamText();
  return (
    <div className="exam-page exam-welcome">
      <section className="exam-hero">
        <div>
          <PageTitle title={t("hero")}>{t("heroBody")}</PageTitle>
          <div className="exam-actions"><Action href="/learn" primary>{t("learnMath")}</Action></div>
          <p className="exam-muted">{t("guest")}</p>
        </div>
        <section className="exam-track-list" aria-label={t("choose")}>
          <h2>{t("prep")}</h2>
          {trackIds.map(id => <Link className="exam-welcome-track" key={id} href={examHref(id)}>
            <span>{trackName(id)}</span><ArrowRight size={18} aria-hidden="true" />
          </Link>)}
          <p className="exam-muted">{t("limited")}</p>
        </section>
      </section>
    </div>
  );
}

export function SetupPage({ requested }: { requested?: TrackId }) {
  const { progress } = useProgress();
  const { t, trackName } = useExamText();
  const [track, setTrack] = useState<TrackId>(requested ?? "sat-math");
  return (
    <div className="exam-page">
      <PageTitle title={t("goalTitle")}>{requested ? trackName(requested) : t("chooseGoal")}</PageTitle>
      {!requested && <TrackChoices track={track} onChange={setTrack} />}
      <GoalForm key={track} track={track} existing={progress.examPreparation.goals[track]} />
    </div>
  );
}

function GoalForm({ track, existing }: { track: TrackId; existing?: ExamGoal }) {
  const { t } = useExamText();
  const { updateExam } = useProgress();
  const router = useRouter();
  const { target: range, languages } = examTracks[track];
  const [error, setError] = useState(false);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const target = String(data.get("target") ?? "").trim();
    const goal = {
      target: target === "" ? null : Number(target),
      weeks: Number(data.get("weeks")),
      weeklyMinutes: Number(data.get("minutes")),
      language: data.get("language") ?? languages[0],
      start: existing?.start ?? todayKey(),
    };
    const targetInput = event.currentTarget.elements.namedItem("target");
    if ((targetInput instanceof HTMLInputElement && targetInput.validity.badInput) || !validGoal(track, goal)) {
      setError(true);
      return;
    }
    updateExam(preparation => ({ ...preparation, goals: { ...preparation.goals, [track]: goal } }));
    router.push(examHref(track));
  }
  return (
    <form className="exam-panel exam-form" noValidate onSubmit={save}>
      <div className="exam-fields">
        <label>{t("target")} <small>({t("optional")})</small><input name="target" type="number" min={range.min} max={range.max} step={range.step} placeholder={range.min + "–" + range.max} defaultValue={existing?.target ?? ""} /></label>
        <label>{t("horizon")}<input name="weeks" type="number" min={1} max={52} defaultValue={existing?.weeks ?? 12} required /></label>
        <label>{t("time")}<input name="minutes" type="number" min={15} max={1260} defaultValue={existing?.weeklyMinutes ?? 120} required /></label>
        <label>{t("itemLanguage")}
          {languages.length === 1
            ? <span className="exam-input-value" lang={languages[0]}>{languageNames[languages[0]]}</span>
            : <select name="language" defaultValue={existing?.language ?? languages[0]}>{languages.map(id => <option key={id} lang={id} value={id}>{languageNames[id]}</option>)}</select>}
        </label>
      </div>
      {error && <p className="exam-error" role="alert">{t("invalidGoal")}</p>}
      <button className="button" type="submit">{t("save")}<ArrowRight size={16} aria-hidden="true" /></button>
    </form>
  );
}

function examHref(track: TrackId) {
  return "/preparation/" + track;
}

function sampleHref(track: TrackId) {
  return "/demo?track=" + track;
}

function SampleTracks() {
  const { progress } = useProgress();
  const { t, trackName } = useExamText();
  const exam = progress.examPreparation;
  return (
    <div className="exam-cards">
      {trackIds.map(track => {
        const { checked, questions } = trackPractice(exam, track);
        return (
          <Link key={track} className="exam-panel exam-track-choice" href={sampleHref(track)} aria-labelledby={"track-" + track}>
            <h2 id={"track-" + track}>{trackName(track)}</h2>
            <p>{t("checkedCount")} {checked.length}/{questions.length}</p>
            <span className="exam-track-card-link">{t("examSampleExtra")} <ArrowRight size={16} aria-hidden="true" /></span>
          </Link>
        );
      })}
    </div>
  );
}

function todayExamStep(progress: Progress, track: TrackId, today: string, locale: Locale) {
  const due = nextRepair(progress.examPreparation,track,today);
  if (due) {
    const {topic,repair} = due;
    return {
      track, href: reviewHref(track,topic), title: localize(topic.title,locale),
      checkScore: examLessonProgress(progress.examPreparation,topic).correctChecks + "/" + topic.check.length,
      cta: repair.round ? "repairDelayed" : "repairNew", scheduled:false, scheduledToday:false, school:false, planLink:undefined
    } as const;
  }
  const next = preparationStep(progress, track, today);
  if (!next) return undefined;
  const href = activityHref(next);
  const title = activityTitle(next, locale);
  if (!href || !title) return undefined;
  const scheduled = progress.tasks.filter(task => !task.done && task.date >= today
    && task.activity?.kind === next.kind && activityHref(task.activity) === href);
  const examTopic = next.kind === "exam-lesson" ? topicForActivity(next.id) : undefined;
  const examEntry = examTopic && examTrackTopics(progress.examPreparation, track).find(entry => entry.topic.id === examTopic.id);
  const cta = examEntry ? examTopicCta(examEntry, progress.lessonPositions) : next.kind === "lesson"
    ? progress.lessonPositions[next.id] ? "resumeLesson" : "openLesson"
    : progress.examPreparation.answers[next.id] === undefined ? "openQuestion" : "revisitQuestion";
  return {
    track, href, title, cta, scheduled: scheduled.length > 0,
    scheduledToday: scheduled.some(task => task.date === today), school: next.kind === "lesson",
    planLink: "/planner?" + new URLSearchParams({ new: "1", kind: next.kind, activity: next.id }),
  } as const;
}

export function TodayPage() {
  const { progress, toggleTask } = useProgress();
  const { t, locale, trackName } = useExamText();
  const tracks = startedExamTracks(progress.examPreparation, progress.lessonPositions);
  const today = todayKey();
  const tasks = progress.tasks.filter(task => task.date === today);
  const due = revisionQueue(progress, today).filter(item => item.ready);
  const schoolLesson = lessons.find(lesson => lesson.id === progress.lastLesson && !progress.completedLessons[lesson.id]);
  const grade9 = schoolResume(progress);
  const mathResume = grade9 ?? schoolLesson;
  const examSteps = tracks.flatMap(track => todayExamStep(progress, track, today, locale) ?? []);
  const recent = latestRuns(progress.examPreparation)[0];
  const { name:practiceName }=usePracticeText();
  const [now]=useState(()=>Date.now());
  const practice=practiceHistory(progress.examPreparation).find(r=>!endTime(r,now));
  const pending = recent && resumeIndex(recent)<recent.order.length ? recent : undefined;
  const retry = !pending && recent?.kind === "drill" && drillScore(recent).retry.length && !examSteps.some(step => "checkScore" in step) ? recent : undefined;
  const series = pending ?? retry;
  const resume = series && {
    track:series.track, title:series.kind === "progressions" ? t("progressing") : series.topic ? localize(examTopics[series.track].find(q=>q.id===series.topic)?.title ?? examTracks[series.track].name,locale) : t("drillMixed"),
    href:runHref(series),cta:pending ? "resumeRound" as const : "drillRetry" as const,school:false,scheduled:false,planLink:undefined
  };
  const featured = resume ?? examSteps.find(step => "checkScore" in step)
    ?? examSteps.find(step => step.scheduledToday)
    ?? examSteps.find(step => step.cta === "examLessonResume")
    ?? examSteps[0];
  const showPractice=practice&&(!pending||practice.updated>=pending.started);
  const secondary = examSteps.filter(step => showPractice || step.track !== featured?.track || (pending && "checkScore" in step));
  const mathHref = grade9?.href ?? (schoolLesson ? "/learn/" + schoolLesson.id : "/learn");
  const date = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(parseDate(today));

  return (
    <div className="exam-page today-page">
      <header className="exam-heading today-heading">
        <h1>{t("today")}</h1>
        <time dateTime={today}>{date}</time>
      </header>
      <div className={"today-layout"+(!tasks.length && !due.length ? " today-quiet" : "")}>
        <div className="today-study">
          {showPractice ? <section className="today-feature">
            <p className="today-feature-label">{t("next")} / {t("drillQuestions")}</p>
            <h2>{practiceName(practice.direction)}</h2>
            <p className="exam-muted">{t("ongoing")} · {t("question")} {practice.items.length}/{practice.length||"∞"}</p>
            <div className="exam-actions"><Action href={practiceHref(practice.id)} primary>{t("resumeRound")}</Action></div>
          </section> : !featured && !mathResume ? <FirstLessons/> : <section className="today-feature">
            <p className="today-feature-label">{t("next")}{featured && <> <span aria-hidden="true">/</span> <Link href={examHref(featured.track)}>{trackName(featured.track)}</Link></>}</p>
            <h2 lang={featured?.school || (!featured && mathResume) ? "ru" : undefined}>
              {featured?.title ?? mathResume?.title ?? t("learnMath")}
            </h2>
            {featured && "checkScore" in featured && <p className="exam-muted">{t("examLessonCheck")} · {t("repairFirst")} {
              featured.checkScore} · {t(featured.cta === "repairDelayed" ? "review" : "needsWork")}</p>}
            {pending && <p className="exam-muted">{t("ongoing")} · {t("question")} {resumeIndex(pending)+1}/{pending.order.length}</p>}
            {featured && featured !== resume && !("checkScore" in featured) && !featured.school && <p className="exam-muted">{localize(examTopics[featured.track].find(q=>examTopicHref(q)===featured.href)?.goal ?? examTracks[featured.track].name,locale)}</p>}
            {featured?.school && locale !== "ru" && <p className="exam-muted">{t("schoolLanguage")}</p>}
            <div className="exam-actions">
              <Action href={featured?.href ?? mathHref} primary>
                {t(featured?.cta ?? (mathResume ? "resumeLesson" : "browseLessons"))}
              </Action>
              {featured?.planLink && !featured.scheduled && <Link className="text-link today-text-action" href={featured.planLink}>{t("planActivity")}</Link>}
            </div>
          </section>}
          <section className="today-study-links">
            <h2>{t("todayStudy")}</h2>
            {secondary.map(step => <div className="today-row" key={step.track} data-tone="exam">
              <Route size={18} aria-hidden="true" />
              <div>
                <Link className="today-row-title" href={examHref(step.track)}>{trackName(step.track)}</Link>
                <p lang={step.school ? "ru" : undefined}>{step.title}</p>
                {step.school && locale !== "ru" && <p>{t("schoolLanguage")}</p>}
              </div>
              <div className="today-row-actions">
                <Link className="text-link" href={step.href} aria-label={t(step.cta) + " · " + trackName(step.track)}>{t(step.cta)}<ArrowRight size={15} aria-hidden="true" /></Link>
                {step.planLink && !step.scheduled && <Link className="icon-button" href={step.planLink} title={t("planActivity")} aria-label={t("planActivity") + " · " + trackName(step.track)}><CalendarDays size={16} aria-hidden="true" /></Link>}
              </div>
            </div>)}
            {(featured || !mathResume) && <Link className="today-row today-row-link" href={mathHref} data-tone="math">
              <BookOpen size={18} aria-hidden="true" />
              <div><strong>{t("learnMath")}</strong>{mathResume && <p lang="ru">{mathResume.title}</p>}</div>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>}
            <Link className="today-row today-row-link" href="/preparation" data-tone="exam">
              <Route size={18} aria-hidden="true" />
              <strong>{t("allExamTracks")}</strong>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="today-row today-row-link" href="/questions" data-tone="practice">
              <ClipboardList size={18} aria-hidden="true" />
              <div><strong>{t("drillQuestions")}</strong><p>{t("todayPracticeDetail")}</p></div>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        </div>
        <div className="today-agenda">
          <section data-tone="plan" className={tasks.length ? "" : "plan-empty"}>
            {tasks.length > 0 && <h2><CalendarDays size={17} aria-hidden="true" />{t("todayTasks")}</h2>}
            {tasks.length ? <ul className="exam-task-list">{tasks.map(task => {
              const taskHref = task.activity && activityHref(task.activity);
              return <li key={task.id}>
                <label><input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} /><span>{task.title}</span></label>
                <div className="exam-domain-actions"><small>{task.minutes} {t("minute")}</small>
                  {taskHref && <Link className="text-link" href={taskHref} aria-label={t("open") + " · " + task.title}>{t("open")}</Link>}
                </div>
              </li>;
            })}</ul> : null}
            <div className="exam-actions">
              <Link className="text-link today-text-action" href="/planner">
                {t("openPlan")}<ArrowRight size={15} aria-hidden="true" />
              </Link>
              {!tasks.length && <Link className="text-link today-text-action" href="/planner?new=1">{t("todayAddTask")}</Link>}
            </div>
          </section>
          {due.length > 0 && <section data-tone="results">
            <h2><RotateCcw size={17} aria-hidden="true" />{t("due")}</h2>
            <ul className="exam-review-list">{due.slice(0, 3).map(item => <li key={item.id}><Link href={item.href}>{item.title}</Link></li>)}</ul>
            <Link className="text-link today-text-action" href="/workspace/review">{t("review")}<ArrowRight size={15} aria-hidden="true" /></Link>
          </section>}
        </div>
      </div>
    </div>
  );
}

export function PathPage() {
  const { t, locale } = useExamText();
  return (
    <div className="exam-page">
      <PageTitle title={t("prep")}>{localize(["Попробуй первые уроки. У каждого курса свой прогресс.", "Алғашқы сабақтарды көр. Әр курстың нәтижесі бөлек сақталады.", "Try the first lessons. Each course tracks your progress separately."], locale)}</PageTitle>
      <ExamCovers />
    </div>
  );
}

export function ExamTrackPage({ track }: { track: TrackId }) {
  const { progress } = useProgress();
  const { t, trackName, locale } = useExamText();
  const exam = progress.examPreparation;
  const goal = exam.goals[track];
  const config = examTracks[track];
  const { checked } = trackPractice(exam, track);
  const schoolDomains = config.domains.filter(domain => domain.schoolLessonId);
  return (
    <div className="exam-page">
      <header className={route.header} data-sat={track === "sat-math"}>
        <Link className="text-link" href="/preparation">← {t("allExamTracks")}</Link>
        <div className={route.banner}>
          <ExamLandscape sat={track === "sat-math"} />
          <div>
            <h1>{trackName(track)}</h1>
            <div className={route.shortcuts}>
              <Link href={"/setup?track=" + track}>{goal?.target != null
                ? t("target") + " " + goal.target + "/" + config.target.max
                : t(goal ? "edit" : "addGoal")}</Link>
              <Link href={"/questions?track=" + track}>{t("drillQuestions")} <ArrowRight size={15} aria-hidden="true"/></Link>
            </div>
          </div>
        </div>
      </header>
      <ExamRoute key={track} track={track} />
      {track === "unt-profile" && <Link className={route.extra} href={untProgressionPracticePath}>
        <BookOpen size={18} aria-hidden="true"/>
        <span>{localize(["Практика по прогрессиям", "Прогрессиялар бойынша жаттығу", "Practice on progressions"], locale)}
          <small>{localize(["8 задач с разборами", "Орыс тілінде түсіндірілген 8 есеп", "8 questions with explanations in Russian"], locale)}</small>
        </span>
        <ArrowRight size={17} aria-hidden="true"/>
      </Link>}
      <details className={route.scope}>
        <summary>{localize(["Что входит в экзамен", "Емтихан мазмұны", "What the exam covers"],locale)} <ChevronDown size={16} aria-hidden="true"/></summary>
        <p>{localize(scope[track], locale)}</p>
        <a className="exam-source" href={config.source}>{t("official")} <ExternalLink size={14} aria-hidden="true" /></a>
      </details>
      <details className="exam-panel exam-disclosure exam-track-extras">
        <summary>{t("examTrackExtras")}</summary>
        {goal && <GoalSummary goal={goal} track={track} />}
        <div className="exam-actions">
          <Action href={"/setup?track=" + track}>{t(goal ? "edit" : "addGoal")}</Action>
          <Action href="/planner">{t("scheduleTab")}</Action>
          <Action href={sampleHref(track)}>{t("sampleAvailable")}</Action>
          {checked.length > 0 && <Action href={sampleHref(track) + "&review=1"}>{t("reviewSample")}</Action>}
          <Action href="/mock-exams">{t("mock")}</Action>
        </div>
        {schoolDomains.length > 0 && <details className="exam-disclosure">
          <summary>{t("school")}</summary>
          {locale !== "ru" && <p>{t("schoolLanguage")}</p>}
          <ul className="exam-domain-list">{schoolDomains.map(domain => <li key={domain.id}>
            <Link href={"/learn/" + domain.schoolLessonId}>{localize(domain.name, locale)}</Link>
          </li>)}</ul>
        </details>}
      </details>
    </div>
  );
}

export function DemoPage({ requested, review, questionId }: { requested?: TrackId; review: boolean; questionId?: string }) {
  const { t, trackName } = useExamText();
  const track = requested ?? samples.find(sample => sample.id === questionId)?.track;
  if (!track) return (
    <div className="exam-page">
      <PageTitle title={t("examSampleExtra")}>{t("demoIntro")}</PageTitle>
      <SampleTracks />
    </div>
  );

  return (
    <div className="exam-page">
      <PageTitle title={t("examSampleExtra")}>{trackName(track)}</PageTitle>
      <DemoTrack key={track} track={track} review={review} questionId={questionId} />
      <div className="exam-actions">
        <Action href={examHref(track)}>{t("examQuickCancel")}</Action>
        <Action href="/demo">{t("allExamTracks")}</Action>
      </div>
      <p className="exam-muted">{t("demoIntro")}</p>
    </div>
  );
}

function DemoTrack({ track, review, questionId }: { track: TrackId; review: boolean; questionId?: string }) {
  const { progress } = useProgress();
  const { t } = useExamText();
  const { goals, answers } = progress.examPreparation;
  const { questions } = trackPractice(progress.examPreparation, track);
  const [index, setIndex] = useState(() => {
    const selected = questions.findIndex(item => item.id === questionId);
    return selected >= 0 ? selected : Math.max(0, questions.findIndex(item => (answers[item.id] !== undefined) === review));
  });
  const [language, setLanguage] = useState<Locale>(goals[track]?.language ?? examTracks[track].languages[0]);
  const question = questions[index];
  return (
    <section className="exam-panel exam-demo">
      <div className="exam-demo-tools">
        <nav className="exam-question-nav" aria-label={t("demo")}>
          {questions.map((sample, i) => <button type="button" className="button secondary" aria-current={i === index ? "step" : undefined}
            aria-label={t("question") + " " + (i + 1) + (answers[sample.id] === undefined ? "" : " · " + t("recorded"))}
            key={sample.id} onClick={() => setIndex(i)}>{i + 1}{answers[sample.id] !== undefined && <Check size={14} aria-hidden="true" />}</button>)}
        </nav>
        {examTracks[track].languages.length > 1 && <label className="exam-demo-language">{t("itemLanguage")}
          <select value={language} onChange={event => setLanguage(event.target.value as Locale)}>
            {examTracks[track].languages.map(id => <option key={id} lang={id} value={id}>{languageNames[id]}</option>)}
          </select>
        </label>}
      </div>
      <DemoQuestion key={question.id} sample={question} language={language} next={index + 1 < questions.length ? () => setIndex(index + 1) : undefined} />
    </section>
  );
}

function DemoQuestion({ sample, language, next }: { sample: typeof samples[number]; language: Locale; next?: () => void }) {
  const { progress, updateExam } = useProgress();
  const { locale, t } = useExamText();
  const saved = progress.examPreparation.answers[sample.id];
  const checked = saved !== undefined;
  const correct = checked && sampleResult(sample, saved);
  function check(submitted: string, result: boolean) {
    updateExam(exam => ({ ...exam, answers: { ...exam.answers, [sample.id]: submitted } }));
    playSound(result ? "correct" : "incorrect", !progress.soundMuted, progress.soundVolume);
  }

  return (
    <>
      <h2 lang={language}>{sample.prompt[language]}</h2>
      {sample.formula && <div className="exam-formula"><Formula value={sample.formula} /></div>}
      {checked ? <div className="exam-feedback" data-correct={Boolean(correct)}>
        <p role="status"><strong>{t(correct ? "correct" : "incorrect")}</strong> · {t("answer")} <bdi>{saved}</bdi></p>
        <h3>{t("worked")}</h3><p>{localize(sample.worked, locale)}</p>
        {next ? <button type="button" className="button" onClick={next}>{t("another")}<ArrowRight size={16} aria-hidden="true" /></button>
          : <Action href="/progress">{t("seeResults")}</Action>}
      </div> : <ExamQuestionForm question={sample} onAnswer={check} />}
      {!checked && <details className="exam-disclosure exam-hint"><summary>{t("hint")}</summary><p>{localize(sample.hint, locale)}</p></details>}
      <PracticeScratchpad questionId={"exam:" + sample.id} />
    </>
  );
}

export function MockExamsPage() {
  const { t } = useExamText();
  return <div className="exam-page">
    <PageTitle title={t("mock")}>{t("mockBody")}</PageTitle>
    <section className="exam-panel">
      <h2>{t("noMock")}</h2>
      <ul className="exam-domain-list">
        <li><strong>SAT · Bluebook</strong><a href={examTracks["sat-math"].practiceSource}>{t("officialPractice")}<ExternalLink size={14} aria-hidden="true" /></a></li>
        <li><strong>{t("unt")}</strong><a href={examTracks["unt-profile"].practiceSource}>{t("officialMockInfo")}<ExternalLink size={14} aria-hidden="true" /></a></li>
      </ul>
      <p>{t("externalResults")}</p>
    </section>
  </div>;
}

export function ExamProgressPage() {
  const { progress } = useProgress();
  const { t, trackName, locale } = useExamText();
  const { answers } = progress.examPreparation;
  const sets=practiceHistory(progress.examPreparation);
  const {name:practiceName,l}=usePracticeText();
  const [now]=useState(()=>Date.now());
  const runs = latestRuns(progress.examPreparation);
  const tracks = trackIds.filter(id => trackPractice(progress.examPreparation, id).checked.length > 0);
  const lessons = trackIds.flatMap(id => examTrackTopics(progress.examPreparation, id))
    .filter(({ status, skipped, topic }) => status.answered > 0 || skipped || topicEvidence(progress.examPreparation,topic).verified);
  return <div className="exam-page">
    <PageTitle title={t("progress")}>{t("sampleProgressHelp")}</PageTitle>
    {(runs.length > 0 || sets.length>0) && <section className="exam-panel"><h2>{t("practiceHistory")}</h2>
      <ul className="exam-result-list">{sets.map(r=>{
        const score=result(r),done=endTime(r,now);
        return <li key={r.id}><h3>{practiceName(r.direction)} · {new Date(r.started).toLocaleDateString(locale)}</h3>
          <div className="run-progress"><span>{done ? score.percent===null?l("Без ответов","Жауап жоқ","No answers"):
            l("Самостоятельно","Өз бетімше","Independent")+" · "+score.solo+"/"+score.total+" · "+score.percent+"%"
            :t("ongoing")+" · "+t("question")+" "+r.items.length+"/"+(r.length||"∞")}</span>
          <Link className="button secondary" href={practiceHref(r.id)}>{done?t("reviewSample"):t("resumeRound")} →</Link></div>
        </li>;
      })}{runs.map(run => {
        const responses = Object.entries(run.answers);
        const cursor = resumeIndex(run);
        const pending = cursor < run.order.length;
        const topic = examTopics[run.track].find(entry => entry.id === run.topic);
        const drill = run.kind === "drill" ? drillScore(run) : undefined;
        const score = drill?.correct ?? responses.filter(([id,a]) => trainingResult(run,id,a.last)).length;
        return <li key={run.id}><h3>{trackName(run.track)} · {run.kind === "progressions" ? t("progressing") : topic ? localize(topic.title,locale) : t("drillMixed")}</h3>
          {!responses.length && !pending ? <p>{t("drillSkipped")} · {run.order.length}</p> : pending ? <div className="run-progress">
            <span>{t("ongoing")} · {t("question")} {cursor+1}/{run.order.length}</span>
            <Link className="button secondary" href={runHref(run)}>{t("resumeRound")} →</Link>
          </div> : <p>{new Intl.DateTimeFormat(locale,{day:"numeric",month:"short"}).format(run.started)} · {t("correctCount")} {score}/{run.order.length}{drill && ` · ${drill.percent}%`}</p>}
          {responses.length > 0 && <details><summary>{t("reviewSample")}</summary><ol>{run.order.map((id, i) => {
            const a = run.answers[id];
            if (!a) return null;
            const q = run.kind === "drill" ? resolveDrill(run.track,run.topic,id) : undefined;
            const task = untProgressionTasks.find(item=>item.id===id);
            const title = q?.kind === "lesson" ? localize(q.question.prompt,locale) : q?.kind === "sample" ? localize(q.question.title,locale) : task?.prompt;
            const display = (s:string) => run.kind === "progressions" && task ? s.split(",").map(n=>task.options[Number(n)]).join(" · ") : s;
            const status = !trainingResult(run,id,a.last) ? "incorrect" : !trainingResult(run,id,a.first) ? "corrected" : a.helped ? "withHelp" : "firstTry";
            return <li key={id} value={i+1}>{title}{q?.question.formula && <Formula value={q.question.formula} />}
              <p>{t(status)}{status === "corrected" && a.helped && " · " + t("withHelp")} · {display(a.first)}{a.last !== a.first && " → " + display(a.last)}</p></li>;
          })}</ol></details>}</li>;
      })}</ul></section>}
    {(lessons.length > 0 || (!sets.length && !runs.length && !tracks.length)) && <section className="exam-panel">
      <h2>{t("examLessons")}</h2>
      {lessons.length > 0 && <details className="skill-help"><summary>{t("skillHelp")}</summary><p>{t("skillRule")}</p></details>}
      {lessons.length ? <ul className="exam-result-list">{lessons.map(entry => {
        const evidence = topicEvidence(progress.examPreparation,entry.topic);
        return (
        <li key={entry.topic.id}><h3>{trackName(entry.topic.track)} · {localize(entry.topic.title, locale)}</h3>
          {(entry.status.complete || evidence.verified) && <p className="skill-state" data-weak={evidence.needsWork}>
            {entry.status.complete && t("examTopicDone")+" · "}{t(evidence.label)}
          </p>}
          {entry.skipped && <p className="exam-muted">{t("examTopicSkipped")}</p>}
          {entry.status.answered > 0 && <dl className="exam-facts">
            {!entry.status.complete && <div><dt>{t("checkedCount")}</dt><dd>{entry.status.answered}/{entry.status.total}</dd></div>}
            {entry.status.answeredChecks > 0 && <div><dt>{t("examLessonCheck")}</dt>
              <dd>{entry.status.correctChecks}/{entry.status.answeredChecks}</dd></div>}
          </dl>}
          {entry.status.complete && entry.status.correctChecks < entry.status.answeredChecks &&
            <div><p>{t("repairProgress")} {(entry.status.answeredChecks - entry.status.correctChecks) -
                linearReview(progress.examPreparation, todayKey(),entry.topic).filter(item => item.round === 0).length}/{
                (entry.status.answeredChecks - entry.status.correctChecks)}</p>
              {linearReview(progress.examPreparation,todayKey(),entry.topic).length > 0 &&
                <Action href={reviewHref(entry.topic.track,entry.topic)}>{t("review")}</Action>}</div>}
          {evidence.pending && <Action href={evidence.practice} primary>{t(evidence.pending ? "resumeRound" : "fixTopic")}</Action>}
          <Link className="text-link result-open" href={examTopicHref(entry.topic)}>{t(examTopicCta(entry, progress.lessonPositions))} →</Link>
        </li>
      );})}</ul> : <>{!tracks.length && !runs.length && <p>{t("noResults")}</p>}<Action href="/preparation" primary>{t("examLessons")}</Action></>}
    </section>}
    {tracks.length > 0 && <section className="exam-panel">
      <h2>{t("demoResults")}</h2>
      <ul className="exam-result-list">{tracks.map(id => {
        const { checked: attempts } = trackPractice(progress.examPreparation, id);
        return <li key={id}><h3>{trackName(id)}</h3>
          <dl className="exam-facts"><div><dt>{t("checkedCount")}</dt><dd>{attempts.length}</dd></div>
            <div><dt>{t("correctCount")}</dt><dd>{attempts.filter(sample => sampleResult(sample, answers[sample.id])).length}</dd></div></dl>
          <Action href={sampleHref(id) + "&review=1"}>{t("reviewSample")}</Action>
        </li>;
      })}</ul>
    </section>}
    <section className="exam-panel exam-horizontal">
      <div><h2>{t("schoolProgress")}</h2><p>{t("schoolLanguage")}</p></div>
      <Action href="/analytics">{t("schoolProgress")}</Action>
    </section>
    <p className="exam-muted">{t("externalResults")}</p>
  </div>;
}
