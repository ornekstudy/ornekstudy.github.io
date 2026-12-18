import { ChapterArt } from "./chapter-art";

export function CourseArt({ id }: { id: string }) {
  if (id === "combinatorics" || id === "progressions") return <ChapterArt sequence={id === "progressions"} />;
  const dot = (x: number, y: number, r = 4) => <circle key={x + ":" + y} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />;
  const circle = id === "angles" || id === "remainders";
  return <svg viewBox="0 0 120 72" width="100" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    {id==="solid"?<>
      <path d="M16 23H78V63H16ZM16 23L42 7H104V47L78 63M78 23L104 7" fill="currentColor" fillOpacity=".07"/>
      <path d="M16 63L42 47H104M42 47V7" strokeDasharray="4 5" opacity=".55"/>
      <path d="M16 63L104 7"/>{dot(16,63)}{dot(104,7)}
    </>:id==="cone"?<>
      <ellipse cx="60" cy="55" rx="38" ry="10"/>
      <path d="M22 55L60 5L98 55" />
      <path d="M60 5V55H98" strokeDasharray="4 4"/>
      <ellipse cx="60" cy="35" rx="23" ry="6" fill="currentColor" fillOpacity=".2"/>
    </>:id==="inscribed"?<>
      <circle cx="60" cy="36" r="30" strokeOpacity=".55"/>
      <path d="M30 36L78 12L84 54Z" fill="currentColor" fillOpacity=".12" strokeLinejoin="round"/>
      <path d="M30 36H60L78 12" strokeDasharray="3 4"/>
      <path d="M78 12L76 21M78 12L69 14"/>
      {dot(60,36,3)}
    </>:id==="pairs"?<>
      <circle cx="43" cy="36" r="30" fill="currentColor" fillOpacity=".12"/>
      <circle cx="77" cy="36" r="30" fill="currentColor" fillOpacity=".12"/>{dot(60,11)}{dot(60,61)}
    </>:circle ? <>
      <circle cx="60" cy="36" r="30" strokeOpacity=".55" />
      {id === "angles" ? <>
        <path d="M20 36H100M60 2V70M78 12V36" strokeOpacity=".5" strokeDasharray="3 4"/>
        <path d="M60 36L78 12V36Z" fill="currentColor" fillOpacity=".14" />
        <path d="M70 36A10 10 0 0 0 66 28" />{dot(78,12)}
      </> : Array.from({length: 8}, (_,i) => dot(60+30*Math.cos(i*Math.PI/4),36+30*Math.sin(i*Math.PI/4),i%2 ? 3 : 5))}
    </> : id === "chance" || id === "probability" ? <>
      <g transform="rotate(-12 44 40)"><rect x="20" y="17" width="46" height="46" rx="11" fill="currentColor" fillOpacity=".12"/>
        {dot(32,29)}{dot(54,51)}{dot(43,40)}</g>
      <g transform="rotate(11 82 26)"><rect x="62" y="6" width="40" height="40" rx="9" fill="var(--surface)"/>
        {dot(73,17)}{dot(91,35)}{dot(73,35)}{dot(91,17)}{id === "probability" && dot(82,26)}</g>
    </> : id === "pigeonhole" || id === "sequences" ? [0,1,2,3].map(i =>
      <g key={i}><path d={"M" + (10+i*26) + " 46v16h21V46"} />{Array.from({length: id === "sequences" ? i+1 : i === 2 ? 2 : 1},(_,j)=> dot(20+i*26,51-14*j,5))}</g>
    ) : <>
      <path d="M8 47H114M60 6V67" strokeOpacity=".4" strokeWidth="1.6" strokeDasharray="3 4"/>
      {id === "trigonometry" ? <path d="M5 36Q19 -17 33 36T61 36T89 36T117 36"/> :
        id === "logarithms" ? <path d="M34 65C34 23 50 18 111 8"/> :
        id === "derivative" ? <><path d="M9 59C39 63 52 8 105 13"/><path d="M23 62L94 4" strokeOpacity=".6"/>{dot(57,34)}</> :
        <><path d="M16 8Q60 111 104 8" />
          {id === "systems" ? <><path d="M8 53L113 16" />{dot(36,44)}{dot(98,21)}</> : <>{dot(38,47)}{dot(82,47)}</>}
        </>}
    </>}
  </svg>;
}
