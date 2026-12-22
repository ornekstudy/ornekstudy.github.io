import type { ReactNode } from "react";
import {SeriesFigure} from "./series-figure";
import css from "./lesson-motion.module.css";

const ink = "var(--accent)";
const soft = "var(--accent-soft)";
const mark = "var(--success)";
const line = "var(--line)";

function label(x:number,y:number,text:string,color="currentColor"){
  return <text x={x} y={y} fill={color} stroke="none">{text}</text>;
}

function Illustration({children}:{children:ReactNode}){
  return <svg viewBox="0 0 300 126" aria-hidden="true" className={css.diagram}>
    <g fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">{children}</g>
  </svg>;
}

// The diagram stays mounted while the learner scrubs between the three steps.
export function ExamPicture({id,i}:{id:string;i:number}){
  const mid = i > 0 ? 1 : 0;
  const end = i === 2 ? 1 : 0;
  switch(id) {
    case "sat-rates":
      return <Illustration>
        {[72,170].map(x=><g key={x}>
          <rect x={x} y="45" width="58" height="72" rx="5" fill={soft}/>
          <path d={"M"+(x+10)+" 45v72"}/>
          <g opacity={end}>{label(x+34,88,"$3")}</g>
        </g>)}
        {Array.from({length:6},(_,k)=><circle key={k} r="7" fill={ink}
          style={{transform:"translate("+(i ? 81+20*(k%3)+98*Math.floor(k/3) : 95+22*k)+"px,28px)"}}/>)}
      </Illustration>;
    case "sat-change":
      return <Illustration>
        {label(58,18,"200")}{label(207,18,"206")}
        <path d="M23 25H235" stroke={line}/>
        <rect x="23" y="35" width="200" height="22" rx="3" fill={soft}/>
        <rect x="23" y="75" width="206" height="22" rx="3" fill={soft}/>
        <rect x="223" y="75" width="6" height="22" fill={mark} stroke="none"/>
        <path d="M223 30V106" strokeDasharray="3 5" opacity={mid}/>
        <g opacity={mid}>{label(252,90,"+6",mark)}</g>
        <g opacity={end}>{label(146,120,"1% = 2")}{label(252,119,"3%",mark)}</g>
      </Illustration>;
    case "sat-conditional":
      return <Illustration>
        {Array.from({length:25},(_,k)=>{
          const senior=k<5;
          return <circle key={k} r={senior?10:7} fill={senior&&k<2&&mid?ink:soft}
            cx={senior?53:137+34*Math.floor((k-5)/5)} cy={17+23*(k%5)} opacity={senior?1:i ? .07 : .45}/>;
        })}
        <rect x="31" y="3" width="44" height="120" rx="19" opacity={mid}/>
        <g opacity={end}>{label(164,70,"2 / 5",ink)}</g>
      </Illustration>;
    case "sat-growth":
      return <Illustration>
        {[2,4,8].map((count,j)=><g key={j}>
          {label(52+98*j,117,3*j+" h")}
          <g opacity={j<=i?1:0}>
            {Array.from({length:count},(_,k)=><circle key={k} cx={52+98*j+(k%2?11:-11)}
              cy={84-21*Math.floor(k/2)} r="8" fill={j===i?ink:soft}/>)}
          </g>
        </g>)}
        <g opacity={mid}>{label(101,76,"×2")}</g><g opacity={end}>{label(199,76,"×2")}</g>
      </Illustration>;
    case "sat-similar":
      return <Illustration>
        {[1,2].map(k=>{
          const x=k===1?38:164, y=99-38*k, right=x+57*k;
          return <g key={k}>
            <path d={"M"+x+" "+y+"V99H"+right+"Z"} fill={soft}/>
            <path d={"M"+x+" "+y+"V99"} strokeWidth="5" opacity={mid}/>
            <path d={"M"+x+" 99H"+right} stroke={mark} strokeWidth="5" opacity={end}/>
            {label(x-13,y+3,k===1?"A":"D")}{label(x-13,108,k===1?"B":"E")}
            {label(right+8,108,k===1?"C":"F")}
            {label(x-13,99-19*k+4,String(2*k),ink)}
            {label((x+right)/2,120,k===1?"3":i===2?"6":"?",mark)}
          </g>;
        })}
      </Illustration>;
    case "unt-powers":
      return <Illustration>
        <path d="M32 61H268" stroke="currentColor"/>
        {Array.from({length:5},(_,k)=><g key={k}>
          <g opacity={k<3 && end ? .18 : 1}>
            {label(54+48*k,38,"2",k>=3?ink:"currentColor")}
            {k<3&&label(54+48*k,98,"2")}
          </g>
          {k<3&&<g opacity={mid}><path d={"M"+(44+k*48)+" 43l20 -22m-20 82l20 -22"}/></g>}
          {k<4&&label(78+48*k,38,"·")}{k<2&&label(78+48*k,98,"·")}
        </g>)}
        <g opacity={end}>{label(222,98,"1")}</g>
      </Illustration>;
    case "unt-cancel":
      return <Illustration>
        <g opacity={i===0?1:0}>{label(150,37,"x² − 4")}</g>
        <g opacity={mid}>{label(98,37,"(x − 2)")}{label(190,37,"(x + 2)",ink)}</g>
        <path d="M47 56H253" stroke="currentColor"/>
        <g style={{transform:"translateX("+(i?-52:0)+"px)"}}>{label(150,82,"x − 2")}</g>
        <g opacity={end}><path d="M68 41L128 22M70 86L126 67" stroke={mark}/></g>
        {label(150,116,"x ≠ 2",ink)}
      </Illustration>;
    case "unt-radical":
      return <Illustration>
        <rect x="103" y="22" width="88" height="88" rx="4" fill={soft}/>
        {label(147,16,"2")}{label(88,70,"2")}
        <path d="M147 22V110M103 66H191" opacity={mid}/>
        <g opacity={1-mid}>{label(147,71,"x + 3")}</g>
        {Array.from({length:4},(_,k)=><rect key={k} x={106+k%2*44} y={25+44*Math.floor(k/2)}
          width="38" height="38" rx="2" stroke="none" fill={k===3?mark:ink} opacity={i===0?0:k<3 && end ? .22 : .8}/>)}
        <g opacity={end}>{label(231,92,"x = 1",mark)}</g>
      </Illustration>;
    case "unt-exponential":
      return <Illustration>
        {[69,231].map(x=><g key={x}>
          <rect x={x-53} y="19" width="106" height="67" rx="12" fill={soft}/>
          {label(x,43,"4")}
          <g opacity={mid}>{label(x,71,"2 · 2",ink)}</g>
        </g>)}
        {label(150,58,"×")}<g opacity={end}>{label(150,114,"2 · 2 · 2 · 2 = 2⁴")}</g>
      </Illustration>;
    case "unt-log":
      return <Illustration>
        {["1","2","4"].map((n,k)=><g key={n}>
          <circle cx={47+k*103} cy="65" r="23" fill={k===2&&mid?ink:soft}/>
          {label(47+k*103,70,k===2&&!i?"?":n,k===2&&mid?"var(--surface)":"currentColor")}
          {k<2&&<><path d={"M"+(75+k*103)+" 65h44l-7 -7m7 7l-7 7"}/>{label(98+103*k,48,"×2")}</>}
        </g>)}
        <g opacity={end}>{label(150,118,"x + 3 = 4",ink)}</g>
      </Illustration>;
    case "fare":
      return <Illustration>
        {[130*i,60+100*i].map((cost,j)=><g key={j}>
          <rect x="24" y={24+54*j} width={.76*cost} height="24" fill={j?soft:ink} stroke="none"/>
          {j===1&&<rect x="24" y="78" width="45.6" height="24" fill={mark}/>}
          {label(260,41+54*j,cost+" ₸")}
        </g>)}
        <path d="M24 14V112" stroke="currentColor"/>
        <path d="M221.6 14V112" opacity={end} strokeDasharray="4 4"/>
      </Illustration>;
    case "litres":
      return <Illustration>
        <path d="M57 49H201V105H57ZM57 49L97 18H241V74L201 105M201 49L241 18" fill={soft}/>
        <path d="M57 105L97 74V18M97 74H241" strokeDasharray="4 4"/>
        <g opacity={mid}>{Array.from({length:10},(_,n)=><rect key={n} x="57" y={99.4-5.6*n} width="144"
          height="5" fill={ink} stroke="none" opacity={i===2 ? .6 : n===0 ? 1 : .22}/>)}</g>
        {label(129,123,"30")}{label(39,82,"10")}{label(238,105,"20")}
      </Illustration>;
    default:
      return <SeriesFigure id={id} i={i}/>;
  }
}
