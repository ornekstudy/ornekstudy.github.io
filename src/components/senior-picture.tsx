import type {ReactNode} from "react";
import styles from "./senior.module.css";

const blue="var(--accent)",green="var(--math-ink)",gold="var(--plan-ink)",ink="var(--text)",muted="var(--muted)";
const paper="var(--surface)",wash="var(--accent-soft)",mint="var(--math-wash)";
const range=(n:number)=>Array.from({length:n},(_,k)=>k);
const label=(x:number,y:number,text:ReactNode,color=ink)=><text x={x} y={y} fill={color}>{text}</text>;
const line=(d:string,c=muted,w=1,dashed=false)=><path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dashed?"4 4":undefined}/>;
const dot=(x:number,y:number,c=green)=><circle cx={x} cy={y} r="5" stroke={paper} strokeWidth="1.5" fill={c}/>;
const curve=(x:(t:number)=>number,y:(t:number)=>number,a:number,b:number,c=blue)=>
  line(range(145).map(k=>{const t=a+(b-a)*k/144;return (k?"L":"M")+x(t).toFixed(2)+" "+y(t).toFixed(2)}).join(""),c,2.6);
const fmt=(n:number)=>String(+n.toFixed(2)).replace(".",",").replace("-","−");
const exact=(n:number)=>String(+n.toFixed(4)).replace(".",",").replace("-","−");

type Slider={label:string;min:number;max:number;step:number;initial:number;read:(v:number)=>string};
export const sliders:Record<string,Slider>={
  quadratic:{label:"Положение x",min:0,max:6,step:.25,initial:1,read:x=>"x = "+fmt(x)+" · y = "+exact((x-1)*(x-5))},
  derivative:{label:"Точка касания",min:0,max:4,step:.25,initial:3,read:x=>"x = "+fmt(x)+" · наклон "+fmt(2*x-4)},
  trigonometry:{label:"Угол поворота",min:0,max:360,step:5,initial:150,read:v=>v+"° · sin ≈ "+fmt(Math.sin(v*Math.PI/180))+" · cos ≈ "+fmt(Math.cos(v*Math.PI/180))},
  "sine-wave":{label:"Число волн",min:1,max:5,step:1,initial:3,read:n=>"y = 2 sin("+(n===1?"":n)+"x) · T = 2π"+(n===1?"":"/"+n)},
  "input-domain":{label:"Проверить x",min:1,max:7,step:1,initial:5,read:x=>"x = "+x+(x<4?" · корня нет":x===4?" · только корень":" · подходят обе записи")},
  primitive:{label:"Сдвиг C",min:-3,max:4,step:1,initial:3,read:c=>"C = "+fmt(c)+" · наклон при x = 1 равен 2"},
  integral:{label:"Время",min:0,max:3,step:.25,initial:3,read:t=>fmt(t)+" с · путь "+exact(t*t)+" м"},
  "exp-derivative":{label:"Множитель k в показателе kx",min:-2,max:2,step:.25,initial:2,read:k=>"k = "+fmt(k)+" · наклон в нуле "+fmt(k)},
  "sphere-cut":{label:"Расстояние до центра",min:0,max:5,step:.1,initial:3,read:d=>"d = "+fmt(d)+" см · ρ ≈ "+fmt(Math.sqrt(25-d*d))+" см"},
};

