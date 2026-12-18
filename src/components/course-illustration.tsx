import type { CourseState } from "@/lib/school-catalog";

function Plane() {
  return <>
    <circle cx="111" cy="73" r="56" fill="currentColor" fillOpacity=".06"/>
    <path d="M17 89H194M86 139V9M58 73H173M111 17V129" strokeDasharray="3 5" opacity=".44"/>
    <path d="M56 84L145 29L134 124Z" fill="currentColor" fillOpacity=".13"/>
    <path d="M56 84L145 29L134 124Z" stroke="currentColor" strokeWidth="2.4"/>
    <path d="M56 84L111 73 145 29" strokeDasharray="4 4"/>
    <path d="M138 63A29 29 0 0 1 124 99" stroke="var(--spot)" strokeWidth="3"/>
    <path d="M78 70A26 26 0 0 1 79 96" strokeWidth="2"/>
    {[[56,84],[145,29],[134,124],[111,73]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i===3?3:5} fill={i===1?"var(--spot)":"currentColor"} stroke="var(--paper)" strokeWidth="1.5"/>)}
  </>;
}

function Wave() {
  return <g transform="translate(2 0) scale(.97 1)">
    <path d="M12 78H202M60 11V137M22 34H182M22 122H182" opacity=".5" strokeDasharray="3 4"/>
    <path d="M22 122C48 122 72 34 98 34S148 122 174 122Q187 122 200 100" strokeWidth="2.8"/>
    <path d="M22 93C48 93 72 63 98 63S148 93 174 93Q187 93 200 85.5" stroke="var(--spot)" strokeWidth="2.6"/>
    <path d="M60 78C73 56 85 34 98 34S123 56 136 78Z" fill="currentColor" fillOpacity=".13" stroke="none"/>
    <path d="M98 34V78M174 78V122" strokeDasharray="4 4"/>
    {[[60,78],[98,34],[174,122],[98,63]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4.5" fill={i===3?"var(--spot)":"currentColor"} stroke="var(--paper)" strokeWidth="1.5"/>)}
  </g>;
}

function Solid() {
  return <g transform="translate(112 74) rotate(-22)">
    <path d="M0 -70V79" strokeDasharray="3 4" opacity=".55"/>
    <path d="M0 -57L-56 43Q0 78 56 43Z" fill="currentColor" fillOpacity=".09" stroke="none"/>
    <path d="M0 -57L-56 43M0 -57L56 43M-56 43A56 17 0 0 0 56 43" strokeWidth="2.2"/>
    <path d="M-56 43A56 17 0 0 1 56 43" opacity=".7" strokeDasharray="4 4"/>
    {[-3,7,17,27].map(y=><ellipse key={y} cy={y} cx="0" rx={(57+y)*.56} ry={(57+y)*.17} opacity=".45"/>)}
    <ellipse cy="-13" cx="0" rx="24.64" ry="7.48" stroke="var(--spot)" strokeWidth="2.4" fill="var(--spot)" fillOpacity=".24"/>
    <circle cy="-57" r="4" fill="currentColor"/>
    <path d="M0 43H56M0 36H7V43" />
  </g>;
}

function OlympiadCup(){
  return <g transform="translate(107 0)" strokeWidth="2.6" strokeLinejoin="round">
    <path d="M-72 26H72M-60 124H60M0 9V138" strokeDasharray="3 5" strokeWidth="1.3" opacity=".34"/>
    <path d="M-36 37H-58C-58 61-47 73-25 75M36 37H58C58 61 47 73 25 75" strokeWidth="3.4"/>
    <path d="M-6 91Q-5 108-19 114H19Q5 108 6 91Z" fill="var(--paper)"/>
    <path d="M-37 28C-36 69-26 94 0 94S36 69 37 28Z" fill="var(--paper)"/>
    <path d="M-37 28C-36 69-26 94 0 94S36 69 37 28Z" fill="currentColor" fillOpacity=".10"/>
    <rect x="-41" y="21" width="82" height="9" rx="4.5" fill="var(--spot)" stroke="none"/>
    <path d="M-15 54Q-13 49-8 49H15M-6 49Q-6 65-11 73M7 49Q4 65 7 70Q10 75 15 70" strokeWidth="4.5"/>
    <rect x="-27" y="114" width="54" height="12" rx="3" fill="var(--paper)"/>
    <path d="M-9 120H9" stroke="var(--spot)" strokeWidth="4"/>
    <path d="M-33 126H33"/>
  </g>;
}

export function CourseIllustration({kind}:{kind:CourseState["illustration"]}){
  return <svg viewBox="0 0 210 148" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
    {kind==="plane"?<Plane/>:kind==="wave"?<Wave/>:kind==="solid"?<Solid/>:<OlympiadCup/>}
  </svg>;
}
