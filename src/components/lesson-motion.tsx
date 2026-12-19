"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { Picture, Scene } from "@/lib/lesson-motion";
import { localize, type Locale, type Localized } from "@/lib/exams";
import { Formula } from "./explanations";
import { SeriesFigure } from "./series-figure";
import css from "./lesson-motion.module.css";

const ink = "var(--accent)";
const grid = "var(--line)";
const axis = <path d="M18 104H286 M32 8V114" stroke="currentColor" opacity=".5" fill="none"/>;
export function Diagram({kind, i}:{kind:Picture;i:number}) {
  const dot = (x:number,y:number) => <circle style={{transform:"translate("+x+"px,"+y+"px)"}} r="5" fill={ink} stroke="var(--surface)" strokeWidth="1.5"/>;
  const trace = (d:string,portion=1) => <path d={d} pathLength="1" fill="none" stroke={ink} strokeWidth="2.7" strokeDasharray="1" strokeDashoffset={1-portion} strokeLinecap="round"/>;
  if(kind==="boxes") return <>
    {[0,1,2].map(n=><path key={n} d={"M"+(21+n*90)+" 37v73h78V37"} stroke="currentColor" strokeWidth="2" fill="none"/>)}
    {Array.from({length:7},(_,n)=>{
      const x=i===0||n===6&&i===1?30+40*n:60+90*(n%3);
      const y=i===0||n===6&&i===1?17:94-22*Math.floor(n/3);
      return <g key={n} style={{transform:"translate("+x+"px,"+y+"px)",transitionDelay:n*30+"ms"}}>
        <rect x="-14" y="-9" width="28" height="18" rx="3" fill={n===6?"var(--success)":ink}/>
        <path d="M-13 -7L0 2L13 -7" stroke="var(--surface)" fill="none"/>
      </g>;
    })}
  </>;
  if(kind==="coins") return <>
    {["ОО","ОР","РО","РР"].map((pair,n)=><g key={pair} opacity={i===0||n===1||n===2?1:.25}
        style={{transform:"translate("+(48+n*68)+"px,"+(i&&n>0&&n<3?42:72)+"px)"}}>
      <circle r="26" fill="var(--accent-soft)" stroke={ink}/><text y="5">{pair}</text>
    </g>)}
    <text opacity={i===2?1:0} x="150" y="101">2 / 4</text>
  </>;
  if(kind==="cycle") return <>
    <path d="M88 25H212V101H88Z" fill="none" stroke={grid} strokeWidth="3"/>
    {trace("M88 25H212V101H88V25",[.31,.81,1][i])}
    {[3,9,7,1].map((n,k)=><g key={n} transform={"translate("+(k===1||k===2?212:88)+" "+(k<2?25:101)+")"}>
      <circle r="18" fill="var(--surface)" stroke={k===[1,3,0][i]?ink:grid} strokeWidth="3"/><text y="5">{n}</text>
    </g>)}
    <text x="150" y="68">× 3</text>
  </>;
  if(kind==="circle") return <>
    <circle cx="150" cy="62" r="50" stroke={grid} fill="none"/>
    <path d="M76 62H224M150 4V119" stroke="currentColor" opacity=".45"/>
    {trace("M200 62A50 50 0 0 0 100 62",i/2)}
    <g style={{transformOrigin:"150px 62px",transform:"rotate("+(-90*i)+"deg)"}}>
      <path d="M150 62H200" stroke={ink} strokeWidth="2"/>{dot(200,62)}
    </g><text x="85" y="67">−1</text><text x="214" y="67">1</text>
  </>;
  if(kind==="system") return <>{axis}
    {trace("M32 41L207 104")}
    <path d="M32 14L157 104" pathLength="1" stroke="currentColor" strokeWidth="2" strokeDasharray="1" strokeDashoffset={i?0:1}/>
    <g opacity={i===2?1:0}>{dot(107,68)}<text x="139" y="60">(3, 4)</text></g>
  </>;
  if(kind==="slope") return <><path d="M18 104H286 M42 8V114" stroke="currentColor" opacity=".5" fill="none"/>{trace("M78 84L186 24")}
    <path d="M78 84H186V24" stroke="currentColor" strokeWidth="2" fill="none" pathLength="168" strokeDasharray="168" strokeDashoffset={[168,60,0][i]}/>
    {dot(78,84)}{dot(186,24)}<text x="63" y="75">A(1, 2)</text><text x="221" y="25">B(4, 8)</text>
    <text opacity={i?1:0} x="132" y="101">+3</text><text opacity={i===2?1:0} x="206" y="64">+6</text>
  </>;
  if(kind==="line") return <>{axis}{trace("M32 84L222 24",i/2)}{dot(32+95*i,84-30*i)}
    <text x={60+95*i} y={81-30*i}>{2+3*i}</text>
    {[0,1,2].map(n=><text key={n} x={32+n*95} y="121">{n}</text>)}
  </>;
  if(kind==="hill"||kind==="valley") {
    const hill=kind==="hill";
    return <><path d={hill?"M14 104H286M32 8V114":"M14 78H286M32 8V114"} stroke="currentColor" opacity=".5"/>
      {trace(hill?"M32 104Q150 -64 268 104":"M32 15Q150 183 268 15")}
      {dot(32+i*59,(hill?[104,41,20]:[15,78,99])[i])}
      <text x="150" y={hill?45:119} opacity={i===2?1:0}>{hill?"(2, 4)":"(2, −1)"}</text>
    </>;
  }
  if(kind==="roots"||kind==="interval") return <>
    <path d="M12 57H288" stroke="currentColor"/>
    {trace("M30 13.25Q150 170.75 270 13.25")}
    {kind==="interval" && <path d="M71 57H229" stroke={ink} strokeWidth="5" pathLength="1" strokeDasharray="1" strokeDashoffset={i===2?0:1}/>}
    {[1,5].map((n,j)=><g key={n}><circle cx={70+j*160} cy="57" r="5" stroke={ink} strokeWidth="2" fill={kind==="roots"&&i>j?ink:"var(--surface)"}/><text x={64+172*j} y="79">{n}</text></g>)}
    {kind==="interval" && <g opacity={i?1:0}>{dot(150,92)}<text x="150" y="117">(3, −4)</text></g>}
  </>;
  if(kind==="fence") return <>
    <rect x="70" y="23" width="160" height="80" fill="var(--accent-soft)" />
    {trace("M70 23V103H130")}{trace("M230 23V103H170")}
    {trace("M70 23H230",i===0?1:0)}{trace("M130 103H170",i===2?0:1)}
    <text x="150" y="16">8</text><text x="52" y="68">4</text><text opacity={i===2?1:0} x="150" y="118">2</text>
  </>;
  if(kind==="area") return <>{Array.from({length:8},(_,j)=>
    <rect key={j} x={62+j%4*44} y={18+Math.floor(j/4)*44} width="41" height="41" rx="3" fill={ink} opacity={j<[2,4,8][i]?1:.12} style={{transitionDelay: j%4*40+"ms"}}/>)}</>;
  if(kind==="bar"||kind==="decay") {
    const n=kind==="bar"?5:8;
    return <>{Array.from({length:n},(_,j)=><rect key={j} x={18+264*j/n} y="39" rx="4" width={264/n-3} height="46" fill={ink} opacity={j<(n===5?(i?4:5):[4,6,7][i])?1:.13}/>)}
      {n===5 && <text x="255" y="65" opacity={i===1?1:0}>−40</text>}</>;
  }
  if(kind==="median") return <>{[8,2,9,4,6].map((v,j)=><g key={v} style={{transform:"translate("+(46+52*(i?[3,0,4,1,2][j]:j))+"px,"+(i===1&&v===6?33:i===2&&(v===2||v===9)?33:68)+"px)"}}>
    <circle r="19" fill="var(--accent-soft)"/><text y="5">{v}</text></g>)}</>;
  if(kind==="pairs") return <>{[2,4,6,8,10,12].map((n,j)=><g key={j} opacity={Math.min(j,5-j)<=i?1:.4}>
    <text x={30+48*j} y="106">{n}</text>
    {j<3&&trace("M"+(30+j*48)+" 85V"+(16+j*26)+"H"+(270-j*48)+"V85",j<=i?1:0)}
  </g>)}</>;
  const bars=kind==="mean"?[[2,4,8,6],[5,4,5,6],[5,5,5,5]][i]:
    kind==="frequency"?[1,3,1]:kind==="terms"?[3,7,11]:kind==="growing"?[2,6,18]:[6,3,12];
  return <>{bars.map((n,j)=>{
    const x=150+(j-(bars.length-1)/2)*68;
    const h=74*n/(kind==="mean"?8:Math.max(...bars));
    return <g key={j} opacity={kind==="mean"||j<=i?1:.12}>
      <rect x={x-21} y={98-h} width="42" height={h} rx="4" fill={ink}/>
      <text x={x} y={91-h}>{n}</text>
      {kind==="frequency"&&<text x={x} y="117">× {j+1}</text>}
    </g>
  })}</>;
}

