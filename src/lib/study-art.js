// Coordinates are in CSS pixels. The caller handles device pixel ratio.
const {PI,sin,cos,exp,abs,pow}=Math, tau=2*PI;
function stroke(c,points,color,width=1,alpha=1) {
  c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();
  for(const p of points)c.lineTo(p[0],p[1]);
  c.stroke();c.globalAlpha=1;
}
function dot(c,x,y,r,color,alpha=1) {
  c.fillStyle=color;c.globalAlpha=alpha;c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.globalAlpha=1
}
function spot(c,x,y,r,color,alpha) {
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+"00");
  c.fillStyle=g;c.globalAlpha=alpha;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=1
}
function graph(c,w,h,t,dark,small,focus) {
  const k=Math.min(w/300,h/245);
  c.translate(w*.5,h*.5);c.scale(k,k);
  const ink=dark?'#a4c9ff':'#446ebd',axis=dark?'#b2cafa':'#5477b5',teal=dark?'#7ae1ca':'#178f94';
  const curve=x=>[35*(x-2.5),-16-(x-1)*(x-4)*27];
  for(let i=-7;i<=7;i++)for(let j=-5;j<=5;j++){
    const a=exp(-i*i/26-j*j/16);
    dot(c,17.5*i,-16+18*j,1.05,axis,a*.48)
  }
  const xlo=-87.5,zero=-16;
  stroke(c,[[-129,zero],[130,zero],[125,zero-3],[130,zero],[125,zero+3]],axis,1.25,.65);
  stroke(c,[[xlo,83],[xlo,-92],[xlo-3,-87],[xlo,-92],[xlo+3,-87]],axis,1.25,.65);
  const plot=Array.from({length:151},(_,i)=>curve(.25+4.5*i/150));
  const g=c.createLinearGradient(-80,0,80,0);
  g.addColorStop(0,ink+'20');g.addColorStop(.18,ink);g.addColorStop(.55,dark?'#8bb8ff':'#426bd0');g.addColorStop(.82,teal);g.addColorStop(1,teal+'20');
  c.fillStyle=dark?'#729bfa1a':'#689cf21c';c.beginPath();
  for(let i=0;i<=100;i++)c.lineTo(...curve(1+3*i/100));c.fill();
  stroke(c,plot,g,small?3.6:2.6);
  for(let x of [1,4]){
    const [u,v]=curve(x);const col=x===1?ink:teal;
    dot(c,u,v,10,col,.12);dot(c,u,v,5.7,dark?'#1d2536':'#f7fbff');dot(c,u,v,4.2,col);
    if(!small||w>=116){c.fillStyle=col;c.font=small?'600 23px Inter,sans-serif':'600 15px Inter, sans-serif';c.textAlign='center';c.fillText(x,u+(x===1?-14:14),v+(small?30:21))}
  }
  const a=2.5+1.995*sin(t*.75+focus.x*.4);
  const [x,y]=curve(a);
  c.setLineDash([3,4]);stroke(c,[[x,zero],[x,y],[xlo,y]],ink,1,.45);c.setLineDash([]);
  dot(c,x,y,9,ink,.18);dot(c,x,y,4.2,dark?'#eff5ff':'#264f99');
  if(!small){
    c.fillStyle=ink;c.textAlign="center";c.font='italic 16px Georgia,serif';c.fillText("x² − 5x + 4",0,87)
    c.font='italic 14px Georgia,serif';c.fillText("x",131,-26);c.fillText("y",xlo+12,-87)
  }
}
// Closed parametric tube. The material stays attached to the surface while it rotates.
function orbit(c,w,h,t,dark,small,focus) {
  const K=Math.min(w,h)*.405;
  c.translate(w*.5,h*.49);
  const a=.75+.14*sin(t*.54)-focus.y*.23, b=-.47+.14*cos(t*.42)+focus.x*.34;
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
  const m=small?48:72,n=small?14:22;
  const mesh=[],faces=[];
  for(let i=0;i<m;i++){
    const u=tau*i/m;
    const ring=[];
    mesh.push(ring);
    for(let j=0;j<n;j++){
      const v=j/n*tau,theta=u+t*.155;
      const rad=.73+.075*cos(3*u),r=.24+.055*sin(3*u);
      const x=(rad+r*cos(v))*cos(theta),y=(rad+r*cos(v))*sin(theta),z=.29*sin(3*u)+r*sin(v);
      const Y=y*ca-z*sa,Z=y*sa+z*ca;
      const X=x*cb-Y*sb,H=x*sb+Y*cb;
      const s=K*4.5/(4.5-Z);
      ring.push([X*s,H*s,Z]);
    }
  }
  for(let i=0;i<m;i++) for(let j=0;j<n;j++) {
    const row=mesh[i],next=mesh[(i+1)%m],k=(j+1)%n;
    const p=row[j],q=next[j],r=next[k],s=row[k];
    const x1=q[0]-p[0],y1=q[1]-p[1],x2=s[0]-p[0],y2=s[1]-p[1];
    const nz=x1*y2-y1*x2;
    if(nz<=0)continue;
    const z1=K*(q[2]-p[2]),z2=K*(s[2]-p[2]);
    const nx=y1*z2-z1*y2,ny=z1*x2-x1*z2;
    const brightness=(-.4*nx-.65*ny+.64*nz)/Math.hypot(nx,ny,nz);
    faces.push({p,q,r,s,i,j,z:(p[2]+q[2]+r[2]+s[2])/4,brightness});
  }
  faces.sort((a,b)=>a.z-b.z);
  c.save();c.translate(0,K*.99);c.scale(1,.12);spot(c,0,0,K*.84,dark?'#000000':'#4865b8',.24);c.restore();
  c.lineJoin="round";
  for(const {p,q,r,s,i,j,z,brightness} of faces) {
    const light=Math.min(1,Math.max(0,.47+.44*brightness+.16*z));
    const hue=216+18*sin(i/m*tau*2+t*.15)+7*z;
    const mat='hsl('+hue+' '+(dark?70:65)+'% '+((dark?28:39)+light*(dark?50:51))+'%)';
    c.globalAlpha=1;c.fillStyle=mat;c.strokeStyle=mat;c.lineWidth=1.2;c.beginPath();
    c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(r[0],r[1]);c.lineTo(s[0],s[1]);c.closePath();c.fill();c.stroke();
    stroke(c,[p,q],'#f6fbff',small?.55:.85,.35+light*.35);
    if(i%2===0)stroke(c,[p,s],'#f4fbff',small?.45:.68,.4);
  }
}
function waves(c,w,h,t,dark,small,focus) {
  const g=c.createLinearGradient(0,0,w,h*.33);
  g.addColorStop(0,'#9895eb00');g.addColorStop(.33,dark?'#b29bf8':'#9383e0');g.addColorStop(.68,dark?'#82baff':'#518ae1');g.addColorStop(1,dark?'#69dece':'#309eaa');
  const cx=w*(.75+.05*sin(t*.52));
  spot(c,cx,h*.42,h*.59,dark?'#399ba8':'#92e8d8',.24);
  spot(c,w*.46,h*.7,h*.53,dark?'#746fdb':'#bdb1ff',.25);
  const n=small?20:37;
  for(let i=0;i<n;i++){
    const f=i/(n-1),points=[];
    for(let j=0;j<=116;j++){
      const u=j/116, x=w*u;
      const amp=(.12+.19*u)*(.82+.15*sin(f*3+t*.23));
      const y=h*(.51+(.24+.14*cos(7*u+t*.6))*(f-.5)+amp*sin(6.1*u+f*2.9+1.62+.54*sin(t*.62))+.055*cos(u*11-f*1.82-t*.42)-.14*(u-.5)+focus.y*.07*u);
      points.push([x,h*(.5+.48*Math.tanh((y/h-.5)*2.45))]);
    }
    stroke(c,points,g,small?.95:.94,.29+.4*pow(abs(f*2-1),1.2));
  }
}
function sideDiagram(c,w,h,t,dark,mode){
  const ink=dark?'#96b9f9':'#557bca',alt=dark?'#82d7c8':'#339b92';
  const k=Math.min(w/175,h/128);
  c.translate(w/2,h/2);c.scale(k,k);
  const line=(pts,col=ink,a=.7)=>stroke(c,pts,col,1.15,a);
  if(mode===1){
    const r=43;
    const pt=a=>[cos(a)*r,sin(a)*r];
    line(Array.from({length:91},(_,i)=>pt(i*tau/90)),ink,.46);
    const p=pt(-1.08+.62*sin(.57*t)),b=pt(.27),a=pt(PI+.27);
    line([a,p,b,a]);line([[0,0],p],alt);
    const vec=q=>{const x=q[0]-p[0],y=q[1]-p[1],k=7/Math.hypot(x,y);return [x*k,y*k]};
    const [x,y]=vec(a),[u,v]=vec(b);line([[p[0]+x,p[1]+y],[p[0]+x+u,p[1]+y+v],[p[0]+u,p[1]+v]],alt);
    for(const q of [a,b,p])dot(c,...q,2.9,ink);
    dot(c,0,0,2.5,alt);
    if(w>125 && h>100){
      c.fillStyle=ink;c.textAlign='center';c.font='italic 11px Georgia,serif';
      for(const [q,label] of [[a,'A'],[b,'B'],[p,'C']])c.fillText(label,q[0]*1.24,q[1]*1.24+3);
    }
  }else{
    for(let i=0;i<21;i++){
      const a=t*.18+i*PI/21;
      const pts=Array.from({length:71},(_,j)=>{
        const b=tau*j/70,x=42*cos(b)*cos(a),y=42*sin(b),z=42*cos(b)*sin(a);
        return [x*.87-y*.49,(x*.49+y*.87)*.74+z*.67]});
      line(pts,i%4===0?alt:ink,.39);
    }
  }
}