export function experiment(id:string,v:number):[string,string] {
  switch(id){
    case "quadratic":{
      const y=(v-1)*(v-5);
      return [y===0?"Нашли корень":y<0?"Ниже оси x":"Выше оси x",
        "Подстановка даёт ("+fmt(v-1)+") · ("+fmt(v-5)+") = "+exact(y)+". "+
        (y===0?"Один множитель равен нулю. Попробуй найти второе пересечение.":"Сдвигай точку до пересечения с горизонтальной осью.")];
    }
    case "derivative":return [v===2?"Вершина":v<2?"Спуск":"Подъём",
      "Высота точки равна "+exact(v*v-4*v)+". Наклон касательной равен 2 · "+fmt(v)+" − 4 = "+fmt(2*v-4)+". "+
      (v===2?"Касательная здесь горизонтальна.":"Сдвинь точку к x = 2. Как меняется наклон?")];
    case "trigonometry":return [v+"° · положение стрелки",
      (v%180===0?"Кончик на горизонтальной оси. Синус равен нулю.":v<180?"Точка выше центра, синус положителен.":"Точка ниже центра, синус отрицателен.")+
      (v%180===90?" По горизонтали смещения нет.":v>90&&v<270?" Слева от центра косинус отрицателен.":" Справа от центра косинус положителен.")];
    case "sine-wave":return ["Высота волны сохраняется",
      "Делим длину 2π на число циклов ("+v+"). Получаем период "+(v===1?"2π":"2π/"+v)+". Амплитуда по-прежнему равна 2."];
    case "input-domain":return ["Под корнем "+fmt(v-4),v<4?"Число отрицательное. В действительных числах ни одну запись вычислить нельзя.":v===4?"У верхней записи значение 0. Нижняя потребовала бы деления на ноль.":"Число положительное. У корня есть значение, и на него можно делить."];
    case "primitive":return [v===0?"Графики совпали":v>0?"Сдвиг вверх":"Сдвиг вниз",
      "При x = 0 новая высота равна "+fmt(v)+". При x = 1 она равна "+fmt(1+v)+". Касательные при x = 1 имеют одинаковый наклон, ведь производная постоянной равна нулю."];
    case "integral":return [v===0?"Начало движения":"Путь за "+fmt(v)+" с",v===0?"Время ещё не прошло, поэтому площадь и путь равны нулю.":
      "Скорость к этому моменту равна "+fmt(2*v)+" м/с. Площадь треугольника равна "+fmt(v)+" · "+fmt(2*v)+" / 2 = "+exact(v*v)+" м."];
    case "exp-derivative":return [v===0?"Постоянная функция":v<0?"Экспонента убывает":"Экспонента растёт",
      "В точке x = 0 высота равна 1. Наклон зелёной кривой здесь равен k = "+fmt(v)+". "+
      (v===0?"При нулевом показателе функция всюду равна 1.":v===1?"Обе кривые совпадают.":"Сравни с синей кривой, у которой наклон в нуле равен 1.")];
    case "sphere-cut":return [v===0?"Самый большой срез":v===5?"Касание в одной точке":"Радиус среза",
      "Квадрат радиуса равен 25 − "+fmt(v*v)+" = "+fmt(25-v*v)+". "+
      (v===5?"Круг уменьшился до точки.":v===0?"Срез проходит через центр. Его радиус равен 5 см.":"Извлеки корень. При движении от центра срез становится меньше.")];
    default:throw Error("Missing explanation for "+id);
  }
}

