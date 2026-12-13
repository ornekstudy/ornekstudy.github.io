"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, BookOpen, Check, ChevronRight, Clock3, CornerDownRight, GraduationCap, Lightbulb, ListOrdered, Pencil, RotateCcw, Shapes, SquareRadical } from "lucide-react";
import { BrandImage } from "./brand-image";
import { LocaleControl, useExamText } from "./exam-locale";
import { useProgress } from "@/lib/progress";
import { hasStudyData } from "@/lib/progress-data";
import { accountEntry } from "@/lib/study-entry";
import { localize, type Localized } from "@/lib/exams";
import { examTopics, examTopicHref } from "@/lib/exam-lessons";

const copy = {
  title: ["Подготовка к", "ҰБТ мен SAT Math", "Prepare for"],
  exams: ["ЕНТ и SAT Math", "емтихандарына дайындық", "UNT and SAT Math"],
  sub: ["Выбери экзамен, открой первую тему и решай задачи. Если застрянешь, посмотри подсказку и попробуй ещё раз.", "Емтиханды таңдап, бірінші тақырыпты аш та, есеп шығар. Қиналсаң, көмекке жүгініп, қайта байқап көр.", "Choose an exam, open the first topic and work through a problem. If you get stuck, use a hint and try again."],
  join: ["Создать аккаунт", "Аккаунт ашу", "Create an account"],
  resume: ["Продолжить занятия", "Оқуды жалғастыру", "Continue studying"],
  guestNote: ["Гостевой прогресс хранится в этом браузере. Позже его можно перенести в аккаунт.", "Қонақ ретінде оқығандағы нәтижелерің осы браузерде сақталады. Кейін оларды аккаунтыңа көшіре аласың.", "Guest progress is saved in this browser. You can bring it into your account later."],
  explore: ["Посмотреть занятие", "Сабақты көру", "See a lesson"],
  first: ["Первый урок", "Бірінші сабақ", "First lesson"],
  next: ["Дальше", "Келесі", "Up next"],
  story: ["А если я ошибусь?", "Қателессем ше?", "What if I get it wrong?"],
  prompt: ["Найди значение x", "x мәнін тап", "Find the value of x"],
  try: ["Первая попытка", "Бірінші әрекет", "First attempt"],
  tryBody: ["Вычитаем 5 из обеих частей и получаем 16. Можно ли уже записать это число в ответ?", "Екі жақтан да 5-ті азайтсақ, 16 шығады. Осы санды бірден жауапқа жазуға бола ма?", "Subtract 5 from both sides and you get 16. Is that the value you should enter?"],
  hint: ["Разберём ошибку", "Қатені талдайық", "Find the missing step"],
  hintBody: ["Смотрим, что осталось слева. Число 16 нашли верно, но это значение двух иксов.", "Сол жақта не қалғанын қара. 16 саны дұрыс шықты, бірақ бұл екі икстің мәні.", "Look at the left side. The 16 is right, but it’s the value of two lots of x."],
  hintText: ["Ты нашёл 2x. Раздели обе части на 2, чтобы найти x.", "Сен 2x мәнін таптың. x мәнін табу үшін екі жақты 2-ге бөл.", "You found 2x. Divide both sides by 2 to find x."],
  fix: ["Исправим ответ", "Жауапты түзетейік", "Try the answer again"],
  fixBody: ["Делим 16 на 2 и вводим 8. Подстановка в исходное уравнение показывает, почему ответ подходит.", "16-ны 2-ге бөліп, 8-ді енгіземіз. Оны бастапқы теңдеуге қойып тексереміз.", "Divide 16 by 2 and enter 8. Substitute it back into the original equation to see why it works."],
  example: ["Пример занятия", "Сабақ үлгісі", "Lesson preview"],
  tracks: ["С чего начнёшь?", "Неден бастайсың?", "Where will you start?"],
  untBody: ["Математическая грамотность и профильная математика", "Математикалық сауаттылық және бейіндік математика", "Mathematical literacy and advanced mathematics"],
  satBody: ["Алгебра и задачи на английском", "Алгебра және ағылшын тіліндегі есептер", "Algebra and questions in English"],
  school: ["Школьная математика", "Мектеп математикасы", "School mathematics"],
  schoolBody: ["Уроки и задачи по темам", "Тақырыптар бойынша сабақтар мен есептер", "Lessons and practice by topic"],
} as const satisfies Record<string, Localized>;