// Regular icosahedron. Each edge has length 2 before normalisation.
const phi=(1+Math.sqrt(5))/2;
const vertices=[-1,1].flatMap(a=>[-phi,phi].flatMap(b=>[[0,a,b],[a,b,0],[b,0,a]]));
const faces=[];
function edge(a,b){return Math.hypot(...vertices[a].map((v,k)=>v-vertices[b][k]))<2.01}
for(let i=0;i<12;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
  if(edge(i,j)&&edge(j,k)&&edge(i,k))faces.push([i,j,k]);
}
function crystal(c,w,h,t,dark,small,focus){
  const size=Math.min(w,h)*.413;
  const a=t*.225+focus.x*.32,b=.42+.23*sin(t*.4)+focus.y*.26;
  c.translate(w*.5,h*.5);
  const pts=vertices.map(([x,y,z])=>{
    const u=x*cos(a)+z*sin(a),v=z*cos(a)-x*sin(a);
    const depth=(v*cos(b)+y*sin(b))/Math.hypot(1,phi);
    const scale=size/Math.hypot(1,phi)/(1-.12*depth);
    return [u*scale,(y*cos(b)-v*sin(b))*scale,depth];
  });
  spot(c,0,0,size*1.25,dark?'#3e70c8':'#bddbff',.3);
  const layers=faces.map(face=>{
    const [p,q,r]=face.map(i=>pts[i]);
    return {p,q,r,z:(p[2]+q[2]+r[2])/3,x:(p[0]+q[0]+r[0])/(size*3),y:(p[1]+q[1]+r[1])/(size*3)};
  }).sort((a,b)=>a.z-b.z);
  for(const {p,q,r,z,x,y} of layers){
    const hue=211+38*x+16*y;
    const light=(dark?47:69)-20*y+7*z;
    const fill=c.createLinearGradient(p[0],p[1],q[0],q[1]);
    fill.addColorStop(0,`hsl(${hue} 76% ${light+6}%)`);
    fill.addColorStop(1,`hsl(${hue+12} 72% ${light-9}%)`);
    c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(r[0],r[1]);c.closePath();
    c.globalAlpha=z>0?.76:.26;c.fillStyle=fill;c.fill();
    stroke(c,[p,q,r,p],dark?'#d4fbff':'#ffffff',small?.85:1.35,z>0?.8:.32);
  }
  for(const [x,y,z] of pts)if(z>0)dot(c,x,y,small?1.6:2.6,'#f3feff',.96);
}

