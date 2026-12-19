import {useEffect, useRef, useState, type ReactNode} from "react";
import {Pause,Play} from "lucide-react";
import type {Direction} from "@/lib/practice-run";

const tau=2*Math.PI;
type Point=[number,number];
const ink="var(--ink)", warm="var(--warm)", paper="var(--paper)";
const polar=(cx:number,cy:number,r:number,t:number):Point=>[cx+r*Math.cos(t),cy+r*Math.sin(t)];
function stroke(points:Point[],color=ink,width=2.4,dotted=false){
  return <polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth={width}
    strokeDasharray={dotted?"4 6":undefined} className={dotted?"":"pc-trace"} pathLength={dotted?undefined:1}/>;
}
function dot([x,y]:Point,fill=warm,r=4.6){
  return <circle cx={x} cy={y} r={r} fill={fill} stroke={paper} strokeWidth="1.8"/>;
}
function tag(x:number,y:number,text:string,color=ink){
  return <text x={x} y={y} fill={color} textAnchor="middle" fontSize="16" fontStyle="italic" fontFamily="Georgia,serif">{text}</text>;
}
function axes(x:number,y:number){
  return <g opacity=".48" fill="none" stroke={ink} strokeWidth="1.2">
    <path d={`M26 ${y}H292l-6 -4m6 4 -6 4 M${x} 186V16l-4 6m4 -6 4 6`}/>
    {tag(299,y+5,"x")}{tag(x+13,19,"y")}
  </g>;
}
function geometry(t:number){
  const A:Point=[70,104],B:Point=[246,104],C=polar(158,104,88,-1.1+.45*Math.sin(t));
  const mark=(p:Point):Point=>[C[0]+11*(p[0]-C[0])/Math.hypot(p[0]-C[0],p[1]-C[1]),C[1]+11*(p[1]-C[1])/Math.hypot(p[0]-C[0],p[1]-C[1])];
  const p=mark(A),q=mark(B);
  return <>
    <circle cx="158" cy="104" r="88" fill={ink} fillOpacity=".045" stroke={ink} strokeOpacity=".66" strokeWidth="1.5" pathLength={1} className="pc-trace"/>
    <polygon points={[A,B,C].join(" ")} fill={ink} fillOpacity=".12"/>
    {stroke([A,C,B,A])}{stroke([[158,104],C],ink,1.1,true)}
    {stroke([p,[p[0]+q[0]-C[0],p[1]+q[1]-C[1]],q],warm,1.8)}
    {stroke([C,[C[0],104]],warm,1.3,true)}
    {dot(A,ink)}{dot(B,ink)}{dot(C)}{dot([158,104],ink,3.7)}
    {tag(54,109,"A")}{tag(262,109,"B")}{tag(C[0]+13,C[1]-4,"C",warm)}{tag(158,125,"O")}
    {tag(158,161,"∠ACB = 90°",warm)}
  </>;
}
function statistics(t:number){
  const bars=[.37,.58,.41,.8,.65].map((n,i)=>n+.085*Math.sin(t+i));
  const pts=bars.map((v,i):Point=>[53+52*i,169-155*v]);
  return <>
    {[0,1,2,3].map(j=><path key={j} d={"M26 "+(169-40*j)+"h264"} stroke={ink} opacity=".22" strokeDasharray="3 4"/>)}
    {pts.map(([x,y],j)=><g key={j}>
      <rect x={x-15} y={y} width="30" height={169-y} rx="4" fill={ink} fillOpacity=".16" stroke={ink} strokeOpacity=".56"/>
      {tag(x,191,"ABCDE"[j])}</g>)}
    {stroke(pts,warm)}{pts.map((p,j)=><g key={j}>{dot(p)}</g>)}
  </>;
}
function curves(t:number,sat:boolean){
  const b=2+.65*Math.sin(t);
  const m=sat?-.62:.7+.27*Math.sin(t);
  const point=(x:number,y:number):Point=>[158+27*x,170-27*y];
  const root=Math.sqrt(m*m+4*b);
  const A=point((m-root)/2,((m-root)/2)**2),B=point((m+root)/2,((m+root)/2)**2);
  return <>
    {axes(158,170)}
    {sat?<><path d="M95.9 27.17 Q158 312.83 220.1 27.17" fill="none" stroke={ink} strokeWidth="2.8" className="pc-trace" pathLength="1"/>
      {stroke([point(-4,m*(-4)+b),point(4,4*m+b)],warm)}
      {stroke([A,[A[0],170]],ink,1,true)}{stroke([B,[B[0],170]],ink,1,true)}
      {dot(A)}{dot(B)}{tag(A[0]-20,A[1]+15,"A",warm)}{tag(B[0]+21,B[1]-7,"B",warm)}
      {tag(251,32,"y = x²")}</>:<>
      {stroke([point(-4,4.9),point(3.8,.22)])}
      {stroke([point(-2,b-2*m),point(3.2,b+3.2*m)],warm)}
      {dot(point((2.5-b)/(.6+m),2.5-.6*(2.5-b)/(.6+m)))}
      {tag(63,30,"ℓ₁")}{tag(261,170-27*(b+3.2*m),"ℓ₂",warm)}
      </>}
  </>;
}
function wave(t:number){
  const r=44, x=67, y=105;
  const p=polar(x,y,r,-t);
  const pts=Array.from({length:97},(_,i):Point=>[137+i*1.6,y-r*Math.sin(t-i*tau/96)]);
  return <>
    {stroke([[13,y],[301,y]],ink,1,true)}{stroke([[x,42],[x,170]],ink,1,true)}
    <circle cx={x} cy={y} r={r} fill={ink} fillOpacity=".09" stroke={ink} strokeWidth="2.2"/>
    {stroke([[x,y],p],warm)}{stroke([p,pts[0]],warm,1.3,true)}{stroke(pts)}
    {dot(p)}{dot(pts[0])}{tag(216,42,"sin θ")}{tag(x,184,"1")}
  </>;
}
function tangent(t:number){
  const z=.57*Math.sin(t), a=160+100*z,b=145-84*z*z;
  const xs=Array.from({length:80},(_,i)=>-1.18+i*(1.18+z)/79);
  return <>
    {axes(160,145)}
    <polygon points={[[42,145],...xs.map(x=>[160+100*x,145-84*x*x]),[a,145]].join(" ")} fill={ink} fillOpacity=".12"/>
    <path d="M42 28.04Q160 261.96 278 28.04" className="pc-trace" pathLength="1" fill="none" stroke={ink} strokeWidth="2.7"/>
    {stroke([[a-77,b+77*1.68*z],[a+77,b-77*1.68*z]],warm)}
    {dot([a,b])}{tag(100,35,"f(x) = x²")}{tag(220,35,"f′(x) = 2x",warm)}
  </>;
}
function triangle(t:number){
  const pts:Point[][]=Array.from({length:6},(_,j)=>Array.from({length:j+1},(_,k)=>[160+42*(k-j/2),22+31*j]));
  const choose=(n:number,k:number):number=>!k||k===n?1:choose(n-1,k-1)+choose(n-1,k);
  const fraction=(1+Math.cos(t))/2;
  return <>{pts.map((row,i)=>row.map(([x,y],j)=>{
    const highlight=i===5&&j===2||i===4&&(j===1||j===2);
    return <g key={i+"-"+j}>
      {i<5&&<path d={`M${x-21} ${y+31}l21 -31 21 31`} stroke={ink} opacity=".44" fill="none"/>}
      <circle cx={x} cy={y} r="14" fill={paper} stroke={highlight?warm:ink} strokeOpacity={highlight?1:.75}/>
      {highlight&&<circle cx={x} cy={y} r="13" fill={warm} opacity={.1+(i===4?fraction:1-fraction)*.4}/>}
      <text x={x} y={y+4.5} fill={highlight?warm:ink} textAnchor="middle" fontSize="13">{choose(i,j)}</text>
    </g>;
  }))}</>;
}
const drawings:Record<Direction,(t:number)=>ReactNode>={
  "unt-profile":geometry,"unt-literacy":statistics,"sat-math":t=>curves(t,true),
  grade9:t=>curves(t,false),grade10:wave,grade11:tangent,olympiad:triangle
};
function AnimatedDrawing({direction,paused}:{direction:Direction;paused:boolean}){
  const [phase,setPhase]=useState(.55);
  const last=useRef(0);
  useEffect(()=>{
    if(paused)return;
    let id:number;
    last.current=0;
    const frame=(now:number)=>{
      if(!last.current)last.current=now;
      const dt=now-last.current;
      if(dt>=32){
        setPhase(p=>p+Math.min(dt,75)*.00072);
        last.current=now;
      }
      id=requestAnimationFrame(frame);
    };
    id=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(id);
  },[paused]);
  return <svg className="pc-art" viewBox="0 0 320 208" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {drawings[direction](phase)}
  </svg>;
}
export function Scene({direction,label}:{direction:Direction;label:[string,string]}){
  const [paused,setPaused]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return <div className="pc-artboard" data-paused={paused}>
    <AnimatedDrawing key={direction} direction={direction} paused={paused}/>
    <button className="pc-pause" aria-label={label[Number(paused)]} title={label[Number(paused)]}
      onClick={()=>setPaused(!paused)}>{paused?<Play size={13}/>:<Pause size={13}/>}</button>
  </div>;
}
