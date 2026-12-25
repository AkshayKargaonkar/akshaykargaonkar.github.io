/* The journey strip: three line drawings that play one after another, left to right. */
{
const INK='#ececee',GOLD='#ffdb70',SOFT='rgba(255,255,255,.2)',BODY='#1f1f21',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let thick=1;
const mix=k=>{k=Math.min(1,Math.max(0,k));return`rgb(${236+19*k|0},${236-17*k|0},${238-126*k|0})`};
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)},{sin,cos,PI,hypot,min,max}=Math;
const line=(c,p,col,w,shut)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(shut)c.closePath();c.strokeStyle=col;c.lineWidth=w*thick;c.stroke()};
const dot=(c,x,y,r,fill,col=INK,w=2.4)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();if(w){c.strokeStyle=col;c.lineWidth=w*thick;c.stroke()}};

/* 1. Space frame. Side-view nodes are traced from the Formula Student chassis drawing; half-widths give it depth. */
const N={A:[64,387,75],B:[64,554,75],C:[236,462,105],D:[225,553,105],E:[318,553,115],F:[427,462,130],G:[429,554,130],H:[422,290,85],I:[730,463,165],J:[656,596,120],K:[901,463,140],L:[901,556,130],M:[846,82,50],S:[854,157,62],T:[886,320,105],O:[1114,428,85],P:[1120,463,85],Q:[1074,556,85]};
const side='AH AC AF AB BC CD CE CF EF BG HF FG FI GI GJ IJ IL JL IK IS MK KL TO OP KP KQ LQ PQ'.split(' '),across='A B H F G I J K L M T P Q'.split(' ');
const tubes=[...side.flatMap(s=>[[s[0],1,s[1],1],[s[0],-1,s[1],-1]]),...across.map(n=>[n,1,n,-1])].map(m=>[...m,(N[m[0]][0]+N[m[2]][0])/2]).sort((a,b)=>a[4]-b[4]);
const frame=(c,t)=>{
  const a=-.75+.32*ease(t/5),tilt=.3,load=sin(PI*ease((t-2.4)/2.2))**2,wave=-400+(t-2.1)*700;
  const at=(x,y,z)=>{y+=20*load*sin(PI*(x-64)/1056);x=(x-600)*.335;y=(y-400)*.335;z*=.335;const X=x*cos(a)+z*sin(a),Z=z*cos(a)-x*sin(a);return[200+X,150+y*cos(tilt)+Z*sin(tilt),Z]};
  for(const[wx,wr]of[[225,82],[1000,86]])for(const z of[-215,215]){const p=[];for(let i=0;i<=40;i++)p.push(at(wx+wr*cos(i*PI/20),552+wr*sin(i*PI/20),z));line(c,p,SOFT,1.6)}
  tubes.forEach((m,i)=>{const p=at(N[m[0]][0],N[m[0]][1],N[m[0]][2]*m[1]),q=at(N[m[2]][0],N[m[2]][1],N[m[2]][2]*m[3]);
    const u=ease((t-i*.027)/.6);c.globalAlpha=.16;if(u<1)line(c,[p,q],INK,1.6);if(!u)return;const k=Math.exp(-(((m[4]-wave)/150)**2)),far=(p[2]+q[2])/2<0;
    c.globalAlpha=far?.42+.4*k:1;line(c,[p,[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]],mix(k),(far?1.8:2.5)+1.2*k)});
  c.globalAlpha=1};