function Plot({id,i,v}:{id:string;i:number;v?:number}){
  if(id==="quadratic"||id==="derivative"){
    const slope=id==="derivative", mid=slope?2:3;
    const X=(x:number)=>150+(x-mid)*39, Y=(x:number)=>113-11*(x-mid)**2;
    const a=v??i+1, x=X(a),y=Y(a),m=-22*(a-mid)/39;
    return <>
      {line("M13 69H285 M"+X(0)+" 8V134")}
      {label(285,59,"x")}{label(X(0)-11,16,"y")}
      {curve(X,Y,mid-3.03,mid+3.03)}
      {slope||v!==undefined?<>{line("M"+x+" 69V"+y,muted,1,true)}
        {slope&&line(`M${x-48} ${y-m*48}L${x+48} ${y+m*48}`,green,2.4)}
        {dot(x,y)}
        {label(150,24,"x = "+fmt(a),green)}
        {label(150,44,slope?"наклон "+(i===0?"?":fmt(2*a-4)):"y = "+exact((a-1)*(a-5)))}</>:
        [1,5].map((r,k)=><g key={r} opacity={i>=k+1?1:.3}>{dot(X(r),69)}{label(X(r)+(k?12:-12),90,r)}</g>)}
    </>;
  }
  if(id==="trigonometry"){
    const angle=v??[30,90,150][i], a=angle*Math.PI/180,x=88+59*Math.cos(a),y=72-59*Math.sin(a);
    return <>
      <circle cx="88" cy="72" r="59" fill={wash} stroke={muted}/>
      {line("M12 72H166M88 4V140")}{line("M88 72H"+x,blue,3)}
      {line("M"+x+" 72V"+y,green,3)}{line("M88 72L"+x+" "+y,ink,2)}
      {i===2&&v===undefined&&line("M37 42.5H139",green,1,true)}
      {dot(x,y)}{label(231,41,angle+"°")}{label(231,73,"sin ≈ "+fmt(Math.sin(a)),green)}
      {label(231,103,"cos ≈ "+fmt(Math.cos(a)),blue)}
    </>;
  }
  if(id==="exp-derivative"){
    const k=v??2;
    const X=(t:number)=>148+124*t,Y=(t:number)=>126-42*t;
    const exp=(b:number,c:string)=>curve(X,t=>Y(Math.exp(b*t)),b<0?Math.max(-1,1/b):-1,b>0?Math.min(1,1/b):1,c);
    const s=i===1?1:k,span=Math.min(1,1/Math.abs(s));
    return <>
      {line("M12 126H286M148 5V138")}{label(281,117,"x")}{label(135,76,1)}
      {exp(1,blue)}{exp(k,green)}
      {i>0&&line(`M${X(-span)} ${Y(1-s*span)}L${X(span)} ${Y(1+s*span)}`,gold,2,true)}
      {dot(148,84,gold)}{label(k<0?238:64,22,"k = "+fmt(k),green)}
      {i>0&&label(k<0?238:64,44,"наклон "+fmt(s),gold)}
    </>;
  }
  if(id==="primitive"){
    const X=(t:number)=>115+38*t,Y=(t:number)=>92-12*t,c=v??3;
    return <>
      {line("M12 92H285M115 8V136")}
      {[0,c].map((n,k)=><g key={k} opacity={k&&!i?0:1}>
        {curve(X,t=>Y(t*t+n),-Math.sqrt(7-n),Math.sqrt(7-n),k?green:blue)}
        {line(`M115 ${Y(n-1)}l76 -48`,gold,2,true)}
        {dot(X(1),Y(1+n),k?green:blue)}</g>)}
      {label(249,62,"x²",blue)}
      {i>0&&label(249,36,"C = "+fmt(c),green)}
    </>;
  }
  if(id==="integral"){
    const t=v??3,x=38+71*t,y=118-34*t;
    return <>
      {line("M20 118H280M38 6V133")}{label(61,12,"м/с")}{label(281,136,"с")}
      {i===0&&<>
        <rect x="38" y="16" width="213" height="102" fill={wash} stroke={blue} strokeDasharray="4 4"/>
        <path d="M38 118H251V16Z" fill={mint}/>
      </>}
      {i===1&&range(12).map(n=><rect key={n} x={38+71*n/4} y={118-8.5*n} width={71/4} height={8.5*n} fill={mint} stroke={green}/>)}
      {i===2&&<path d={`M38 118H${x}V${y}Z`} fill={mint} stroke={green}/>}
      {line("M38 118L251 16",blue,2.5)}
      {[1,2,3].map(n=><g key={n}>{label(38+71*n,136,n)}{label(20,123-34*n,2*n)}{dot(38+71*n,118-34*n,blue)}</g>)}
      {i===2&&dot(x,y)}
      {label(124,35,i===2?exact(t*t)+" м":"v = 2t",green)}
    </>;
  }
  if(id==="between-curves"){
    const x=i===0?53:181;
    return <>
      {line("M22 119H276M53 7V133")}{label(281,124,"x")}
      {i===2&&<path d="M53 119L245 59V19L53 79Z" fill={mint} stroke={green}/>}
      {line("M53 119L245 59M53 79L245 19",blue,2.5)}
      {line(`M${x} ${i?79:119}v-40`,green,4)}
      {label(x+14,i?64:104,2,green)}{label(53,137,0)}{label(181,137,2)}{label(245,137,3)}
      {label(92,43,"y = x + 2",blue)}{label(233,94,"y = x",blue)}
    </>;
  }
  if(id==="sine-wave"){
    const a=i?2:1,n=v??(i===2?3:1);
    return <>
      {line("M30 70H274M33 5V130")}{label(18,75,0)}{label(18,75-a*24,a)}{label(16,75+a*24,"−"+a)}
      {line(`M33 ${70-a*24}H273 M33 ${70+a*24}H273`,muted,1,true)}
      {curve(t=>33+240*t,t=>70-a*24*Math.sin(n*2*Math.PI*t),0,1)}
      {line(`M33 129v5h${240/n}v-5`,green,2)}
      {label(286,87,"2π")}{label(33+120/n,130,"T",green)}
    </>;
  }
  if(id==="input-domain"){
    const x=v??i+3;
    return <>{[0,1].map(j=><g key={j} transform={"translate(0 "+j*66+")"}>
      {label(149,19,j?"1/√(x − 4)":"√(x − 4)")}
      {line("M17 39H283")}{line("M150 39H277",blue,4)}
      <circle cx="150" cy="39" r="5" fill={j?paper:blue} stroke={blue} strokeWidth="2"/>
      {[1,2,3,4,5,6,7].map(n=><g key={n}>{label(150+(n-4)*40,60,n)}</g>)}
      {line(`M${150+(x-4)*40} 27v17`,x>=4+j?green:gold,3)}
      {label(252,19,x>=4+j?"можно":"нельзя",x>=4+j?green:gold)}
    </g>)}</>;
  }
  if(id==="sphere-cut"){
    const d=v??(i?3:0),h=72-12*d,r=12*Math.sqrt(25-d*d);
    return <>
      <circle cx="91" cy="72" r="60" fill={wash} stroke={blue} strokeWidth="1.8"/>
      {line("M12 "+h+"H170",green,2)}{line(`M91 72V${h}h${r}Z`,blue,2)}
      {dot(91,72,blue)}{label(76,91,"O")}{d>0&&label(77,Math.max(h-6,13),"H",green)}
      {dot(91+r,h)}{line(`M91 ${h}h${r}`,green,3)}
      {label(230,19,"Срез сверху")}
      <circle cx="230" cy="78" r={r*.7} stroke={green} fill={mint}/>
      {line("M230 78h"+r*.7,green,2)}{dot(230,78)}
      {label(230,137,"d = "+fmt(d))}
    </>;
  }
  if(id==="projection"||id==="cone"){
    const cone=id==="cone";
    return <>
      {cone?<><ellipse cx="143" cy="111" rx="78" ry="19" fill={wash} stroke={blue}/>
        {line("M65 111L143 7L221 111",blue,2.4)}</>:<>
        {line("M30 112H270M81 8V112",muted,2)}
        <rect x="45" y="12" width="29" height="30" rx="3" stroke={blue} fill={wash}/>{line("M59 12V42M45 27H74",blue)}
        {line("M81 22L201 112M89 16L209 106",blue,2)}
        {range(8).map(n=><g key={n}>{line(`M${93+n*14} ${31+n*10.5}l8 -6`,blue,2)}</g>)}
      </>}
      <g transform={cone?"translate(143 111)":"translate(81 112)"}>
        {i>0&&<path d={cone?"M0 0V-104L78 0Z":"M0 0V-90L120 0Z"} fill={green} opacity=".09"/>}
        {line(cone?"M0 0v-104M0 0h78":"M0 0v-90M0 0h120",green,2.5)}
        {line("M0 -10h10v10",green,1.5)}
        {label(-17,-42,cone?i===2?"4":"h":"3",green)}
        {label(cone?37:60,cone?29:19,cone?3:4,green)}
        {label(cone?59:85,-55,cone||i===2?"5":"?",blue)}
        {!cone&&<>{label(21,-95,"A")}{label(-10,19,"H")}{label(128,19,"B")}</>}
      </g>
    </>;
  }
  if(id==="box-diagonal")return <>
    {line("M48 120H181L249 89V14L181 45H48V120M48 45L116 14H249M181 45V120",blue,1.7)}
    {line("M48 120L116 89H249M116 89V14",muted,1,true)}
    {line("M48 120L249 89",green,2.6,i===0)}
    {i>0&&line("M249 89V14",green,3)}
    {i===2&&line("M48 120L249 14",gold,3)}
    {label(116,137,4)}{label(225,121,3)}{label(268,57,12)}
    {i>0&&label(142,99,5,green)}{i===2&&label(142,62,13,gold)}
  </>;
  if(id==="cylinder")return <>
    <path d="M28 35V109a37 14 0 0 0 74 0V35" fill={wash} stroke={blue} strokeWidth="2"/>
    <ellipse cx="65" cy="35" rx="37" ry="14" fill={paper} stroke={blue} strokeWidth="2"/>
    {line("M65 35H102",green,2.5)}{label(82,16,2,green)}
    {label(15,77,5)}{line("M102 35V109",gold,2,true)}
    {i>0?<><rect x="135" y="42" width="150.8" height="60" rx="2" stroke={green} fill={mint} strokeWidth="2"/>
      {label(210,34,"4π",green)}{label(123,77,5,green)}
      {label(211,77,i===2?"20π см²":"этикетка",green)}</>:
      <>{line("M108 70H148",gold,1.5,true)}{label(211,75,"линия разреза",gold)}</>}
  </>;
  if(id==="space-point")return <>
    {line("M35 8V126H265")}{label(59,13,"z")}{line("M68 106L245 18",blue,3)}
    {[[68,106,2,"A"],[245,18,10,"B"],[156.5,62,6,"M"]].map(([x,y,z,n],j)=>
      <g key={n} opacity={j<2||i?1:0}>{line(`M35 ${y}H${x}`,muted,1,true)}
        {label(17,Number(y)+5,j===2&&i<2?"?":z)}
        {dot(Number(x),Number(y),j===2?green:blue)}{label(Number(x)+14,Number(y)+7,n)}</g>)}
    {i>0&&line("M45 18h7v44h-7m7 0v44h-7",green,2)}
  </>;
  if(id==="probability")return <>
    {[0,1].map(k=><g key={k} transform={"translate(0 "+k*68+")"}>
      <circle cx="43" cy="38" r="21" stroke={blue} fill={wash}/>{label(43,43,k?"Р":"О",blue)}
      {i>0&&[0,1].map(j=>{
        const good=i===2&&k!==j,y=20+j*34;
        return <g key={j}>{line(`M65 38H114L169 ${y}H195`,good?green:muted,good?2.6:1)}
          <rect x="195" y={y-14} width="66" height="28" rx="9" fill={good?mint:paper} stroke={good?green:muted}/>
          {label(228,y+5,(k?"Р":"О")+(j?"Р":"О"),good?green:ink)}
          {good&&label(277,y+5,"✓",green)}</g>})}
    </g>)}
    {!i&&label(184,76,"первый бросок")}
  </>;
  if(id==="sequences")return <>{[3,7,11].map((n,j)=><g key={j} opacity={j<=i?1:.12}>
    {range(n).map(k=><g key={k} transform={`translate(${44+21*k} ${12+45*j})`}>
      <rect width="17" height="19" rx="5" fill={j&&k>=n-4?green:blue}/>{line("M1 14H16",paper,1.5)}</g>)}
    {label(18,27+45*j,j+1)}{label(55+21*n,27+45*j,n)}
  </g>)}</>;
  if(id==="logarithms")return <>{range(4).map(j=><g key={j} opacity={i||!j?1:.14}>
    {range(2**j).map(k=><circle key={k} cx={43+71*j+(k%2-(j ? .5 : 0))*20} cy={61+(Math.floor(k/2)-(Math.ceil(2**j/2)-1)/2)*21} r="8" fill={j===3?green:blue}/>)}
    {j<3&&label(79+71*j,66,"→",muted)}{label(43+71*j,126,(i===2?["2⁰","2¹","2²","2³"][j]+" = ":"")+2**j)}
  </g>)}</>;
  if(id==="nested"||id==="inverse-map"){
    const inv=id==="inverse-map";
    const rows=inv?[["?","×2","?","+3","17"],["17","−3","14","÷2","7"]]:[["2","+3","5","²","25"],["2","²","4","+3","7"]];
    return <>{rows.map((row,j)=><g key={j} transform={"translate(0 "+(40+j*64)+")"} opacity={(!j||i>=(inv?1:2))?1:.16}>
      {row.map((s,k)=>{
        const x=31+k*59;
        if(k%2)return <g key={k}>{line(`M${x-34} 3h66l-6 -5m6 5l-6 5`,muted,1.6)}{label(x,-6,s==="²"?"квадрат":s,j?green:blue)}</g>;
        const hide=inv?j===1&&k===4&&i<2:!i&&k>0;
        return <g key={k}><rect x={x-23} y="-18" width="46" height="36" rx="9" stroke={j?green:blue} fill={j?mint:wash}/>
          {label(x,5,hide?"?":s)}</g>
      })}
    </g>)}</>;
  }
  return null;
}

export function SeniorPicture({id,frame,value}:{id:string;frame:number;value?:number}){
  return <svg className={styles.plot} data-adjusting={value!==undefined||undefined} viewBox="0 0 300 144" width="300" height="144" aria-hidden="true">
    <Plot id={id} i={frame} v={value}/>
  </svg>;
}
