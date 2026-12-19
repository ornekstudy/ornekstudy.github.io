import { CourseArt } from "./course-art";

const shared: Record<string,string> = {
  "sequence-term": "progressions",
  "unt-radical": "logarithms",
  "chart-parts": "pairs",
  "pattern-cycle": "remainders",
  "sat-similar": "angles",
};

function diagram(topic:string) {
  const dot = (x:number,y:number) => <circle key={x} cx={x} cy={y} r="4" fill="currentColor" stroke="none"/>;
  const axes = <path d="M9 49H111M43 6V67" strokeDasharray="3 5" opacity=".42"/>;
  switch (topic) {
    case "quadratic-equations":
      return <>{axes}<path d="M12 13Q60 109 108 13"/><path d="M36 49H84" strokeWidth="5" opacity=".45"/>{dot(36,49)}{dot(84,49)}</>;
    case "quadratic-vertex":
      return <>{axes}<path d="M16 61Q60 -37 104 61"/><path d="M60 12V63" strokeDasharray="4 5"/>{dot(60,12)}</>;
    case "geometric-term":
      return <>{[1,2,4,8].map((n,i)=><g key={n}>{Array.from({length:n},(_,j)=>(
        <circle key={j} cx={18+i*27+(j%2)*10} cy={56-13*Math.floor(j/2)} r="4.6" fill="currentColor" stroke="none"/>
      ))}</g>)}</>;
    case "unt-powers":
      return <>{[0,1,2].map(i=><rect key={i} x={10+35*i} y="22" width="30" height="30" fill="currentColor" fillOpacity=".12" rx="3"/>)}
        <path d="M60 22V52M45 37H75M90 22V52M100 22V52M80 32H110M80 42H110"/></>;
    case "unt-triangle":
      return <><path d="M8 61L79 9L108 61Z" fill="currentColor" fillOpacity=".12"/><path d="M79 9V61h-9v-9h9" strokeDasharray="4 4"/><path d="M34 61Q34 52 29 46"/>{dot(79,9)}</>;
    case "percentages":
      return <><circle cx="59" cy="36" r="28" opacity=".5"/><path d="M59 36V8A28 28 0 0 1 87 36Z" fill="currentColor" fillOpacity=".26"/></>;
    case "arithmetic-mean":
    case "median-range":
      return <>{(topic==="arithmetic-mean"?[16,56,24,48]:[9,22,36,46,57]).map((h,i)=>
        <rect key={i} x={12+i*20} y={65-h} width="13" height={h} rx="3" fill="currentColor" stroke="none"
          opacity={topic==="median-range"&&i===2?1:.45}/>)}
        {topic==="arithmetic-mean" && <path d="M6 29H99" strokeDasharray="4 4"/>}</>;
    case "boundary-length":
      return <><path d="M14 11H106V62H14Z" fill="currentColor" fillOpacity=".09"/>
        <path d="M37 11V62M60 11V62M83 11V62M14 36.5H106" opacity=".4"/><path d="M14 11H106V62" strokeWidth="5"/></>;
    case "linear-equations":
      return <>{axes}<path d="M13 60L105 14M13 14L105 60"/>{dot(59,37)}</>;
    case "linear-functions":
      return <>{axes}<path d="M10 64L110 9"/><path d="M30 53H90V20" strokeDasharray="4 4"/>{dot(30,53)}{dot(90,20)}</>;
    case "linear-models":
      return <><path d="M8 37H112" opacity=".5"/><path d="M49 37H109l-9 -8m9 8l-9 8" strokeWidth="4"/>{dot(49,37)}
        <path d="M21 32v10m56 -10v10m-28 8v7" opacity=".55"/></>;
    case "sat-factors":
      return <>{axes}<path d="M20 9Q60 121 100 9"/>{dot(38.62,49)}{dot(81.38,49)}</>;
    case "sat-rates":
      return <><path d="M14 8V63H109" opacity=".5"/><path d="M14 63L102 8" strokeDasharray="4 4"/>
        {[1,2,3,4].map(i=>dot(14+20*i,63-12.5*i))}</>;
    case "sat-growth":
      return <><path d="M12 63H108M16 9V63" opacity=".45"/><path d="M16 60C62 58 84 50 104 9"/>
        {dot(16,60)}{dot(104,9)}</>;
    default: return axes;
  }
}

export function ExamChapterArt({topic}:{topic:string}) {
  if(shared[topic]) return <CourseArt id={shared[topic]}/>;
  return <svg viewBox="0 0 120 72" fill="none" stroke="currentColor" strokeWidth="2.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{diagram(topic)}</svg>;
}
