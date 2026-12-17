import type {ReactNode} from "react";
import styles from "./lesson-motion.module.css";

export function SeriesFigure({id,i}:{id?:string;i:number}){
  const ink="var(--accent)", soft="var(--accent-soft)";
  const on=i ? 1 : 0.12;
  const end=i===2 ? 1 : 0.12;
  const a=(x:number,y:number,s:string)=><text x={x} y={y} stroke="none" fill="currentColor">{s}</text>;
  let body:ReactNode;
  switch(id){
    case "chart-parts":return <svg className={styles.diagram} viewBox="0 0 300 126" aria-hidden>
      <circle cx="124" cy="61" r="48" fill={soft} stroke={ink}/>
      <circle cx="124" cy="61" r="24" pathLength="360" strokeWidth="48" stroke={ink} fill="none" strokeDasharray="30 330" transform="rotate(-90 124 61)"/>
      {Array.from({length:12},(_,j)=><path key={j} d="M124 61V13" stroke="var(--surface)" opacity={on} transform={"rotate("+30*j+" 124 61)"}/>)}
      {a(213,41,"30°")}<g opacity={on}>{a(213,70,"1 / 12")}</g><g opacity={end}>{a(213,98,"6 / 72")}</g></svg>;
    case "overlap-count":body=<><circle cx="120" cy="62" r="49" fill={soft}/><circle cx="180" cy="62" r="49" fill={soft} fillOpacity=".6"/>
      <g opacity={on}><path fill={ink} fillOpacity=".2" d="M150 23.26A49 49 0 0 1 150 100.74A49 49 0 0 1 150 23.26"/>{a(150,67,"2")}</g>
      <g opacity={end}>{a(103,67,"2")}{a(197,67,"3")}</g></>;break;
    case "chance-complement":case "pattern-cycle":case "packing":{
      const balls=id==="chance-complement",cycle=id==="pattern-cycle",n=balls?5:cycle?13:7;
      body=<>{Array.from({length:n},(_,j)=>{
        const x=150+(j-(n-1)/2)*(cycle?21:34);
        return <g key={j} transform={"translate("+x+" 55)"}>
          <circle r={cycle?8:13} fill={balls?(j<2?"var(--surface)":"currentColor"):cycle?(j%5===2?ink:soft):j===6?ink:soft} stroke={ink}/>
          {!balls&&a(0,36,String(j+1))}
        </g>})}
        {!balls && <g opacity={on}>{[0,1].map(j=><rect key={j} x={cycle?14+j*105:32+j*102} y="31" width={cycle?104:98} height="72" rx="9"/>)}</g>}
        {balls?<g opacity={end}>{a(150,100,"2 / 5")}</g>:<path d={cycle?"M265 19l11 9 11-9":"M241 19l11 9 11-9"} opacity={end}/>}</>;break;
    }
    case "unt-triangle":case "unt-cosine":{
      const acute=id==="unt-triangle",x=acute?199.71:120,y=acute?36:30.06;
      body=<><path d={"M75 108H"+(acute?171:210)+"L"+x+" "+y+"Z"} fill={soft}/>
        {a(acute?132:114,99,acute?"30°":"60°")}
        <path d={"M"+x+" "+y+"V108h-9v-9h9"} strokeDasharray="4 3" opacity={on}/>
        <path d={"M"+x+" "+y+"L"+(acute?171:210)+" 108"} opacity={end} strokeWidth="4"/>
        {a(acute?124:85,49,acute?"6":"2")}{a(acute?124:157,124,acute?"4":"3")}</>;break;
    }
    case "projection":case "sat-right":case "similar-shadows":case "sat-similar":case "cone":{
      const cone=id==="cone",sat=id==="sat-right",x=cone?150:89,w=cone?72:sat?117:128,h=cone?96:sat?78:id==="similar-shadows"?64:96;
      body=<><path d={"M"+x+" "+(110-h)+"V110h"+w+"Z"} fill={soft}/><path d={"M"+x+" 100h10v10"} opacity={on}/>
        {cone&&<><path d="M150 14L78 110H150"/><ellipse cx="150" cy="110" rx="72" ry="12" strokeDasharray="3 4"/></>}
        {id==="projection"&&<>{a(76,19,"A")}{a(76,115,"H")}{a(231,115,"B")}</>}
        {sat&&<>{a(76,72,"2")}{a(141,125,"3")}{a(163,100,"A")}</>}
        {(id==="similar-shadows"||id==="sat-similar")&&<path d={id==="similar-shadows"?"M24 88.67V110H66.67Z":"M15 62V110H79Z"} opacity={on} fill={soft}/>}
        <path d={"M"+x+" "+(110-h)+"V110"} strokeWidth="4" opacity={on}/>
        <path d={"M"+x+" 110h"+w} strokeWidth="4" opacity={end}/></>;break;
    }
    case "plane-vector":case "space-point":case "sat-circle":{
      const circle=id==="sat-circle";
      body=<><path d={circle?"M26 86H274M134 6V120":id==="space-point"?"":"M26 104H274M142 6V120"} stroke="currentColor" opacity=".4"/>
        {circle?<><circle cx="114" cy="56" r="50" fill={soft} fillOpacity=".4"/>
        <path d="M114 86V56H134" strokeDasharray="4 3" opacity={on}/><circle cx="114" cy="56" r="4" fill={ink}/><g opacity={end}>{a(192,61,"(−2; 3)")}</g></>:
        <><path d="M74 84L244 24"/><path d="M74 84H244V24" opacity={on} strokeDasharray="5 4"/><circle cx="74" cy="84" r="3" fill={ink}/><circle cx="244" cy="24" r="3" fill={ink}/>
        {a(62,80,"A")}{a(254,22,"B")}{id==="space-point"?<g opacity={end}><circle cx="159" cy="54" r="5" fill={ink}/>{a(152,40,"M")}</g>:<path d="M228 22L244 24L234 36" opacity={end}/>}</>}
      </>;break;
    }
    case "sphere-cut":case "sector-area":case "circle-angle":{
      const area=id==="sector-area",cut=id==="sphere-cut";
      body=<><circle cx="150" cy="63" r="52" fill={soft}/><circle cx="150" cy="63" r="2" fill={ink}/>
        {cut?<><ellipse cx="150" cy="42.2" rx="47.66" ry="9" fill={ink} fillOpacity=".12" opacity={on}/><path d="M150 63V42.2H197.66Z" opacity={end}/></>:
          <><path d={area?"M150 63V11A52 52 0 0 1 176 17.97Z":"M150 63V11A52 52 0 0 1 166.07 13.55Z"} fill={ink} fillOpacity=".3" opacity={on}/>
          {area?<g opacity={end}>{a(222,35,"30°")}</g>:<><path d="M150 11V115L166.07 13.55"/>{a(212,29,"18°")}<g opacity={end}>{a(191,100,"9°")}</g></>}</>}</>;break;
    }
    case "cylinder":body=<><ellipse cx="77" cy="26" rx="30" ry="11" fill={soft}/><path d="M47 26V96a30 11 0 0 0 60 0V26"/><path d="M77 26h30" opacity={on}/>
      <rect x="129" y="26" width="157" height="70" fill={soft} opacity={on}/><g opacity={end}>{a(207,67,"2πr · h")}</g></>;break;
    case "box-diagonal":case "litres":body=<><path d="M66 48H192V110H66ZM66 48L108 15H234V77L192 110M192 48L234 15" fill={soft}/>
      <path d="M66 110L108 77V15M108 77H234" strokeDasharray="5 4" opacity=".5"/>
      {id==="box-diagonal"?<><path d="M66 110L234 77" opacity={on}/><path d="M66 110L234 15" opacity={end} strokeWidth="3"/></>:<rect x="66" y={i===2?48:79} width="126" height={i===2?62:31} fill={ink} opacity={on} fillOpacity=".2"/>}</>;break;
    case "integral":case "between-curves":case "sine-wave":{
      const gap=id==="between-curves";
      body=<><path d="M32 109H274M44 8V116" stroke="currentColor" opacity=".5"/>
        {id==="sine-wave"?<><path d="M44 62H266" strokeDasharray="3 4"/><path d="M44 62C81 8 118 8 155 62S229 116 266 62"/>
        <path d="M99.5 62V21.5H44" opacity={on}/><g opacity={end}>{a(121,21,"5")}</g></>:
        <><path d={gap?"M44 109L236 49V17L44 77Z":"M44 109L236 17V109Z"} fill={ink} fillOpacity={i===2?.25:.04}/>
        <path d={gap?"M140 79V47":"M140 109V63"} opacity={on} strokeWidth="7"/></>}</>;break;
    }
    default:return null;
  }
  return <svg viewBox="0 0 300 126" aria-hidden className={styles.diagram}><g stroke={ink} strokeWidth={2} strokeLinejoin="round" fill="none">{body}</g></svg>;
}