/* 2. Turning. A tool follows the profile, then a caliper closes on the finished part. */
const prof=[[70,30],[118,30],[118,24],[130,24],[130,52],[214,52],[236,40],[276,40],[276,31],[322,31]],rAt=x=>{for(let i=1;i<prof.length;i++){const[p,r]=prof[i-1],[q,s]=prof[i];if(x<=q&&q>p)return r+(s-r)*(x-p)/(q-p)}return 31};
const Y=158,RAW=62;
const turn=(c,t)=>{
  const cut=ease(t/3.4),tx=322-252*cut,done=t>3.4,grip=ease((t-3.6)/.6),phi=t*3.2;
  line(c,[[34,Y],[366,Y]],SOFT,1.4);
  c.fillStyle=BODY;c.beginPath();c.roundRect(40,Y-78,30,156,8);c.fill();c.strokeStyle=INK;c.lineWidth=2.4*thick;c.stroke();
  for(const j of[-46,34])c.strokeRect(70,Y+j,12,12);
  const top=[[tx,rAt(tx+.01)]];for(const p of prof)if(p[0]>tx)top.push(p);
  const body=[...top.map(p=>[p[0],Y-p[1]]),...[...top].reverse().map(p=>[p[0],Y+p[1]])];
  if(tx>70.5){c.fillStyle='rgba(255,219,112,.09)';c.beginPath();c.rect(70,Y-RAW,tx-70,RAW*2);c.fill();line(c,[[70,Y-RAW],[tx,Y-RAW],[tx,Y+RAW],[70,Y+RAW]],'rgba(255,219,112,.4)',2)}
  c.beginPath();body.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=BODY;c.fill();
  for(let k=0;k<9;k++){const g=phi+k*PI*2/9;if(cos(g)<0)continue;const s=sin(g);line(c,top.map(p=>[p[0],Y+p[1]*s]),`rgba(255,255,255,${.05+.13*cos(g)})`,1.4)}
  for(const[p,r]of top)line(c,[[p,Y-r],[p,Y+r]],'rgba(255,255,255,.28)',1.4);
  line(c,body,INK,2.5,true);
  line(c,top.map(p=>[p[0],Y-p[1]]),GOLD,3.6);
  if(!done){const ty=Y-rAt(tx+.01);
    for(let i=0;i<7;i++){const v=(t*1.7+i/7)%1;dot(c,tx-6-v*26-i*2,ty-8-60*v+80*v*v,1.7,GOLD,'',0)}
    c.beginPath();c.moveTo(tx,ty);c.lineTo(tx-9,ty-17);c.lineTo(tx+13,ty-17);c.closePath();c.fillStyle=GOLD;c.fill();
    c.fillStyle=BODY;c.beginPath();c.roundRect(tx-12,ty-17-46,28,46,5);c.fill();c.strokeStyle=INK;c.lineWidth=2.4*thick;c.stroke()}
  if(grip>0){const g=(1-grip)*26,x=172;for(const d of[-1,1]){const y=Y+d*(52+g);c.fillStyle=BODY;c.beginPath();c.moveTo(x-9,y);c.lineTo(x+9,y);c.lineTo(x+9,y+d*26);c.lineTo(x-9,y+d*34);c.closePath();c.fill();line(c,[[x-9,y],[x+9,y],[x+9,y+d*26],[x-9,y+d*34]],GOLD,2.4,true)}
    line(c,[[x-9,Y-86-g],[x-9,Y-112],[352,Y-112]],GOLD,2.4);line(c,[[352,Y-112],[352,Y+112],[x-9,Y+112],[x-9,Y+86+g]],GOLD,2.4)}
  c.globalAlpha=1};