function useWords() {
  const { locale } = useExamText();
  return (key: keyof typeof copy) => localize(copy[key], locale);
}

function IntroHeader({ destination = "/today" }: { destination?: string }) {
  const { t } = useExamText();
  return <header className="intro-nav">
    <Link href="/" prefetch={false} aria-label="Ornek Study"><BrandImage variant="wordmark" /></Link>
    <div><LocaleControl /><Link className="intro-login" prefetch={false} href={accountEntry(destination)}>{t("signIn")} <ArrowRight size={16} /></Link></div>
  </header>;
}

function CoursePreview() {
  const { t, locale } = useExamText();
  const w = useWords();
  const [track, setTrack] = useState<"unt-profile" | "sat-math">("sat-math");
  const [first, ...following] = examTopics[track];
  return <div className="intro-blueprint">
    <div className="intro-course">
      <div className="course-top"><ListOrdered size={18}/><strong>{t("prep")}</strong></div>
      <div className="course-content">
        <div className="course-switch" role="group" aria-label={t("prep")}>
          <button aria-pressed={track === "unt-profile"} onClick={() => setTrack("unt-profile")}>{t("unt")}</button>
          <button aria-pressed={track === "sat-math"} onClick={() => setTrack("sat-math")}>SAT Math</button>
        </div>
        <div className="course-route" key={track}>
          <Link className="course-first" href={examTopicHref(first)}>
            <span className="course-meta"><BookOpen size={15}/> {w("first")} <span><Clock3 size={13}/> {first.minutes} {t("minute")}</span></span>
            <strong>{localize(first.title, locale)}</strong><ArrowRight size={20}/>
          </Link>
          <div className="course-next">{w("next")}</div>
          {following.map(topic => <Link className="course-row" prefetch={false} key={topic.id} href={examTopicHref(topic)}><span>{localize(topic.title, locale)}</span><ChevronRight size={15}/></Link>)}
        </div>
      </div>
    </div>
  </div>;
}

const stages = [
  { title: "try", body: "tryBody", icon: Pencil },
  { title: "hint", body: "hintBody", icon: Lightbulb },
  { title: "fix", body: "fixBody", icon: RotateCcw },
] as const;

function LessonFrame({ step }: { step: number }) {
  const w = useWords();
  const { t, locale } = useExamText();
  const topic = examTopics["sat-math"][0];
  const question = topic.quickCheck[0];
  return <div className="lesson-frame" data-scene={step}>
    <div className="frame-bar"><BookOpen size={16}/><strong>SAT Math</strong><ChevronRight size={13}/>{localize(topic.title, locale)}</div>
    <div className="frame-main">
      <div className="frame-prompt">{w("prompt")}</div>
      <div className="frame-equation">{question.formula?.replace(/([+=])/g, " $1 ")}</div>
      <div className="frame-work" key={step}>
        {step === 1 ? <>
          <p className="frame-label"><Pencil size={14}/> {t("scratchpad")}</p>
          <div className="frame-ink">2x = 21 − 5 = 16</div>
          <div className="frame-feedback frame-hint"><Lightbulb size={19}/><div><strong>{t("hint")}</strong><p>{w("hintText")}</p></div></div>
        </> : <>
          <p className="frame-label">{t("answer")}</p>
          <div className="frame-answer"><span>x =</span> <strong>{step === 0 ? 16 : question.answer}</strong></div>
          <div className={"frame-feedback " + (step === 0 ? "frame-wrong" : "frame-right")}>{step === 0 ? <RotateCcw size={17}/> : <Check size={18}/>}
            <strong>{t(step === 0 ? "incorrect" : "correct")}</strong>{step === 2 && <span>2 × 8 + 5 = 21</span>}
          </div>
        </>}
      </div>
    </div>
  </div>;
}