// Carry unchanged terms to the next line while the new operations are written.
export function Derivation({frames, step}: {frames:Scene["frames"]; step:number}) {
  const rows = useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const lines=rows.current?.children;
    if(!lines || !step || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const source=Array.from(lines[step-1].children);
    const animations=Array.from(lines[step].children).map((term,index)=>{
      const match=source.findIndex(node=>node.textContent===term.textContent);
      const to=term.getBoundingClientRect();
      const from=match<0 ? null : source.splice(match,1)[0].getBoundingClientRect();
      return from ? term.animate([
        {transform:"translate("+(from.x-to.x)+"px,"+(from.y-to.y)+"px)",color:"var(--accent)"},
        {transform:"translate(0,0)"}
      ],{duration:480,easing:"ease-in-out"}) : term.animate(
        [{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],
        {delay:170+index*28,duration:230,fill:"backwards"});
    });
    return ()=>animations.forEach(a=>a.cancel());
  },[step]);
  return <div ref={rows} className={css.lines} aria-hidden="true">
    {frames.map((f,i)=><div key={i} data-active={i===step} data-visible={i<=step}>
      {f.split(/( +)/).map((term,j)=>term.trim()?<span key={j}>{term}</span>:term)}
    </div>)}
  </div>;
}

export function LessonMotion({scene, locale="ru",showCheck=true}:{scene:Scene;locale?:Locale;showCheck?:boolean}) {
  const [step,move]=useState(0);
  const [choice,pick]=useState<number>();
  const t=(words:Localized)=>localize(words,locale);
  const done=choice===scene.correct;
  const last=step===2;
  return <div className={css.lab} data-lesson-motion="">
    <div className={css.top}><strong>{t(["Пример по шагам","Қадамдық мысал","Worked example"])}</strong><span>{step+1} / 3</span></div>
    {scene.picture==="math" ? <>
      <SeriesFigure id={scene.figure} i={step} />
      <div className={css.sheet} aria-hidden>
        {scene.frames.map((frame,j)=><div key={j} data-active={j===step} style={{visibility:step<j?"hidden":"visible"}}><Formula value={frame}/></div>)}
      </div>
    </> : scene.picture==="steps" ? <Derivation frames={scene.frames} step={step}/> : <>
      <svg aria-hidden="true" viewBox="0 0 300 126" className={css.diagram}><Diagram kind={scene.picture} i={step}/></svg>
      <div className={css.expression} aria-hidden="true" key={step}>{scene.frames[step]}</div>
    </>}
    <div className={css.caption} aria-live="polite" aria-atomic="true">
      {scene.notes.map((note,i)=><div key={i} style={{visibility:step===i?"visible":"hidden"}}><span className={css.spoken}>{scene.frames[i]}. </span>{t(note)}</div>)}
    </div>
    <div className={css.nav}>
      <button type="button" disabled={!step} onClick={()=>move(step-1)}><ArrowLeft size={15}/>{t(["Назад","Артқа","Back"])}</button>
      <button type="button" onClick={()=>move(last?0:step+1)}>{last?t(["Сначала","Басынан","Replay"]):t(["Дальше","Әрі қарай","Next"])}{last?<RotateCcw size={15}/>:<ArrowRight size={15}/>}</button>
    </div>
    {showCheck && <div className={css.quiz} role="group" aria-label={t(scene.question)}>
      <strong>{t(scene.question)}</strong>
      <div className={css.options}>{scene.options.map((v,i)=><button type="button" key={v} onClick={()=>pick(i)} aria-pressed={choice===i} data-right={choice===i&&done}>{v}</button>)}</div>
      <div role="status" data-right={done}>{choice!==undefined && <><b>{done?t(["Верно. ","Дұрыс. ","Correct. "]):t(["Попробуй ещё. ","Тағы көр. ","Try again. "])}</b>{t(done?scene.reason:scene.hint)}</>}</div>
    </div>}
  </div>;
}