// Fermat's spiral sampled at the golden angle. The radius of each seed is fixed.
function seeds(c,w,h,t,dark,small,focus){
  const size=Math.min(w,h)*.412,n=small?121:300;
  const angle=PI*(3-Math.sqrt(5));
  c.translate(w*.5,h*.5);
  spot(c,0,0,size*1.19,dark?'#5f89df':'#aadfef',.18);
  for(let i=n-1;i>=0;i--){
    const u=Math.sqrt(i/n),theta=i*angle+t*.081+focus.x*.085;
    const wave=.5+.5*cos(8*u-t*1.13+focus.y*.7);
    const radius=size*u,x=radius*cos(theta),y=radius*sin(theta);
    const hue=181+65*u+10*cos(theta);
    const fill=`hsl(${hue} ${dark?79:64}% ${(dark?67:43)+wave*10}%)`;
    const r=size/Math.sqrt(n)*(.32+u*.32+wave*.17);
    c.save();c.translate(x,y);c.rotate(theta+.58);
    c.scale(1.16,.76);dot(c,0,0,r,fill,(.75+.22*wave)*(1-.55*Math.pow(u,12)));c.restore();
  }
}

// Hypotrochoid, R = 8, r = 3. The curve closes after three revolutions.
function rosette(c,w,h,t,dark,small,focus){
  const radius=Math.min(w,h)*.412;
  c.translate(w*.5,h*.5);c.rotate(.14+focus.x*.1);
  const color=dark?'#99e8ee':'#2365b8';
  const g=c.createLinearGradient(-radius,-radius*.45,radius,radius*.45);
  g.addColorStop(0,dark?'#c9aaff':'#9372df');g.addColorStop(.48,dark?'#8cbcff':'#406cd3');g.addColorStop(1,dark?'#61e5cc':'#0c9f9d');
  const phase=t*.102, pen=t*1.08, amp=9.2+.34*sin(t*.44)+.15*focus.y;
  const point=(u,d)=>[(5*cos(3*u+phase)+d*cos(5*u-phase))*radius/14.8,(5*sin(3*u+phase)-d*sin(5*u-phase))*radius/14.8];
  const n=small?6:11;
  for(let i=n;i>=0;i--){
    const f=i/n,pts=[];
    for(let j=0;j<=288;j++)pts.push(point(j*tau/288,amp-f*2.2));
    stroke(c,pts,g,i===0?(small?1.35:2):.92,i===0?.94:.45-.25*f);
  }
  const tip=point(pen/3,amp);
  dot(c,...tip,small?6:10,color,.17);
  dot(c,...tip,small?3.4:5.3,dark?'#17233d':'#ffffff');
  dot(c,...tip,small?2.3:3.8,color);
}

export function drawStudyArt(c,w,h,t,dark,focus,mode,side){
  const small=w<198||h<160;
  c.save();c.lineCap='round';c.lineJoin='round';
  if(side && mode<=2)sideDiagram(c,w,h,t,dark,mode);
  else [graph,orbit,waves,crystal,seeds,rosette][mode-1](c,w,h,t,dark,small,focus);
  c.restore();
}
