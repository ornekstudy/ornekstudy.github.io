import type { ReactNode } from "react";
import css from "./nine-guide.module.css";

const blue = "var(--accent)", green = "var(--math-ink)", paper = "var(--surface)", tint = "var(--accent-soft)";
const list = (length: number) => Array.from({length},(_,i)=>i);
const angleSteps: Record<string, number[]> = {
  radians: [0,90,180], circle:[0,90,180], properties:[30,390,390], reduction:[150,30,150],
  identity: [37,37,37], addition:[30,90,90], double:[45,90,90], products:[75,15,45],
};

function Angle({id,i}:{id:string;i:number}) {
  const degrees=angleSteps[id][i];
  const t=degrees*Math.PI/180;
  const x=id==="identity"?.8:Math.cos(t);
  const y=id==="identity"?.6:Math.sin(t);
  const px=95+x*50, py=63-y*50;
  const caption: Record<string,string[]> = {
    radians:["старт","¼ оборота","½ оборота"],circle:["справа","наверху","слева"],
    properties:["высота ½","ещё оборот","снова ½"],reduction:["слева","справа","та же высота"],
    identity:["радиус 1","высота 0,6","x = ±0,8"],addition:["поворот 30°","ещё 60°","вместе 90°"],
    double:["угол a","ещё угол a","угол 2a"],products:["первый угол","второй угол","середина"]
  };
  return <>
    <circle cx="95" cy="63" r="50" stroke="var(--muted)" fill="none" />
    <path d="M24 63H163M95 4V122" stroke="var(--muted)" opacity=".6"/>
    <path d={`M95 63H${px}V${py}Z`} fill={tint} stroke={green} strokeDasharray="3 3"/>
    {(id==="addition"||id==="double")&&i>0&&<>
      <path d="M95 63h50" transform={`rotate(-${angleSteps[id][0]} 95 63)`} stroke={green} strokeDasharray="4 3"/>
      <path d={id==="addition"?"M120.98 48 A30 30 0 0 0 95 33":"M116.21 41.79 A30 30 0 0 0 95 33"} stroke={green} strokeWidth="2.5" fill="none"/>
    </>}
    {id==="radians"&&<circle cx="95" cy="63" r="50" pathLength="360" stroke={green} strokeWidth="4" fill="none" transform="translate(0 126) scale(1 -1)" strokeDasharray={degrees+" 360"}/>}
    {id==="products" && [15,75].map(d=><path key={d} d="M95 63h50" stroke={green} strokeDasharray="3 2" transform={`rotate(-${d} 95 63)`}/>)}
    {((id==="identity"&&i===2)||id==="reduction")&&<><path d={`M${190-px} ${py}H${px}`} stroke={green} strokeDasharray="4 3"/><circle cx={190-px} cy={py} r="4" fill={green}/></>}
    <g style={{transformOrigin:"95px 63px",transform:"rotate(-"+(id==="identity"?Math.atan2(.6,.8)*180/Math.PI:degrees)+"deg)"}}>
      <path d="M95 63H145" stroke={blue} strokeWidth="2.8"/><circle cx="145" cy="63" r="4" fill={blue}/>
    </g>
    <text x="226" y="54" className={css.large}>{id==="identity"?"x² + y² = 1":degrees+"°"}</text>
    <text x="226" y="81">{caption[id][i]}</text>
  </>;
}

function Labels({items,active}:{items:string[];active:number}) {
  const w=Math.min(78,276/items.length);
  return <>{items.map((v,n)=><g key={n} transform={`translate(${150+w*(n-(items.length-1)/2)},60)`}>
    <rect x={-w/2+3} y="-21" width={w-6} height="42" rx="8" fill={n<=active?tint:paper} stroke={n<=active?blue:"var(--line)"} />
    <text y="5">{v}</text>
  </g>)}</>;
}