function LessonStory() {
  const w = useWords();
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const chapters = section.current?.querySelectorAll<HTMLElement>(".intro-chapter");
    if (!chapters?.length) return;
    let frame = 0;
    function measure() {
      frame = 0;
      let current = 0;
      chapters?.forEach((chapter, i) => {
        if (chapter.getBoundingClientRect().top <= window.innerHeight * 0.52) current = i;
      });
      setActive(current);
    }
    function queueMeasure() { if (!frame) frame = requestAnimationFrame(measure); }
    queueMeasure();
    window.addEventListener("scroll", queueMeasure, { passive: true });
    window.addEventListener("resize", queueMeasure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queueMeasure);
      window.removeEventListener("resize", queueMeasure);
    };
  }, []);
  return <section className="intro-story" id="lesson-story" ref={section}>
    <div className="story-title"><span>{w("example")} · SAT Math</span><h2>{w("story")}</h2></div>
    <div className="story-layout">
      <div className="story-chapters">{stages.map(({ title, body, icon: Icon }, i) =>
        <article className="intro-chapter" data-reveal data-active={active === i} key={title}>
          <span className="chapter-icon"><Icon size={20}/></span><h3>{w(title)}</h3><p>{w(body)}</p>
          <div className="chapter-mobile"><LessonFrame step={i}/></div>
        </article>
      )}</div>
      <div className="story-screen"><LessonFrame step={active}/></div>
    </div>
  </section>;
}

export function StudyIntro() {
  const { progress } = useProgress();
  const { t } = useExamText();
  const w = useWords();
  const page = useRef<HTMLDivElement>(null);
  const returning = hasStudyData(progress);
  useEffect(() => {
    const elements = page.current?.querySelectorAll("[data-reveal]");
    if (!elements || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("intro-seen");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.1 });
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  const options = [
    { title:t("unt"), body:w("untBody"), href:"/preparation", icon:GraduationCap },
    { title:"SAT Math", body:w("satBody"), href:"/preparation/sat-math", icon:SquareRadical },
    { title:w("school"), body:w("schoolBody"), href:"/learn", icon:Shapes },
  ];
  return <div className="study-intro" ref={page}>
    <IntroHeader />
    <main className="intro-main">
      <section className="intro-hero">
        <div className="intro-lead"><h1>{w("title")} <span>{w("exams")}</span></h1>
          <p>{w("sub")}</p>
          <div className="intro-actions">
            <Link className="intro-cta" href={returning ? "/today" : accountEntry("/today", true)}>{w(returning ? "resume" : "join")} <ArrowRight size={17}/></Link>
            <Link className="intro-guest-link" href={returning ? accountEntry("/today") : "/today"}>{t(returning ? "signIn" : "studyAsGuest")}</Link>
          </div>
          <p className="intro-guest-note">{w("guestNote")}</p>
          <a className="intro-explore" href="#lesson-story">{w("explore")} <ArrowDown size={15}/></a>
        </div>
        <CoursePreview/>
      </section>
      <LessonStory/>
      <section className="intro-tracks"><h2>{w("tracks")}</h2>
        <div className="intro-paths">{options.map(({ title, body, href, icon: Icon }) => <Link key={href} href={href} data-reveal>
          <span className="path-icon"><Icon size={22}/></span><strong>{title}</strong><p>{body}</p><CornerDownRight size={18}/></Link>)}</div>
      </section>
    </main><footer className="intro-footer"><BrandImage variant="lockup" /><Link href={accountEntry("/today")}>{t("signIn")} →</Link></footer>
  </div>;
}