/* 3. Two-link arm solved with inverse kinematics. It moves a block, or reaches for the pointer. */
const base=[200,232],L1=104,L2=92;
const stops=[[0,150,110],[1,92,196],[1.5,92,196],[2.5,130,96],[3.6,290,104],[4.5,308,196],[4.9,308,196],[5.6,270,118]];
const pathAt=s=>{if(s>=5.6)return[270,118];let i=1;while(stops[i][0]<=s)i++;const[a,ax,ay]=stops[i-1],[b,bx,by]=stops[i],u=ease((s-a)/(b-a));return[ax+(bx-ax)*u,ay+(by-ay)*u]};
const limb=(c,p,q,w)=>{c.lineCap='round';line(c,[p,q],INK,(w+4.8*thick)/thick);line(c,[p,q],BODY,w/thick)};
const arm=(c,t)=>{
  const hand=pathAt(t);
  let dx=hand[0]-base[0],dy=hand[1]-24-(base[1]-26);const d=min(max(hypot(dx,dy),42),L1+L2-4),g=Math.atan2(dy,dx);
  const e=Math.acos((L1*L1+d*d-L2*L2)/(2*L1*d)),up=dx<0?1:-1,B=[base[0],base[1]-26],q=g+e*up,E=[B[0]+L1*cos(q),B[1]+L1*sin(q)],W=[B[0]+d*cos(g),B[1]+d*sin(g)];
  line(c,[[36,base[1]],[364,base[1]]],SOFT,1.6);
  const carry=t>1.3&&t<4.7,grab=ease((t-1.1)/.25)*(1-ease((t-4.65)/.25));
  const box=(x,y)=>{const p=[[-13,5],[-6,5],[-6,11],[6,11],[9,7],[14,7]];c.beginPath();p.forEach(q=>c.lineTo(x+q[0],y-q[1]));[...p].reverse().forEach(q=>c.lineTo(x+q[0],y+q[1]));c.closePath();c.fillStyle=GOLD;c.fill()};
  if(!carry)box(t<=1.3?92:308,base[1]-12);
  for(let i=1;i<26;i++){const p=t-i*.045,q=p-.045;if(q<0||p>5.6)continue;const a=pathAt(p),b=pathAt(q);c.globalAlpha=(1-i/26)*.6;line(c,[a,b],GOLD,2)}c.globalAlpha=1;
  if(carry)box(W[0],W[1]+23);
  c.fillStyle=BODY;c.beginPath();c.moveTo(base[0]-34,base[1]);c.lineTo(base[0]-19,base[1]-32);c.lineTo(base[0]+19,base[1]-32);c.lineTo(base[0]+34,base[1]);c.closePath();c.fill();c.strokeStyle=INK;c.lineWidth=2.4*thick;c.stroke();
  limb(c,B,E,21);limb(c,E,W,15);dot(c,...B,15,BODY);dot(c,...B,5,GOLD,'',0);dot(c,...E,12,BODY);dot(c,...E,4,GOLD,'',0);
  const o=18-5*grab;for(const m of[-1,1])line(c,[[W[0],W[1]+4],[W[0]+m*o,W[1]+9],[W[0]+m*o,W[1]+27]],INK,3);dot(c,...W,8,BODY)};

/* Clock: one stage plays at a time and the gold rail carries on to the next */
const box=document.querySelector('.journey'),rail=box.querySelector('.journey-rail'),fill=rail.firstElementChild,btn=box.querySelector('.journey-pause');
const acts={frame,turn,arm},LEN=[5.4,5.2,7.4],MOVE=.8;
const stages=[...box.querySelectorAll('[data-stage]')].map(el=>{const cv=el.querySelector('canvas');return{el,cv,c:cv.getContext('2d'),f:acts[cv.dataset.act]}});
const paint=(i,t)=>{const s=stages[i],w=s.cv.clientWidth,r=min(devicePixelRatio||1,2);if(!w)return;const W=Math.round(w*r),H=Math.round(w*.75*r);if(s.cv.width!==W||s.cv.height!==H){s.cv.width=W;s.cv.height=H}
  thick=min(max(230/w,1),1.9);const c=s.c;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.setTransform(W/400,0,0,W/400,0,0);c.lineCap=c.lineJoin='round';s.f(c,t)};
let at=0,t=0,run=!still,view=false,id=0,last=0;
const lay=()=>{const n=stages[0].el.querySelector('.stage-node');rail.style.top=n.offsetTop+n.offsetHeight/2-1+'px'};
const mark=()=>stages.forEach((s,i)=>{s.el.classList.toggle('on',still||i===at);s.el.classList.toggle('done',i<at)});
const bar=()=>{fill.style.width=(still?100:min(100,(at+ease((t-LEN[at]+MOVE)/MOVE))*40))+'%'};
const all=()=>{lay();stages.forEach((s,i)=>paint(i,!still&&i===at?t:9));bar()};
const tick=now=>{const dt=min((now-last)/1000,.05);last=now;t+=dt;
  if(t>=LEN[at]){paint(at,9);at=(at+1)%3;t=0;mark()}
  paint(at,t);bar();id=run&&view?requestAnimationFrame(tick):0};
const wake=()=>{if(run&&view&&!id){last=performance.now();id=requestAnimationFrame(tick)}};
const show=()=>{btn.innerHTML=run?'<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>';btn.setAttribute('aria-label',run?'Pause animation':'Play animation')};
btn.onclick=()=>{run=!run;show();wake()};if(still)btn.hidden=true;
stages.forEach((s,i)=>s.el.onclick=()=>{if(still)return;paint(at,9);at=i;t=0;run=true;show();mark();wake()});
const seen=new IntersectionObserver(e=>{view=e[e.length-1].isIntersecting;wake()},{threshold:.15});seen.observe(box);
const fit=new ResizeObserver(all);fit.observe(box);
show();mark();all();
}