function Illustration({id,i}:{id:string;i:number}):ReactNode {
  if(angleSteps[id])return <Angle id={id} i={i}/>;
  switch(id) {
    case "points": case "substitution": {
      const sub=id==="substitution";
      return <>{list(3).map(j=><g key={j}>
        <rect x={36+j*76} y="42" width="74" height="40" rx="5" fill={j? tint: "var(--math-wash)"} stroke={j?blue:green}/>
        <text x={73+j*76} y="67">{i===2?(sub||j?3:2):j?(sub?"x":"y"):sub?"x":"2"}</text></g>)}
        <text x="150" y="28">вместе {sub?9:8}</text>
        <path d="M112 89v5H262v-5" fill="none" stroke={blue}/><text x="187" y="112">{sub?"y = 2x":i?"осталось 6":"две части y"}</text></>;
    }
    case "intersections": return <>
      <path d="M28 106H273M48 9V119" stroke="var(--muted)"/>
      <path d="M48 22L244 106" stroke={blue} strokeWidth="2.5"/>
      <path d="M76 10L188 106" stroke={green} strokeWidth="2.5" opacity={i?1:0}/>
      <g opacity={i===2?1:0}><circle cx="132" cy="58" r="5" fill={green}/><text x="169" y="46">(3; 4)</text></g>
      <text x="50" y="121">0</text><text x="275" y="99">x</text><text x="37" y="18">y</text></>;
    case "models":return <>{list(5).map(j=><g key={j} transform={`translate(${46+j*52},62)`}>
      <rect x="-21" y="-34" width="42" height="68" rx="10" fill={tint}/>
      {i===0?<text y="5">?</text>:list(4).map(k=><circle key={k} cx={k%2?9:-9} cy={k<2?10:-10} fill={k<2?blue:green} r="6" opacity={k<2||(j>2&&i===2)?1:0}/>)}</g>)}
      <text x="150" y="117">{["5 мест","сначала по два","10 + 4 колеса"][i]}</text></>;
    case "overlap":return <>
      <path d="M24 62H278" stroke="var(--muted)"/>
      <path d="M126 62H210" stroke={blue} strokeWidth="5" opacity={i?1:0}/>
      {list(6).map(n=><text key={n} y="90" x={42+42*n}>{n}</text>)}
      <circle cx="126" cy="62" r="6" fill={blue} opacity={i?1:0}/><circle cx="210" cy="62" r="6" fill={paper} stroke={green} strokeWidth="2"/>
      <text x="150" y="32">{i?"от 2 до 4":"верхний край открыт"}</text></>;
    case "rules":return <Labels items={i===0?["А","Б"]:i===1?["А1","А2","А3"]:["А1","А2","А3","Б1","Б2","Б3"]} active={6}/>;
    case "permutations":return <Labels items={["3 книги",i?"2 книги":"?",i===2?"1 книга":"?"]} active={i}/>;
    case "arrangements": return <Labels items={i===0?["А","Б","В","Г"]:i===1?["АБ","АВ","АГ"]:["4","×","3","=","12"]} active={5}/>;
    case "combinations": return <Labels items={i===2?["АБ","АВ","АГ","БВ","БГ","ВГ"]:["АБ",i?"=":"↔","БА"]} active={6}/>;
    case "constraints":return <Labels items={i===0?["0","1","2","3"]:i===1?["20","21","23"]:["3","×","3","=","9"]} active={4}/>;
    case "binomial":return <Labels items={i===0?["a + b","×","a + b"]:i===1?["aa","ab","ba","bb"]:["a²","2ab","b²"]} active={4}/>;
    case "sequences":return <>{list(3).map(n=><g key={n} opacity={n<=i?1:.2}>{list((n+1)**2).map(k=>
      <rect key={k} x={62+n*86+(k%(n+1)-n/2)*21-9} y={68-Math.floor(k/(n+1))*21} width="18" height="18" rx="3" fill={n===i?blue:tint} stroke={blue}/>)}
      <text x={62+n*86} y="109">{n+1} × {n+1}</text></g>)}</>;
    case "arithmetic-term": case "geometric-term": {
      const values=id==="arithmetic-term"?[3,7,11]:[2,6,18];
      return <>{values.map((v,n)=><g key={n} opacity={i>=n?1:.17}>
        <rect x={62+n*68} y={95-v*4} width="40" height={4*v} rx="4" fill={n===i?blue:green}/>
        <text x={82+n*68} y={87-v*4}>{v}</text><text x={82+n*68} y="115">№{n+1}</text>
      </g>)}</>;
    }
    case "arithmetic-sum":return <>{list(6).map(n=><g key={n}>
      <text x={45+n*42} y="96">{2+2*n}</text>
      {n<3&&<path d={`M${45+n*42} 76V${20+n*18}H${255-n*42}V76`} opacity={i?1:0} fill="none" stroke={i===2?green:blue} strokeWidth="2"/>}
    </g>)}</>;
    case "geometric-sum":return <>{[1,3,9,27].map((v,n)=><g key={n}>
      {n!==3&&<text opacity={i===2&&n>0?.3:1} x={78+50*n} y="81">{v}</text>}
      {n!==0&&<text opacity={!i?0:i===2&&n<3?.3:1} x={78+50*n} y="45">{v}</text>}
      {(n===1||n===2)&&<path d={`M${67+n*50} 86l22 -58`} stroke={blue} strokeWidth="2" opacity={i===2?1:0}/>}
    </g>)}<text x="33" y="81">S</text><text x="33" y="45" opacity={i?1:0}>3S</text></>;
    case "geometry":case "geometric-infinite":return <>{list(8).map(n=><rect key={n} x={22+n*32} y="38" width="30" height="44" rx="4" fill={n<[4,6,7][i]?blue:tint}/>)}<text x="150" y="107">{[4,6,7][i]} из 8</text></>;
    case "induction":return <Labels items={["1","→","…","k","→","k + 1"]} active={[0,3,5][i]}/>;
    case "events":case "classical":case "frequency": {
      const count=id==="frequency"?5+i:6;
      return <>{list(count).map(n=>{
        const on=id==="events"?(!i||n%2===1&&(i===1||n>1)):id==="classical"?(!i||n>=4):n<3||n===6;
        return <g key={n} transform={`translate(${150+(n-(count-1)/2)*39},63)`}>
          <circle r="16" fill={on?blue:paper} stroke={on?blue:"var(--line)"}/>
          <text y="5" fill={on?paper:"var(--muted)"}>{id==="frequency"?on?"✓":"×":n+1}</text>
        </g>;
      })}</>;
    }
    case "pair-product":return <Labels items={i===0?["1 × 10","2 × 5"]:i===1?["t","7 − t"]:["2","+","5","=","7"]} active={5}/>;
    case "pair-squares":return <>{[[0,0,40,40],[40,0,60,40],[0,40,40,60],[40,40,60,60]].map(([x,y,w,h],n)=>
      <g key={n} opacity={i===2&&n%3!==0?.22:1}><rect x={100+x} y={13+y} width={w} height={h} stroke={paper} fill={n%3===0?tint:"var(--math-wash)"}/><text x={100+x+w/2} y={18+y+h/2}>{i?w*h/400:""}</text></g>)}
      <text x="85" y="38">2</text><text x="85" y="88">3</text><text x="216" y="68">5</text></>;
    case "plane-vector":case "plane-dot": {
      const dot=id==="plane-dot";
      return <><path d={dot?"M22 80H276M94 6V122":"M20 110H280M130 5V121"} stroke="var(--muted)"/>
        <path d={dot?"M94 80L158 16m-11 1l11 -1 -1 11":"M66 86L226 14m-12 -1l12 1 -6 10"} fill="none" stroke={blue} strokeWidth="2.5"/>
        <path d={dot?"M94 80L190 112m-7 -10l7 10 -12 3":"M66 86H226V14"} fill="none" stroke={green} strokeDasharray={dot?undefined:"4 3"} strokeWidth="2.5" opacity={i?1:.3}/>
        <text x={dot?175:53} y={dot?17:84}>{dot?"u":"A"}</text><text x={dot?205:240} y={dot?116:18}>{dot?"v":"B"}</text></>;
    }
    case "similar-shadows":return <><path d="M22 106H276" stroke="var(--muted)"/>
      <path d="M52 74V106H84ZM145 10V106H241Z" stroke={blue} fill={tint} strokeWidth="2"/>
      <text x="35" y="96">2</text><text x="68" y="121">2</text><text x="193" y="121">6</text><text x="128" y="66">{i===2?"6":"?"}</text></>;
    case "sector-area":case "circle-angle": {
      const arc=id==="sector-area";
      return <><circle cx="135" cy="63" r="48" fill={tint} stroke={blue}/>
        <path d={arc?"M135 15V63L159 21.43Z":"M135 15V111L149.83 17.35Z"} stroke={blue} fill={paper} strokeWidth="1.6"/>
        <path d={arc?"M135 15A48 48 0 0 1 159 21.43":"M135 15A48 48 0 0 1 149.83 17.35"} strokeWidth="4" stroke={green} fill="none"/>
        {!arc&&<><text x="122" y="12">A</text><text x="163" y="14">B</text><text x="121" y="120">C</text></>}
        <text x="225" y="49">{arc?"30°":"18°"}</text><text x="225" y="80">{i===2?arc?"2π см":"9°":arc?"r = 12":"∠ACB"}</text></>;
    }
  }
}

export function NinePicture({id,i}:{id:string;i:number}) {
  return <svg className={css.art} viewBox="0 0 300 126" aria-hidden="true"><Illustration id={id} i={i}/></svg>;
}
