import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { courseSize } from "@/lib/course-counts";
import { examProgram } from "@/lib/exam-program";
import { todayKey } from "@/lib/dates";
import { examTracks, localize, type TrackId } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { useExamText } from "./exam-locale";
import css from "./exam-route.module.css";

function Astana() {
  return <>
    <circle cx="412" cy="86" r="68" fill="#ffdfa0" />
    <path d="M100 180 214 112 246 128 305 83 350 115 425 74 462 101 505 70 550 89V200H100Z" fill="#a6d6ce"/>
    <path d="m267 112 38-29 40 29-31-14-3 9-11-8zM383 97l42-23 30 22-26-10-7 5-5-6Z" fill="#effaf4"/>
    <path d="M0 183Q142 164 229 131T369 119Q439 127 520 97V196H0Z" fill="#6bb5b3"/>
    <g fill="#318c93">
      <path d="M196 167v-9l46-34 38 24v19Z"/><path d="m222 154 21-22 20 22Z" fill="#c3e9dc"/>
      <path d="M270 165q15-44 27-51l1 51Zm34 0v-42l11-3v45Zm92-4v-42l18 4v38Zm25 0v-53l14-9v62Zm23 0v-44l22-6v50Z"/>
    </g>
    <g stroke="#176a75" fill="none" strokeLinejoin="round">
      <path d="M330 155Q354 114 318 44L345 67 372 44Q336 114 360 155Z" fill="#edfaf2" strokeWidth="2"/>
      <path d="M325 55 354 150M334 61 348 152M345 65V150M356 61 342 152M365 55 336 150M345 80 318 44M345 80 372 44" strokeWidth="1.4"/>
      <circle cx="345" cy="42" r="23" fill="#ecad47" stroke="#fff0bf" strokeWidth="2"/>
      <path d="M326 41Q331 22 351 23Q337 30 341 53Z" fill="#ffdb84" stroke="none"/>
      <path d="M319 46Q345 88 371 46M327 60Q345 106 363 60M333 77H357M338 104H352" strokeWidth="1.8"/>
      <path d="M318 156 330 145H360L372 156" fill="#176a75"/>
    </g>
    <path d="M0 196Q162 124 288 147T520 132V200H0Z" fill="#28828a"/>
    <path d="M78 192Q197 181 298 166T520 154V198H78Z" fill="#135e6f"/>
    <path d="M200 192Q211 173 307 167T367 149Q409 157 334 170T289 192Z" fill="#fce1a1"/>
    <path d="M225 60Q283 17 345 42T500 114" stroke="#176a75" strokeDasharray="4 6" strokeWidth="1.4" fill="none" opacity=".7"/>
    <circle cx="245" cy="48" r="4" fill="#176a75"/>
  </>;
}

function Campus() {
  return <>
    <circle cx="365" cy="94" r="77" fill="#fbc4a3"/>
    <path d="M0 191Q138 152 231 138T379 118Q455 112 520 73V200H0Z" fill="#b1bce9"/>
    <g fill="#899bdb">
      <path d="M217 174v-49l37-22 36 22v49Zm214-5v-59l54-24 47 24v59Z"/>
      {[268,291,446,473,505].map((x,i) => <ellipse key={x} cx={x} cy={128-i*3} rx="14" ry={29+i*5} />)}
    </g>
    <g fill="#475eaa">
      <path d="M277 157V97H475V157Z"/>
      <path d="M325 93V76H427V93Z" fill="#fff2dc"/>
      <path d="M325 77Q326 44 368 31V21H384V31Q426 44 427 77Z" />
      <path d="M376 11V25M366 29H386M320 78H432" fill="none" stroke="#34498c" strokeWidth="3"/>
      <path d="M374 32Q349 49 349 75H330Q336 44 374 32M378 33Q401 49 401 75H392Q390 49 378 33" fill="#8da2e4"/>
      {Array.from({length:9},(_,i)=><rect key={i} x={332+i*10} y="81" width="4" height="9" rx="2"/>)}
      <path d="M266 111 376 79 486 111Z" fill="#fcf0da" stroke="#425595" strokeWidth="3"/>
      <path d="M309 105 376 86 443 105Z"/>
      <circle cx="376" cy="97" r="5" fill="#fff0d9" />
      {Array.from({length:8},(_,i)=><path key={i} transform={"translate("+(281+i*25)+",114)"} d="M0 0H15V5H12V37H15V41H0V37H3V5H0Z" fill="#fff3e1"/>)}
      <path d="M274 158H478M269 164H483M264 170H488" strokeWidth="4" stroke="#324682"/>
    </g>
    <path d="M0 193Q162 163 219 164T375 177Q473 174 520 138V192Z" fill="#566dbb"/>
    <path d="M130 193Q185 158 226 158T355 193M391 193Q479 156 520 161V193Z" fill="#324682"/>
    <path d="M248 82Q334 -11 480 68" fill="none" stroke="#425595" strokeDasharray="4 6" strokeWidth="1.4"/>
    <circle cx="272" cy="60" r="4" fill="#425595"/>
    <circle cx="479" cy="67" r="4" fill="#425595"/>
  </>;
}

export function ExamLandscape({ sat }: { sat: boolean }) {
  return <svg className={css.art} viewBox="0 0 520 192" aria-hidden="true" focusable="false">
    {sat ? <Campus /> : <Astana />}
  </svg>;
}

function CourseLink({ track }: { track: TrackId }) {
  const { progress } = useProgress();
  const { locale, trackName, t } = useExamText();
  const {chapters, total, completed:done, skipped} = examProgram(progress.examPreparation, track, progress.lessonPositions, todayKey());
  const goal = progress.examPreparation.goals[track]?.target;
  const sat = track === "sat-math";
  const title = sat ? "Algebra · Advanced Math" : trackName(track).split(" · ").at(-1);
  return <Link className={css.course} href={"/preparation/" + track} prefetch={false}>
    <span>
      <span className={css.sr}>{sat ? "SAT Math" : t("unt")} · </span>
      <strong>{title}</strong>
      {sat && <span className={css.syllabus}>{localize(["Уравнения, неравенства и графики", "Теңдеулер, теңсіздіктер мен графиктер", "Equations, inequalities and graphs"], locale)}</span>}
      <small>{courseSize(chapters.length,total,locale)}
        {done>0 && " · "+localize(["Пройдено","Аяқталды","Completed"],locale)+" "+done+"/"+total}
        {skipped > 0 && " · " + localize(["Пропущено", "Өткізілді", "Skipped"], locale) + " " + skipped}
        {goal != null && " · " + t("target") + " " + goal + "/" + examTracks[track].target.max}
      </small>
    </span>
    <ArrowRight size={18} aria-hidden="true"/>
  </Link>;
}

export function ExamCovers() {
  const { locale, t } = useExamText();
  return <div className={css.covers}>
    {[false,true].map(sat => <section key={String(sat)} className={css.cover} data-sat={sat}>
      <div className={css.scene}>
        <ExamLandscape sat={sat}/>
        <h2>{sat ? "SAT Math" : t("unt")}</h2>
        <p>{sat ? localize(["Задачи на английском", "Есептер ағылшын тілінде", "Questions in English"], locale)
          : localize(["Два направления", "Екі бағыт", "Two tracks"], locale)}</p>
      </div>
      {sat ? <CourseLink track="sat-math" /> : <><CourseLink track="unt-profile"/><CourseLink track="unt-literacy"/></>}
    </section>)}
  </div>;
}
