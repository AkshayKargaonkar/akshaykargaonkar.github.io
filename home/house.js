import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Sky} from 'three/addons/objects/Sky.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const CSS="\n:host{color-scheme:dark;--ink:#f3f2ee;--bg:rgba(22,22,21,.82);--line:rgba(255,255,255,.14);--acc:#ffe600}\n*{box-sizing:border-box;min-width:0}\n.host{margin:0;height:100%;overflow:hidden;background:#1a1a19;color:var(--ink);font:15px/1.4 \"Hanken Grotesk\",system-ui,sans-serif}\ncanvas{display:block;width:100vw;height:100vh;touch-action:none;outline:none}\nbutton,select,input{font:inherit;color:inherit}\nbutton{background:transparent;border:1px solid var(--line);border-radius:8px;padding:0 12px;min-height:38px;cursor:pointer;white-space:nowrap}\nbutton:hover{border-color:rgba(255,255,255,.4)}\nbutton.on{background:var(--acc);color:#111;border-color:var(--acc)}\nbutton:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:2px}\n#top{position:fixed;left:12px;top:12px;display:flex;gap:10px;align-items:center;background:var(--bg);padding:8px 14px;border-radius:10px;backdrop-filter:blur(8px);max-width:calc(100vw - 24px)}\n#top b{font-weight:600}\n#where{color:var(--acc)}\n#bar{position:fixed;left:50%;transform:translateX(-50%);bottom:12px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;background:var(--bg);padding:8px;border-radius:12px;backdrop-filter:blur(8px);width:max-content;max-width:calc(100vw - 16px)}\n.seg{display:flex;gap:4px;flex-wrap:wrap}\n.time{display:flex;align-items:center;gap:8px;padding:0 6px}\n.time input{width:130px;accent-color:var(--acc)}\n#help{position:fixed;inset:0;display:grid;place-items:center;pointer-events:none}\n#help div{background:var(--bg);padding:18px 22px;border-radius:14px;max-width:420px;text-align:center;backdrop-filter:blur(8px)}\n#help h2{margin:0 0 6px;font-size:22px;font-weight:600}\n#help p{margin:4px 0;color:#cfcdc6}\n#load{position:fixed;inset:0;display:grid;place-items:center;background:#1a1a19;z-index:9;font-size:18px}\n#panel{position:fixed;right:12px;top:12px;width:300px;max-height:calc(100vh - 110px);overflow:auto;background:var(--bg);border-radius:12px;padding:14px;backdrop-filter:blur(8px)}\n#panel h3{margin:0 0 2px;font-size:18px;font-weight:600}\n#panel h4{margin:14px 0 6px;font-size:13px;font-weight:500;color:#bdbab2}\n#panel .sub{color:#bdbab2;font-size:13px}\n.sw{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}\n.sw button{padding:0;min-height:36px;border-radius:6px;background-size:cover;background-position:center}\n.sw button.cur{outline:2px solid var(--acc);outline-offset:1px}\n.row{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}\n.row select{flex:1;min-height:38px;background:#2a2a28;border:1px solid var(--line);border-radius:8px;padding:0 8px}\n#panel textarea{width:100%;height:90px;background:#2a2a28;color:inherit;border:1px solid var(--line);border-radius:8px;font:12px/1.3 monospace}\n.note{font-size:13px;color:#bdbab2;margin-top:10px}\n#joy{position:fixed;left:24px;bottom:96px;width:120px;height:120px;border-radius:50%;border:1px solid var(--line);background:rgba(0,0,0,.25);display:none;touch-action:none}\n#joy i{position:absolute;left:40px;top:40px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.5)}\n#cross{position:fixed;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:rgba(255,255,255,.7);pointer-events:none;display:none}\n@media (max-width:700px){#top{font-size:13px}#panel{left:8px;right:8px;width:auto;top:auto;bottom:130px;max-height:45vh}.time input{width:90px}}\n@media (pointer:coarse){#joy{display:block}}\n\n#back{color:inherit;text-decoration:none;font-weight:600;margin-right:10px;opacity:.85}#built{opacity:.65;font-size:12px;margin-left:10px}#note{position:fixed;left:50%;top:56px;transform:translateX(-50%);background:rgba(20,22,24,.82);color:#fff;padding:7px 14px;border-radius:16px;font:13px system-ui;z-index:20;pointer-events:none}@media(max-width:700px){#built{display:none}}\n:host{--acc:#e9b77c}#top,#bar,#help,#cross{display:none!important}#panel{top:68px;background:rgba(34,25,18,.8);z-index:4}#note{z-index:20}",BODY="\n<div id=\"load\">Building the house from the plan…</div>\n\n<canvas id=\"c\" tabindex=\"0\"></canvas>\n<div id=\"top\"><a id=\"back\" href=\"index.html\">‹ 2D plan</a><b>House in 3D</b><span id=\"where\">Road</span><span id=\"built\"></span></div><div id=\"note\" hidden></div>\n<div id=\"cross\"></div>\n<div id=\"help\"><div><h2>Walk through the house</h2><p>Click to look around. Move with W A S D or the arrow keys, hold Shift to walk faster.</p><p>On a phone, drag to look and use the circle to walk.</p><p>Press Esc to get the cursor back.</p></div></div>\n<div id=\"bar\">\n  <div class=\"seg\" id=\"modes\"><button data-m=\"walk\" class=\"on\">Walk</button><button data-m=\"doll\">Dollhouse</button><button id=\"editBtn\" hidden>Edit finishes</button></div>\n  <div class=\"seg\" id=\"floors\"><button data-f=\"-1\">Road</button><button data-f=\"0\">Ground</button><button data-f=\"1\">First</button><button data-f=\"2\">Second</button><button data-f=\"3\">Terrace</button></div>\n  <label class=\"time\">Sun <input id=\"hour\" type=\"range\" min=\"5\" max=\"21\" step=\"0.25\" value=\"8.5\"><span id=\"hourv\">8:30</span></label>\n  <button id=\"hq\">Soft shadows on</button>\n  <button id=\"dl\" hidden>Download 3D model</button>\n</div>\n<div id=\"panel\" hidden></div>\n<div id=\"joy\"><i></i></div>\n\n";
export default async function(host,ENV){const root=host.attachShadow({mode:'open'});root.innerHTML='<style>'+CSS+'</style><div class="host">'+BODY+'</div>';ENV.root=root;await new Promise(r=>setTimeout(r,60));










{
const LV=[1.5,12,22.5,33];let FH=10.5;const SLB=0.5;
const mobile=matchMedia('(pointer:coarse)').matches;
const $=id=>root.getElementById(id);
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1:1.5));
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();const d=document.createElement('div');d.id='load';d.textContent='Your device ran out of graphics memory. Reload the page to continue.';root.append(d)});
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.62;
const ANISO=renderer.capabilities.getMaxAnisotropy();
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xd6dde2,260,1100);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,0.3,9000);
camera.rotation.order='YXZ';
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(new RoomEnvironment(),0.04).texture;
scene.environmentIntensity=0.5;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function vnoise(cells,seed){const r=rng(seed),g=new Float32Array(cells*cells);for(let i=0;i<g.length;i++)g[i]=r();const I=(a,b)=>g[((b%cells+cells)%cells)*cells+((a%cells+cells)%cells)];return(u,v)=>{const fx=u*cells,fy=v*cells,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);const a=I(x0,y0),b=I(x0+1,y0),c=I(x0,y0+1),d=I(x0+1,y0+1);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}}
function fbm(seed,oct){const f=oct.map((c,i)=>vnoise(c,seed+i*101));return(u,v)=>{let s=0,w=1,t=0;for(const q of f){s+=q(u,v)*w;t+=w;w*=.5}return s/t}}
function pix(S,fn,H=S){const c=document.createElement('canvas');c.width=S;c.height=H;const x=c.getContext('2d'),im=x.createImageData(S,H),d=im.data;for(let j=0;j<H;j++)for(let i=0;i<S;i++){const r=fn(i/S,j/H);const k=(j*S+i)*4;d[k]=r[0];d[k+1]=r[1];d[k+2]=r[2];d[k+3]=r[3]??255}x.putImageData(im,0,0);return c}
const grout=(u,v,nu,nv,e)=>{const a=(u*nu)%1,b=(v*nv)%1;return(a<e*nu||a>1-e*nu||b<e*nv||b>1-e*nv)}
const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
function marble(base,vein,seed,amp=1,tiles=2){const n=fbm(seed,[3,6,12,24]),m=fbm(seed+7,[16,48]);return pix(512,(u,v)=>{const t=n(u,v);const s=Math.pow(1-Math.abs(Math.sin(2*Math.PI*(u+2*v)+t*11)),22)*amp;const s2=Math.pow(1-Math.abs(Math.sin(2*Math.PI*(2*u-v)+t*7+3)),40)*amp*.6;const k=.94+.08*m(u,v);let c=base.map((b,i)=>(b*k)*(1-s-s2)+vein[i]*(s+s2));if(grout(u,v,tiles,tiles,.0025))c=mul(c,.8);return c})}
function planks(base,seed,var_=.3){const r=rng(seed),N=8,tone=[...Array(N)].map(()=>1-var_/2+r()*var_),off=[...Array(N)].map(()=>r()),n=fbm(seed+5,[4,16,64]);return pix(512,(u,v)=>{const p=Math.floor(u*N),lx=u*N-p;const gr=.86+.14*Math.sin(2*Math.PI*u*56+n(u,v)*26);let e=1;if(lx<.012||lx>.988)e=.55;const dv=Math.abs(v-off[p]);if(dv<.003||dv>.997)e=.6;const k=tone[p]*gr*e*(.92+.16*n(u*2%1,v));return mul(base,k)})}
function earthT(seed){const n=fbm(seed,[4,8,16,32]),m=fbm(seed+3,[64,128,256]),r=rng(seed),sh=Array.from({length:8},()=>.95+r()*.1);return pix(1024,(u,v)=>{const row=Math.floor(v*4),q=(u*2+(row%2)*.5)%2,col=Math.floor(q),fu=(q-col)*4,fv=(v*4-row)*2,k=sh[row*2+col]*(.84+.2*n((u+row*.25)%1,v)+.14*(m(u,v)-.5));const c=[166*k,157*k,143*k];return Math.min(fu,4-fu,fv,2-fv)<.012?mul(c,.76):c})}
function stoneT(base,seed,nu,nv,spots=0){const n=fbm(seed,[4,8,16,32]),m=fbm(seed+3,[32,64]);return pix(512,(u,v)=>{let k=.86+.22*n(u,v)+.06*(m(u,v)-.5);if(spots&&m(u,v)>.72)k*=.88;let c=mul(base,k);if(nu&&grout(u,v,nu,nv,.0025))c=mul(c,.72);return c})}
function bricks(seed){const r=rng(seed),n=fbm(seed,[16,64]),rows=16,per=6,tones=[...Array(rows*per*2)].map(()=>.78+r()*.35);return pix(512,(u,v)=>{const row=Math.floor(v*rows),off=row%2?.5/per:0,uu=(u+off)%1,col=Math.floor(uu*per);const lx=uu*per-col,ly=v*rows-row;if(lx<.05||ly<.12)return[190,185,175];const k=tones[row*per+col]*(.9+.2*n(u,v));return mul([168,78,52],k)})}
function slats(base,seed,N=16){const r=rng(seed),tone=[...Array(N)].map(()=>.8+r()*.35),n=fbm(seed,[8,32,64]);return pix(512,(u,v)=>{const p=Math.floor(u*N),lx=u*N-p;if(lx<.16)return mul(base,.18);const sh=lx<.3?.75:lx>.9?.85:1;const gr=.92+.08*Math.sin(2*Math.PI*u*120+n(u,v)*3)+.06*(n(u,v)-.5);return mul(base,tone[p]*gr*sh)})}
function slate(seed){const r=rng(seed),rows=12,n=fbm(seed,[8,32,96]);const cut=[...Array(rows)].map(()=>{const a=[];let x=0;while(x<1){a.push(x);x+=.12+r()*.25}return a});const tone=[...Array(400)].map(()=>.55+r()*.6);return pix(512,(u,v)=>{const row=Math.floor(v*rows),ly=v*rows-row;const c=cut[row];let j=0;while(j<c.length-1&&u>=c[j+1])j++;const lx=u-c[j];if(ly<.07||lx<.004)return[28,28,30];const k=tone[row*31+j]*(.8+.35*n(u,v));return mul([92,92,96],k)})}
function speckle(base,seed,cont=.5){const n=fbm(seed,[64,128,256]);return pix(512,(u,v)=>{const q=n(u,v);let k=1+(q-.5)*cont*2;if(q>.66)k*=1.9;return mul(base,k)})}
function fabricT(seed){const n=fbm(seed,[32,128]);return pix(256,(u,v)=>{const w=.92+.05*Math.sin(u*256*Math.PI)*Math.sin(v*256*Math.PI)+.06*(n(u,v)-.5);return[235*w,235*w,235*w]})}
function grainT(seed){const n=fbm(seed,[8,32]);return pix(256,(u,v)=>{const g=.9+.07*Math.sin(2*Math.PI*u*70+n(u,v)*4)+.08*(n(u*4%1,v)-.5);return[225*g,225*g,225*g]})}
function leafC(kind){const c=document.createElement('canvas');const W=kind==='frond'?96:128,H=kind==='frond'?512:256;c.width=W;c.height=H;const x=c.getContext('2d');x.lineCap='round';
 if(kind==='frond'){x.strokeStyle='#ddd';x.lineWidth=4;x.beginPath();x.moveTo(W/2,H);x.lineTo(W/2,4);x.stroke();x.lineWidth=5;for(let y=H-20;y>10;y-=9){const l=(W/2-4)*Math.sin(Math.PI*(1-y/H))*.95+6;x.strokeStyle=`hsl(90,10%,${70+Math.random()*25}%)`;x.beginPath();x.moveTo(W/2,y);x.lineTo(W/2-l,y-22);x.moveTo(W/2,y);x.lineTo(W/2+l,y-22);x.stroke()}}
 else if(kind==='big'){const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#bbb');g.addColorStop(.5,'#fff');g.addColorStop(1,'#bbb');x.fillStyle=g;x.beginPath();x.moveTo(W/2,H-2);x.bezierCurveTo(-W*.2,H*.6,W*.1,H*.08,W/2,2);x.bezierCurveTo(W*.9,H*.08,W*1.2,H*.6,W/2,H-2);x.fill();x.strokeStyle='rgba(120,120,120,.6)';x.lineWidth=2;x.beginPath();x.moveTo(W/2,H);x.lineTo(W/2,6);x.stroke();x.lineWidth=1;for(let y=30;y<H-20;y+=16){x.beginPath();x.moveTo(W/2,y+10);x.lineTo(W*.15,y-8);x.moveTo(W/2,y+10);x.lineTo(W*.85,y-8);x.stroke()}}
 else{const r=rng(9);for(let i=0;i<14;i++){const cx=20+r()*88,cy=20+r()*216,a=r()*Math.PI,s=.7+r()*.5;x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=`hsl(0,0%,${72+r()*28}%)`;x.beginPath();x.ellipse(0,0,10*s,22*s,0,0,7);x.fill();x.restore()}}
 return c}
const CAN={};const TX={};
function tex(name,ft,make){if(!CAN[name])CAN[name]=make();const t=new THREE.CanvasTexture(CAN[name]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;t.repeat.set(1/ft,1/ft);return t}
const MK={
 makrana:()=>marble([240,238,233],[150,150,156],11,1,2),
 katni:()=>marble([228,210,180],[166,134,96],12,.9,2),
 greyMarble:()=>marble([168,168,166],[235,235,235],13,1,2),
 vitGrey:()=>stoneT([162,162,158],14,2,4),
 earthTile:()=>earthT(33),
 vitWood:()=>planks([196,160,120],15,.18),
 teakFloor:()=>planks([150,96,58],16,.3),
 kota:()=>stoneT([118,134,126],17,2,2,1),
 granite:()=>speckle([34,34,36],18,.6),
 jais:()=>stoneT([214,192,158],19,2,2,1),
 terracotta:()=>stoneT([172,92,62],20,4,4),
 pavers:()=>stoneT([156,152,142],21,4,8),
 bathTile:()=>stoneT([214,214,210],22,4,4),
 plaster:()=>pix(256,(()=>{const n=fbm(23,[8,32,64]);return(u,v)=>{const k=.95+.06*n(u,v);return[242*k,242*k,242*k]}})()),
 slat:()=>slats([150,98,60],24,16),
 teakPanel:()=>slats([128,80,46],25,4),
 brick:()=>bricks(26),
 slate:()=>slate(27),
 conc:()=>stoneT([150,150,147],28,0,0,1),
 fabric:()=>fabricT(29),
 grain:()=>grainT(30),
 grass:()=>pix(256,(()=>{const n=fbm(31,[8,32,128]);return(u,v)=>{const k=.75+.45*n(u,v);return[70*k,104*k,44*k]}})()),
 asphalt:()=>pix(256,(()=>{const n=fbm(32,[32,128,256]);return(u,v)=>{const k=.85+.3*n(u,v);return[64*k,64*k,66*k]}})()),
 leafBig:()=>leafC('big'),leafSmall:()=>leafC('small'),frond:()=>leafC('frond'),
};
const FIN={
 makrana:{n:'Makrana white marble',t:'makrana',s:4,r:.14,floor:1},
 katni:{n:'Katni beige marble',t:'katni',s:4,r:.16,floor:1},
 greyMarble:{n:'Grey marble',t:'greyMarble',s:4,r:.16,floor:1},
 vitGrey:{n:'Vitrified tile 2×4, grey',t:'vitGrey',s:8,r:.18,floor:1},
 earthTile:{n:'Earthy stone-look tile 2×4, matt anti-skid',t:'earthTile',s:8,r:.82,b:1.4,floor:1},
 vitWood:{n:'Wood-look vitrified plank',t:'vitWood',s:4,r:.3,floor:1},
 teakFloor:{n:'Teak wood flooring',t:'teakFloor',s:4,r:.42,floor:1},
 kota:{n:'Kota stone',t:'kota',s:4,r:.45,floor:1},
 granite:{n:'Black granite',t:'granite',s:3,r:.2,floor:1,wall:1},
 jais:{n:'Jaisalmer stone',t:'jais',s:6,r:.8,floor:1,wall:1},
 terracotta:{n:'Terracotta tile',t:'terracotta',s:4,r:.75,floor:1},
 pavers:{n:'Cement pavers',t:'pavers',s:8,r:.9,floor:1},
 bathTile:{n:'Anti-skid ceramic tile',t:'bathTile',s:4,r:.55,floor:1,wall:1},
 slat:{n:'HPL wood louvers',t:'slat',s:4,r:.6,wall:1},
 teakPanel:{n:'Teak veneer panelling',t:'teakPanel',s:6,r:.5,wall:1},
 brick:{n:'Exposed wirecut brick',t:'brick',s:4,r:.9,wall:1},
 slate:{n:'Black slate cladding',t:'slate',s:4,r:.8,wall:1},
 conc:{n:'Concrete texture paint',t:'conc',s:8,r:.9,wall:1},
};
const PAINTS=['#f4f1ea','#ece4d6','#e2d6c1','#d8dbd4','#c6d1cc','#b7c2ad','#d7c0a6','#a8b6c4','#e6c9b8','#7d8c71','#3f4b5d','#2f3a33'];
const MATCACHE={};
function finishMat(f){
 if(!f)f='#f1eee8';
 if(!f.startsWith('#')&&!FIN[f]&&SPEC?.mat?.[f]){const c=SPEC.mat[f][1];if(f==='glass')return FIXED.glass();const wood=/teak|walnut|oak|cane/i.test(f),met=/steel|alu|metal/i.test(f);return new THREE.MeshStandardMaterial({color:c,map:wood?tex('grain',3,MK.grain):null,roughness:wood?.5:met?.35:.5,metalness:met?.6:0})}
 if(f.startsWith('#'))return new THREE.MeshStandardMaterial({color:f,map:tex('plaster',6,MK.plaster),roughness:.92});
 const F=FIN[f]||FIN.conc;{const t=tex(F.t,F.s,MK[F.t]);return new THREE.MeshStandardMaterial({map:t,roughness:F.r,...(F.b?{bumpMap:t,bumpScale:F.b}:{})})};
}
const std=o=>new THREE.MeshStandardMaterial(o);
const FIXED={
 edge:()=>std({color:0xf0eee8,roughness:.9}),
 ceil:()=>std({color:0xf6f5f1,roughness:.95}),
 slabTop:()=>std({map:tex('conc',8,MK.conc),roughness:.9}),
 glass:()=>std({color:0xdfeaf0,roughness:.04,metalness:.1,transparent:true,opacity:.16,depthWrite:false,envMapIntensity:2}),
 railGlass:()=>std({color:0xcfe3dc,roughness:.05,metalness:.1,transparent:true,opacity:.22,depthWrite:false,envMapIntensity:2}),
 alu:()=>std({color:0x17181a,roughness:.38,metalness:.6}),
 steel:()=>std({color:0xc4c7ca,roughness:.25,metalness:1}),
 blackMetal:()=>std({color:0x141414,roughness:.5,metalness:.5}),
 door:()=>std({map:tex('grain',3,MK.grain),color:0xa0663a,roughness:.5}),
 doorFrame:()=>std({map:tex('grain',3,MK.grain),color:0x8a5530,roughness:.5}),
 boxWood:()=>std({map:tex('grain',3,MK.grain),color:0xc99a62,roughness:.45}),
 ceilWood:()=>std({map:tex('vitWood',4,MK.vitWood),color:0xf4efe6,roughness:.7}),
 beam:()=>std({color:0xf3f1ec,roughness:.85}),
 soffit:()=>std({map:tex('slat',3,MK.slat),roughness:.6}),
 fascia:()=>std({color:0x2a2b2d,roughness:.7}),
 planter:()=>std({map:tex('conc',6,MK.conc),color:0x777a7c,roughness:.85}),
 soil:()=>std({color:0x3b2b20,roughness:1}),
 hedge:()=>std({color:0x2f4a22,roughness:1}),
 trunk:()=>std({map:tex('conc',3,MK.conc),color:0x9c8a70,roughness:1}),
 grass:()=>std({map:tex('grass',8,MK.grass),roughness:1}),
 asphalt:()=>std({map:tex('asphalt',8,MK.asphalt),roughness:.95}),
 sitePavers:()=>std({map:tex('pavers',6,MK.pavers),roughness:.9}),
 kerb:()=>std({color:0xb3b0a8,roughness:.9}),
 paint:()=>std({color:0xf2f2ee,roughness:.6}),
 lamp:()=>std({color:0xfff6e6,emissive:0xffe2b8,emissiveIntensity:1}),
 nbr:()=>std({map:tex('conc',10,MK.conc),color:0xb0b2b2,roughness:.95}),
 stoneWall:()=>std({map:tex('slate',4,MK.slate),roughness:.85}),
 gate:()=>std({map:tex('slat',4,MK.slat),roughness:.55}),
 granite:()=>std({map:tex('granite',3,MK.granite),roughness:.2}),
 cushion:()=>std({map:tex('fabric',2,MK.fabric),color:0xe6ddcc,roughness:.95}),
 cushion2:()=>std({map:tex('fabric',2,MK.fabric),color:0xcdb692,roughness:.95}),
 cushion3:()=>std({map:tex('fabric',2,MK.fabric),color:0xb98557,roughness:.95}),
};

const EXTN={trav:'Facade stone',slat:'Facade louvers',plaster:'Exterior paint',stone:'Base cladding',frame:'Window box frame'};
const LAMPS=[];
const BK=new Map();
function bucket(L,k){const id=L+'|'+k;let b=BK.get(id);if(!b){b={L,k,p:[],n:[]};BK.set(id,b)}return b}
function pushGeo(L,geo,keyFn){const g=geo.index?geo.toNonIndexed():geo;const p=g.attributes.position.array,n=g.attributes.normal.array;
 for(let i=0;i<p.length;i+=9){const k=keyFn(i/9,n[i],n[i+1],n[i+2],(p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3);if(!k)continue;const b=bucket(L,k);for(let j=0;j<9;j++){b.p.push(p[i+j]);b.n.push(n[i+j])}}}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1),_e=new THREE.Euler();
function boxGeo(w,h,d,x,y,z,ry=0){const g=new THREE.BoxGeometry(w,h,d);_q.setFromEuler(_e.set(0,ry,0));_m.compose(_v.set(x,y,z),_q,_s);g.applyMatrix4(_m);return g}
function addBox(L,key,w,h,d,x,y,z,ry=0){pushGeo(L,boxGeo(w,h,d,x,y+h/2,z,ry),typeof key=='function'?key:()=>key)}
const WALLS=[],WALK=[];
function collSeg(ax,az,bx,bz,r,y0,y1){WALLS.push({ax,az,bx,bz,r,y0,y1})}

function facadeKey(L,cx,cy,cz,nx,nz){
 if(cy<LV[0]+.05)return'x:stone';
 if(nz>.7&&L>0){if(cz<frontAt(Math.min(L,2),cx)-1)return'x:plaster';return L>=2&&cx>XS?'x:slat':'x:trav'}
 if(nz>.7&&L===0)return'x:stone';
 return'x:plaster';
}
function placeDir(L,key,w,h,d,cx,cz,y,dx,dz){addBox(L,key,w,h,d,cx,y,cz,Math.atan2(-dz,dx))}

function wall(L,x1,z1,x2,z2,o={}){
 const base=o.base??LV[L],ext=!!o.e,t=o.t??(ext?.75:.4),H=o.h??(ext?FH:FH-SLB);
 const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len,nx=-uz,nz=ux,ry=Math.atan2(-dz,dx);
 const horiz=Math.abs(uz)<1e-6;
 const toS=a=>horiz?(a-x1)*Math.sign(dx):(a-z1)*Math.sign(dz);
 const P=(s,off=0)=>[x1+ux*s+nx*off,z1+uz*s+nz*off];
 let cut=0;for(let s=.5;s<len&&!cut;s+=1)for(const g of[t/2+.6,-t/2-.6]){const q=aboveLanding(L,...P(s,g));if(q)cut=q.y+.3-base}
 const keyF=(tri,fx,fy,fz,px,py,pz)=>{const f=tri>>1;if(o.key)return o.key;if(f===4||f===5){const q=cut&&py>base+cut?aboveLanding(L,px+fx*.6,pz+fz*.6):null;if(q)return stairWall(q);const r=roomBeside(L,px+fx*.6,pz+fz*.6,ux,uz);if(r&&!r.out)return'w:'+r.id;return facadeKey(L,px,py,pz,fx,fz)}return ext?'x:plaster':'edge'};
 const piece=(s0,s1,y0,y1,coll=true)=>{if(s1-s0<.01||y1-y0<.01)return;if(cut>y0+.02&&cut<y1-.02){piece(s0,s1,y0,cut,coll);piece(s0,s1,cut,y1,coll);return}const e0=s0<=.001?-t/2-(o.x0||0):0,e1=s1>=len-.001?t/2+(o.x1||0):0;const a=s0+e0,b=s1+e1,n=Math.max(1,Math.ceil((b-a)/.25));const sig=i=>{const[cx,cz]=P(a+(b-a)*(i+.5)/n);const k=o=>{const r=roomBeside(L,cx+nx*o,cz+nz*o,ux,uz);return r?r.id:'-'};return k(t/2+.6)+'|'+k(-t/2-.6)+(cut&&(aboveLanding(L,cx+nx*(t/2+.6),cz+nz*(t/2+.6))||aboveLanding(L,cx-nx*(t/2+.6),cz-nz*(t/2+.6)))?'l':'')+(L>0&&cx>XS?'s':'')};
  let g0=0;for(let i=1;i<=n;i++){if(i===n||sig(i)!==sig(g0)){const c0=a+(b-a)*g0/n,c1=a+(b-a)*i/n,[cx,cz]=P((c0+c1)/2);pushGeo(L,boxGeo(c1-c0,y1-y0,t,cx,base+(y0+y1)/2,cz,ry),keyF);g0=i}}
  if(coll){const[ax,az]=P(s0),[bx,bz]=P(s1);collSeg(ax,az,bx,bz,t/2,base+y0,base+y1)}};
 const ops=(o.ops||[]).map(p=>{if(p.sa)return p;let a=toS(p[1]),b=toS(p[2]);if(a>b)[a,b]=[b,a];return{k:p[0],a,b,s0:p[3],s1:p[4],o:p[5]||{}}}).sort((p,q)=>p.a-q.a);
 let cur=0;
 for(const p of ops){piece(cur,p.a,0,H);cur=p.b;
  const sc=(p.a+p.b)/2,[cx,cz]=P(sc);const rp=roomAt(L,cx+nx*(t/2+1.2),cz+nz*(t/2+1.2)),rm=roomAt(L,cx-nx*(t/2+1.2),cz-nz*(t/2+1.2));
  const inP=rp&&!rp.out,inM=rm&&!rm.out;const out=inP&&!inM?-1:1; // sign of outward normal
  const env={L,P,ux,uz,nx,nz,ry,base,t,out,rp,rm};
  if(p.k==='w'||p.k==='bw'){const sill=p.s0??3,head=p.s1??7;piece(p.a,p.b,0,sill);piece(p.a,p.b,head,H,false);windowFill(env,p.a,p.b,sill,head,{...p.o,box:p.k==='bw'})}
  else{const head=p.s0??(p.k==='dd'||p.k==='gd'?8:7);piece(p.a,p.b,head,H,false);if(p.k!=='o')doorFill(env,p.a,p.b,head,p.k,p.o)}
 }
 piece(cur,len,0,H);
}
function tiltBox(env,key,s,w,y,off,th,d,tilt){const g=new THREE.BoxGeometry(w,th,d);g.rotateX(tilt);const[cx,cz]=env.P(s,off);_q.setFromEuler(_e.set(0,env.ry,0));_m.compose(_v.set(cx,env.base+y,cz),_q,_s);g.applyMatrix4(_m);pushGeo(env.L,g,()=>key)}
function lb(env,key,s,w,y0,y1,off,d){const[cx,cz]=env.P(s,off);addBox(env.L,key,w,y1-y0,d,cx,env.base+y0,cz,env.ry)}
function windowFill(env,a,b,sill,head,o){
 const{t,out}=env,fw=o.box?.35:.22,D=o.box?t+2.2:t+.5,off=out*(D/2-t/2);
 const st=o.op||{},fk=st.gl==='vents'||st.panes&&o.box?'alu':o.box?'boxWood':'x:frameBox';
 lb(env,fk,(a+b)/2,b-a,sill,sill+fw,off,D);lb(env,fk,(a+b)/2,b-a,head-fw,head,off,D);
 lb(env,fk,a+fw/2,fw,sill,head,off,D);lb(env,fk,b-fw/2,fw,sill,head,off,D);
 const gOff=o.box?out*(t/2+2.05):out*.08;const a2=a+fw,b2=b-fw,y0=sill+fw,y1=head-fw;
 if(st.w&&HousePlan.winGrid){const g=HousePlan.winGrid(st);if(g)return gridWindow(env,a2,b2,y0,y1,sill,head,gOff,g,st)}
 const ring=(s0,s1,q0,q1)=>{lb(env,'alu',(s0+s1)/2,s1-s0,q0,q0+.12,gOff,.22);lb(env,'alu',(s0+s1)/2,s1-s0,q1-.12,q1,gOff,.22);lb(env,'alu',s0+.06,.12,q0,q1,gOff,.22);lb(env,'alu',s1-.06,.12,q0,q1,gOff,.22)};
 ring(a2,b2,y0,y1);
 const W=b2-a2,n=Math.max(1,Math.round(+st.panes||W/2.4)),pw=W/n;const yT=(!st.panes&&y1-y0>5.2)?y1-1.7:null;
 if(st.blind){const io=gOff-out*.32,roll=st.blind==='roller',dn=roll?.3:.55,yb=y1-(y1-y0)*dn;if(roll){lb(env,'m:#d8d2c6',(a2+b2)/2,W-.1,yb,y1,io,.03);lb(env,'m:#d8d2c6',(a2+b2)/2,W,y1-.3,y1,io,.28)}
  else for(let i=0;i<n;i++){const s=a2+pw*(i+.5),bw=pw-.12;lb(env,'m:teak',s,bw,y1-.2,y1,io,.24);lb(env,'m:teak',s,bw,yb-.12,yb,io,.2);for(let y=yb+.14;y<y1-.24;y+=.19)tiltBox(env,'m:teak',s,bw,y,io,.025,.2,.42*out);for(const q of[-bw*.33,bw*.33])lb(env,'m:teak',s+q,.05,yb,y1,io,.03)}}
 for(let i=1;i<n;i++)lb(env,'alu',a2+pw*i,.14,y0,y1,gOff,.2);
 if(yT)lb(env,'alu',(a2+b2)/2,W,yT-.07,yT+.07,gOff,.2);
 const grid=o.grid;
 const openIdx=(!o.box&&!o.fixed&&W>=2.6)?n-1:-1;
 for(let i=0;i<n;i++){const s0=a2+pw*i,s1=s0+pw;const top=yT??y1;
  if(yT)lb(env,'glass',(s0+s1)/2,pw-.1,yT,y1,gOff,.04);
  if(grid){for(let y=y0+2;y<top-.5;y+=2)lb(env,'alu',(s0+s1)/2,pw,y-.05,y+.05,gOff,.12);if(pw>2.2)lb(env,'alu',(s0+s1)/2,.1,y0,top,gOff,.12)}
  if(i===openIdx){sash(env,s1,pw,y0,top,gOff)}else lb(env,'glass',(s0+s1)/2,pw-.1,y0,top,gOff,.04)}
}
function gridWindow(env,a2,b2,y0,y1,sill,head,gOff,g,st){
 const{out}=env,k='alu',W=b2-a2,mid=(a2+b2)/2,F=.12,M=.12,B=.06,S=x=>mid+x*W/(+st.w),bot=(y0+y1)/2,dy=sill-(+st.sill||0); // dy: the wall can start below the floor
 const v=(s,w,q0,q1,d,o=0)=>lb(env,k,s,w,q0,q1,gOff+o,d),h=(s0,s1,y,t,d,o=0)=>lb(env,k,(s0+s1)/2,s1-s0,y-t/2,y+t/2,gOff+o,d);
 h(a2,b2,y0+F/2,F,.2);h(a2,b2,y1-F/2,F,.2);v(a2+F/2,F,y0,y1,.2);v(b2-F/2,F,y0,y1,.2);
 const bars=g.bars.map(y=>y+dy),tr=g.transom==null?null:g.transom+dy,top=tr==null?y1-F:tr-M/2,i0=y0+F;
 if(tr!=null)h(a2,b2,tr,M,.2);
 g.panels.forEach((p,i)=>{const last=i===g.panels.length-1,s0=i?S(p.a)+M/2:a2+F,s1=last?b2-F:S(p.b)-M/2,open=p.open,e=open?.11:0;
  if(!last)v(S(p.b),M,y0,y1,.2);
  if(open){v(s0+e/2,e,i0,top,.16,out*.05);v(s1-e/2,e,i0,top,.16,out*.05);h(s0,s1,i0+e/2,e,.16,out*.05);h(s0,s1,top-e/2,e,.16,out*.05);
   const hs=last&&i?s0+e/2:s1-e/2,hy=Math.min(top-.6,i0+Math.max(.5,(top-i0)*.42));lb(env,k,hs,.05,hy-.22,hy+.22,gOff-out*.1,.1)}
  const c0=s0+e,c1=s1-e;lb(env,'glass',(c0+c1)/2,c1-c0,i0+e,top-e,gOff,.04);
  for(const y of bars)if(y!==tr&&y>i0+.3&&y<top-.3)h(c0,c1,y,B,.09);
  for(let j=1;j<p.lites;j++)v(s0+(s1-s0)*j/p.lites,B,i0+e,top-e,.09);
  if(tr!=null){const t0=tr+M/2,t1=y1-F;
   if(g.vents){const ht=t1-t0-.02,an=Math.asin(Math.min(.5,.333/ht)),f=.09,put=(key,s,w,q0,q1,d)=>{const m=(q0+q1)/2;tiltBox(env,key,s,w,t1-m*Math.cos(an),gOff+out*(m*Math.sin(an)+.04),q1-q0,d,-out*an)},c=(s0+s1)/2,w=s1-s0-.02;
    put(k,c,w,0,f,.12);put(k,c,w,ht-f,ht,.12);put(k,c-w/2+f/2,f,0,ht,.12);put(k,c+w/2-f/2,f,0,ht,.12);put('glass',c,w-f*2,f,ht-f,.03)}
   else{lb(env,'glass',(s0+s1)/2,s1-s0,t0,t1,gOff,.04);for(let j=1;j<p.lites;j++)v(s0+(s1-s0)*j/p.lites,B,t0,t1,.09)}}
 });
 if(st.grill&&st.grill!=='none'){const go=-out*.24,runs=st.grill==='full'?[[a2,b2,y0,y1]]:g.panels.map((p,i)=>p.open?[i?S(p.a):a2,i===g.panels.length-1?b2:S(p.b),y0,tr==null?y1:tr]:0).filter(Boolean);
  runs.forEach(([s0,s1,q0,q1],r)=>{const n=Math.ceil((q1-q0)/(st.grill==='full'?.4167:.345));for(let j=0;j<=n;j++)h(s0,s1,Math.min(q1-.02,Math.max(q0+.02,q0+(q1-q0)*j/n)),.02,.066,go);
   const ups=[s0+.03,s1-.03];if(st.grill==='full')g.panels.forEach((p,i)=>{const a=i?S(p.a):a2,b=i===g.panels.length-1?b2:S(p.b);if(i)ups.push(a);for(let j=1;j<p.lites;j++)ups.push(a+(b-a)*j/p.lites)});
   for(const s of ups)v(s,.024,q0,q1,.085,go);
   if(st.hinged&&r===0){const f=.05;for(const s of[s0+.05,s1-.05])v(s,f,q0+.03,q1-.03,.07,go-out*.05);h(s0+.05,s1-.05,q0+.05,f,.07,go-out*.05);h(s0+.05,s1-.05,q1-.05,f,.07,go-out*.05);for(const q of[.18,.82])v(s0+.03,.08,q0+(q1-q0)*q-.12,q0+(q1-q0)*q+.12,.1,go-out*.07);lb(env,'steel',s1-.07,.14,bot-.13,bot+.13,gOff+go-out*.1,.09)}})}
 if(st.blind){const io=gOff-out*(st.grill==='none'?.3:.46),key=st.blind==='roller'?'m:#d8d2c6':'m:teak';
  g.panels.forEach((p,i)=>{const s0=S(p.a)+.05,s1=S(p.b)-.05;lb(env,key,(s0+s1)/2,s1-s0,y1-.18,y1,io,.24);if(st.blind!=='roller')for(let j=0;j<6;j++)lb(env,key,(s0+s1)/2,s1-s0,y1-.23-j*.03,y1-.21-j*.03,io,.2);lb(env,key,(s0+s1)/2,s1-s0,y1-.46,y1-.4,io,.2)})}
}
function sash(env,hingeS,w,y0,y1,gOff){const{ux,uz,nx,nz,out,L,base}=env;const ph=Math.PI*.22;
 const dx=-ux*Math.cos(ph)+nx*out*Math.sin(ph),dz=-uz*Math.cos(ph)+nz*out*Math.sin(ph);
 const[hx,hz]=env.P(hingeS-.02,gOff+out*.08);
 const at=(s)=>[hx+dx*s,hz+dz*s];
 const put=(key,s,ww,q0,q1,d)=>{const[cx,cz]=at(s);placeDir(L,key,ww,q1-q0,d,cx,cz,base+q0,dx,dz)};
 put('alu',w/2,w,y0,y0+.13,.16);put('alu',w/2,w,y1-.13,y1,.16);put('alu',.07,.13,y0,y1,.16);put('alu',w-.07,.13,y0,y1,.16);
 put('glass',w/2,w-.2,y0+.1,y1-.1,.04);
}
function mainDoor(env,a,b,head,o){const{t,L,base,P,nx,nz,ux,uz}=env,wood='m:'+(o.op?.fin||'teak'),F='m:walnut',top=head-.2;
 lb(env,F,a+.1,.2,0,head,0,t+.14);lb(env,F,b-.1,.2,0,head,0,t+.14);lb(env,F,(a+b)/2,b-a,head-.2,head,0,t+.14);
 const W=b-a-.4,pw=W/4,h1=o.hinge?1:0,p0=h1?a+.2:b-.2-pw,side=Math.sign(o.side||-1),off=side*(t/2-.1),n=Math.round(top/.62),ph=top/n;
 lb(env,F,h1?p0+pw+.03:p0-.03,.06,0,top,off,.2);
 const gw=Math.min(.42,pw*.42),gc=p0+pw*.5,g0=ph*1,g1=ph*(n-1);
 for(let i=0;i<n;i++){const y0=i*ph,y1=y0+ph-.02;if(i>=1&&i<n-1){const e=(pw-gw)/2;lb(env,wood,p0+e/2,e,y0,y1,off,.15);lb(env,wood,p0+pw-e/2,e,y0,y1,off,.15)}else lb(env,wood,gc,pw,y0,y1,off,.15)}
 for(const q of[p0+(pw-gw)/4,p0+pw-(pw-gw)/4])lb(env,F,q,(pw-gw)/2,0,top,off,.1);lb(env,F,gc,gw+.1,0,g0,off,.1);lb(env,F,gc,gw+.1,g1,top,off,.1);lb(env,'glass',gc,gw,g0,g1,off,.17);
 const lw=W-pw-.08,hs=h1?b-.2:a+.2,ds=h1?-1:1,ang=.5,dx=ux*ds*Math.cos(ang)+nx*side*Math.sin(ang),dz=uz*ds*Math.cos(ang)+nz*side*Math.sin(ang),[hx,hz]=P(hs,off);
 const put=(key,s,ww,q0,q1,d,o2=0)=>{const c=[hx+dx*s-dz*o2,hz+dz*s+dx*o2];placeDir(L,key,ww,q1-q0,d,c[0],c[1],base+q0,dx,dz)};
 put(F,lw/2,lw-.02,.03,top-.03,.1);for(let i=0;i<n;i++)put(wood,lw/2,lw,i*ph,i*ph+ph-.02,.15);
 for(const e of[-1,1]){put('steel',lw-.35,.09,1.9,5.7,.09,e*.24);for(const y of[2.3,5.3])put('steel',lw-.35,.06,y,y+.06,.2,e*.14)}
 collSeg(...P(p0,0),...P(p0+pw,0),.1,base,base+head)}
function doorFill(env,a,b,head,k,o={}){
 if(k==='dm')return mainDoor(env,a,b,head,o);
 const{t,L,base,P,nx,nz,ux,uz,rp}=env;
 if(k!=='gd'){lb(env,'doorFrame',a+.1,.2,0,head,0,t+.14);lb(env,'doorFrame',b-.1,.2,0,head,0,t+.14);lb(env,'doorFrame',(a+b)/2,b-a,head-.2,head,0,t+.14)}
 else{lb(env,'alu',a+.08,.16,0,head,0,t+.1);lb(env,'alu',b-.08,.16,0,head,0,t+.1);lb(env,'alu',(a+b)/2,b-a,head-.16,head,0,t+.1)}
 const side=o.side?Math.sign(o.side):(rp&&!rp.out)?1:-1;const leaves=k==='d'?(o.hinge?[[b-.2,-1,b-a-.4]]:[[a+.2,1,b-a-.4]]):[[a+.18,1,(b-a-.36)/2],[b-.18,-1,(b-a-.36)/2]];
 for(const[hs,dirS,lw]of leaves){const ang=Math.PI*.5*.92;
  const dx=ux*dirS*Math.cos(ang)+nx*side*Math.sin(ang),dz=uz*dirS*Math.cos(ang)+nz*side*Math.sin(ang);
  const[hx,hz]=P(hs,side*(t/2));const lh=head-.22;
  if(k==='gd'){const at=s=>[hx+dx*s,hz+dz*s];const put=(key,s,ww,q0,q1,d)=>{const[cx,cz]=at(s);placeDir(L,key,ww,q1-q0,d,cx,cz,base+q0,dx,dz)};
   put('alu',lw/2,lw,0,.25,.14);put('alu',lw/2,lw,lh-.15,lh,.14);put('alu',.08,.16,0,lh,.14);put('alu',lw-.08,.16,0,lh,.14);
   for(let y=2;y<lh-.6;y+=2)put('alu',lw/2,lw,y-.04,y+.04,.08);put('glass',lw/2,lw-.2,.2,lh-.1,.04)}
  else{const cx=hx+dx*lw/2,cz=hz+dz*lw/2;placeDir(L,'door',lw,lh,.14,cx,cz,base,dx,dz);
   const[qx,qz]=[hx+dx*(lw-.35),hz+dz*(lw-.35)];placeDir(L,'steel',.08,.08,.5,qx,qz,base+3.4,dx,dz)}
 }
}
function rail(L,x1,z1,x2,z2,o={}){const base=o.base??LV[L],h=o.h??3.4,dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx),cx=(x1+x2)/2,cz=(z1+z2)/2;
 if(o.metal){addBox(L,'blackMetal',len,.12,.16,cx,base+h-.12,cz,ry);addBox(L,'blackMetal',len,.08,.1,cx,base+.25,cz,ry);const n=Math.round(len/.4);for(let i=0;i<=n;i++){const x=x1+dx*i/n,z=z1+dz*i/n;addBox(L,'blackMetal',.06,h-.12,.06,x,base,z,ry)}
  if(o.cap)addBox(L,'m:teak',len+.1,.14,.3,cx,base+h,cz,ry);
  if(o.fascia)addBox(L,'boxWood',len,.9,.15,cx,base-.9,cz,ry)}
 else{addBox(L,'railGlass',len,h-.2,.06,cx,base+.1,cz,ry);addBox(L,'steel',len,.12,.16,cx,base+h-.1,cz,ry)}
 collSeg(x1,z1,x2,z2,.1,base,base+h)}
function shapeOf(pts,holes=[]){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1])));for(const h of holes){const[a,b,c,d]=h;s.holes.push(new THREE.Path([[a,b],[c,b],[c,d],[a,d]].map(p=>new THREE.Vector2(p[0],-p[1]))))}return s}
function slab(L,pts,holes,top,th,keys={}){const g=new THREE.ExtrudeGeometry(shapeOf(pts,holes),{depth:th,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,top-th,0);
 pushGeo(L,g,(i,nx,ny)=>ny>.5?(keys.top||'slabTop'):ny<-.5?(keys.bot||'ceil'):(keys.side||'x:plaster'));
 if(keys.walk!==false)WALK.push({poly:pts,holes,y:top})}
function inPoly(x,z,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,zi]=pts[i],[xj,zj]=pts[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
const inRect=(x,z,r)=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3];
function surfH(s,x,z){if(s.ob){const q=s.ob,F=frame(q.o),[lx0,ly]=F.Lc(x,z),lx=lx0-q.lx;if(Math.abs(lx)>q.w/2)return null;const a=Math.min(q.lyA,q.lyB),b=Math.max(q.lyA,q.lyB);if(ly<a||ly>b)return null;const t=(ly-q.lyA)/((q.lyB-q.lyA)||1);return q.hA+(q.hB-q.hA)*t}if(s.poly){if(!inPoly(x,z,s.poly))return null;for(const h of s.holes)if(inRect(x,z,h))return null;return s.y}
 if(!inRect(x,z,s.rect))return null;if(s.ramp){const[z0,h0,z1,h1]=s.ramp;let t=(z-z0)/(z1-z0);t=Math.max(0,Math.min(1,t));return h0+(h1-h0)*t}return s.y}
function flight(L,key,x0,x1,za,ha,zb,hb,n=9){const rise=(hb-ha)/n;for(let i=0;i<n;i++){const z0=za+(zb-za)*i/n,z1=za+(zb-za)*(i+1)/n,top=ha+rise*(i+1);addBox(L,key,x1-x0,rise+.5,Math.abs(z1-z0),(x0+x1)/2,top-rise-.5,(z0+z1)/2);addBox(L,'steel',x1-x0,.04,.06,(x0+x1)/2,top-.02,z0+(z1-z0)*.97)}
 WALK.push({rect:[x0,Math.min(za,zb),x1,Math.max(za,zb)],ramp:[za,ha,zb,hb]})}
function stairR(L){const key='f:g_st';flight(L,key,37.1,40.825,21,LV[L],9.8,LV[L+1],15);if(L<3)wall(L,36.9,9.8,36.9,19.5,{h:FH})}
function stair(L,key,xa0,xa1,xb0,xb1,zR,zLd,zF){const h0=LV[L],h1=LV[L+1],hm=(h0+h1)/2;
 flight(L,key,xa0,xa1,zF,h0,zLd,hm);addBox(L,key,xb1-xa0,.6,zLd-zR,(xa0+xb1)/2,hm-.6,(zR+zLd)/2);WALK.push({rect:[xa0,zR,xb1,zLd],y:hm});flight(L,key,xb0,xb1,zLd,hm,zF,h1)}
const FOL={};const dummy=new THREE.Object3D();dummy.rotation.order='YXZ';
function leaf(L,kind,x,y,z,yaw,tilt,sx,sy,col){(FOL[L+'|'+kind]??=[]).push([x,y,z,yaw,tilt,sx,sy,col])}
const R0=rng(77);const rnd=(a,b)=>a+(b-a)*R0();
const green=()=>new THREE.Color().setHSL(rnd(.22,.32),rnd(.4,.62),rnd(.22,.36));
function bush(L,cx,cy,cz,rx,ry,rz,n,kind='leafSmall',sz=.9){for(let i=0;i<n;i++){const u=rnd(0,Math.PI*2),v=Math.acos(rnd(-.2,1)),r=Math.cbrt(rnd(.3,1));leaf(L,kind,cx+Math.sin(v)*Math.cos(u)*rx*r,cy+Math.cos(v)*ry*r,cz+Math.sin(v)*Math.sin(u)*rz*r,rnd(0,6.3),rnd(-.6,1.4),sz*rnd(.7,1.3),sz*rnd(.8,1.4),green())}}
function tropical(L,cx,cy,cz,rx,rz,n,h=3){for(let i=0;i<n;i++){const x=cx+rnd(-rx,rx),z=cz+rnd(-rz,rz);leaf(L,'leafBig',x,cy+rnd(0,.5),z,rnd(0,6.3),rnd(.2,1.1),rnd(.7,1.2)*h*.4,rnd(.8,1.2)*h,green())}}
function vines(L,x0,x1,z,yTop,len,strands){for(let s=0;s<strands;s++){const x=rnd(x0,x1),zz=z+rnd(-.25,.25),l=len*rnd(.35,1);for(let y=yTop;y>yTop-l;y-=.32)leaf(L,'leafSmall',x+rnd(-.25,.25),y,zz+rnd(-.2,.2),rnd(0,6.3),rnd(2.2,3.6),rnd(.45,.7),rnd(.5,.8),green())}}
function palm(L,x,z,h){const g=new THREE.CylinderGeometry(.35,.55,h,10);g.translate(x,h/2,z);pushGeo(L,g,()=>'trunk');for(let i=0;i<18;i++)leaf(L,'frond',x,h-.2,z,i/18*Math.PI*2+rnd(-.1,.1),rnd(.9,1.9),rnd(1.6,2.2),rnd(5,7),green())}
const CUP=new Set(['cup','pantry']); // closed fronts that follow the stair above
let PLAN=null,SPEC=null,BASE=[],DOCS=[],RAW=new Map();
const ROOMS=[[],[],[],[]];let RLIST=[null],GRID=[],ROOF=null,TERR=0,FRONT=44,FR=[39,44,44,44],SITE={};
const GX0=-4,GY0=-4,GS=.25,GW=Math.ceil(54/GS),GH=Math.ceil(64/GS);
const gi=(x,y)=>{const i=Math.floor((x-GX0)/GS),j=Math.floor((y-GY0)/GS);return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i};
const gcx=i=>GX0+(i+.5)*GS,gcy=j=>GY0+(j+.5)*GS;
function roomAt(L,x,z){if(L<0)return null;if(L>=3){const k=gi(x,z);return k>=0&&ROOF&&ROOF[k]?RLIST[TERR]:null}const g=GRID[L];if(!g)return null;const k=gi(x,z);if(k<0)return null;const v=g[k];return v>0?RLIST[v]:null}
const isBoundary=w=>w.f===0&&w.st!=='rail'&&w.h<6;
function frame(o){const a=(o.r||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return{c,s,ry:-a,
 W:(lx,ly)=>[o.x+lx*c-ly*s,o.y+lx*s+ly*c],
 Lc:(x,y)=>{const dx=x-o.x,dy=y-o.y;return[dx*c+dy*s,-dx*s+dy*c]}}}
function inObj(o,x,y,pad=0){const[lx,ly]=frame(o).Lc(x,y);if(!(Math.abs(lx)<=o.w/2+pad&&Math.abs(ly)<=o.d/2+pad))return false;const R=Math.min(+o.rad||0,o.w,o.d);if(R>0){const cx=-o.w/2+R,cy=-o.d/2+R;if(lx<cx&&ly<cy&&Math.hypot(lx-cx,ly-cy)>R+pad)return false}return true}
const HOLES=[[],[],[],[]];// oriented rects {x,y,w,d,r}
function colorOf(f){if(!f)return null;if(/^#[0-9a-f]{6}$/i.test(f))return parseInt(f.slice(1),16);const m=SPEC?.mat?.[f];return m?parseInt(m[1].slice(1),16):null}

function rasterWalls(L){const g=new Int32Array(GW*GH).fill(-2);
 for(const w of PLAN.walls){if(w.f!==L||isBoundary(w))continue;const r=w.t/2+.18,dx=w.x2-w.x1,dy=w.y2-w.y1,l=Math.hypot(dx,dy)||1e-3,ux=dx/l,uy=dy/l;
  const i0=Math.max(0,Math.floor((Math.min(w.x1,w.x2)-r-.3-GX0)/GS)),i1=Math.min(GW-1,Math.ceil((Math.max(w.x1,w.x2)+r+.3-GX0)/GS));
  const j0=Math.max(0,Math.floor((Math.min(w.y1,w.y2)-r-.3-GY0)/GS)),j1=Math.min(GH-1,Math.ceil((Math.max(w.y1,w.y2)+r+.3-GY0)/GS));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=gcx(i)-w.x1,py=gcy(j)-w.y1,s=px*ux+py*uy;if(s<-r||s>l+r)continue;if(Math.abs(-px*uy+py*ux)<=r)g[j*GW+i]=0}}
 return g}
function flood(g,seed,val){const st=[seed],cells=[];g[seed]=val;while(st.length){const k=st.pop();cells.push(k);const i=k%GW;
 if(i>0&&g[k-1]===-2){g[k-1]=val;st.push(k-1)}if(i<GW-1&&g[k+1]===-2){g[k+1]=val;st.push(k+1)}
 if(k>=GW&&g[k-GW]===-2){g[k-GW]=val;st.push(k-GW)}if(k<GW*(GH-1)&&g[k+GW]===-2){g[k+GW]=val;st.push(k+GW)}}return cells}
function rectsOf(mask){const out=[],open=new Map();
 for(let j=0;j<=GH;j++){const runs=new Map();if(j<GH){let i=0;while(i<GW){if(mask(j*GW+i)){const a=i;while(i<GW&&mask(j*GW+i))i++;runs.set(a+'|'+i,[a,i])}else i++}}
  for(const[k,r]of open)if(!runs.has(k)){out.push([GX0+r.a*GS,GY0+r.j0*GS,GX0+r.b*GS,GY0+j*GS]);open.delete(k)}
  for(const[k,[a,b]]of runs)if(!open.has(k))open.set(k,{a,b,j0:j})}
 return out}
const AREA_T=new Set(['balc','tile','paver']),STRUCT_T=new Set(['stair','void','duct','balc','tile','paver','boxwin','plants','pillar','gate']);

function analyse(){
 RLIST=[null];for(const L of ROOMS)L.length=0;GRID=[];
 for(const L of[1,2])FR[L]=Math.max(...PLAN.walls.filter(w=>w.f===L&&!w.st).flatMap(w=>[w.y1,w.y2]));FR[3]=FRONT=FR[2];
 for(let L=0;L<3;L++){const g=rasterWalls(L);
  for(let i=0;i<GW;i++){for(const j of[0,GH-1]){const k=j*GW+i;if(g[k]===-2)flood(g,k,-1)}}
  for(let j=0;j<GH;j++){for(const i of[0,GW-1]){const k=j*GW+i;if(g[k]===-2)flood(g,k,-1)}}
  const add=(o)=>{const idx=RLIST.length;const r={idx,L,...o};RLIST.push(r);ROOMS[L].push(r);return r};
  const seeds=[];
  for(const rm of PLAN.rooms.filter(r=>r.f===L)){let k=gi(rm.x,rm.y);
   if(k<0)continue;if(g[k]!==-2){let best=-1;for(let d=1;d<12&&best<0;d++)for(let a=-d;a<=d&&best<0;a++)for(const[di,dj]of[[a,-d],[a,d],[-d,a],[d,a]]){const q=k+dj*GW+di;if(q>=0&&q<g.length&&g[q]===-2){best=q;break}}if(best<0)continue;k=best}
   const r=add({id:rm.id,n:rm.name||'Room',ff:rm.ff,wf:rm.wf,drop:+rm.drop||0});r.cells=[k];g[k]=r.idx;seeds.push(k)}
  const grow=q=>{while(q.length){const nq=[];for(const k of q){const v=g[k],i=k%GW;for(const n of[i>0?k-1:-1,i<GW-1?k+1:-1,k-GW,k+GW])if(n>=0&&n<g.length&&g[n]===-2){g[n]=v;RLIST[v].cells.push(n);nq.push(n)}}q=nq}};grow(seeds);
  for(const rm of PLAN.rooms.filter(r=>r.f===L&&r.zone)){const r=ROOMS[L].find(q=>q.id===rm.id),z=String(rm.zone).split(',').map(Number);if(!r||z.length!==4||!z.every(Number.isFinite))continue;const a=gi(z[0],z[1]),b=gi(z[2],z[3]),i0=a%GW,i1=b%GW,j0=(a-i0)/GW,j1=(b-i1)/GW;
   const inn=k=>{const i=k%GW,j=(k-i)/GW;return i>=i0&&i<=i1&&j>=j0&&j<=j1};for(const k of r.cells)if(!inn(k))g[k]=-2;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*GW+i;if(g[k]>0)g[k]=r.idx}
   for(const q of ROOMS[L])q.cells=[];const rest=[];for(let k=0;k<g.length;k++){const q=g[k]>0&&RLIST[g[k]];if(q&&q.L===L){q.cells.push(k);if(q!==r)rest.push(k)}}grow(rest)}
  for(let k=0;k<g.length;k++)if(g[k]===-2){const tmp=RLIST.length;const cells=flood(g,k,tmp);
   if(cells.length<24){for(const c of cells)g[c]=0;continue}
   const has=t=>PLAN.objects.find(o=>o.f===L&&(t?o.t===t:AREA_T.has(o.t))&&g[gi(o.x,o.y)]===tmp);
   const st=has('stair'),ar=has(),vo=has('void');
   const n=st?.name||ar?.name||(ar?'Balcony':vo?'Lobby':'Passage');
   const r=add({id:'r'+L+'_'+tmp,n,ff:ar?.ff||(st?st.fin:/balcon|wash|open/i.test(n)?'kota':SPEC.room.ff),wf:SPEC.room.wf,drop:0,syn:1});r.cells=cells}
  for(const r of ROOMS[L])r.out=/balcon|verandah|terrace|wash|utility|outside|open|sit.?out|ots/i.test(r.n)||!!PLAN.objects.find(o=>o.f===L&&o.t==='balc'&&g[gi(o.x,o.y)]===r.idx);
  GRID[L]=g}
 const g2=GRID[2];ROOF=new Uint8Array(GW*GH);for(let k=0;k<ROOF.length;k++)ROOF[k]=g2[k]!==-1?1:0;
 TERR=RLIST.length;const tr={idx:TERR,L:3,id:'terrace',n:'Terrace',ff:'terracotta',wf:'#e9e2d4',drop:0,out:1};RLIST.push(tr);ROOMS[3].push(tr);
 const bw=PLAN.walls.filter(isBoundary);const pts=bw.flatMap(w=>[[w.x1,w.y1],[w.x2,w.y2]]);
 SITE.poly=pts.length>2?hull(pts):[[7,0],[41.5,0],[41.5,49.25],[0,49.25]];SITE.ymax=Math.max(...SITE.poly.map(p=>p[1]));
}
function hull(P){P=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(const p of P.reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 return lo.slice(0,-1).concat(up.slice(0,-1))}
function oBox(L,key,F,lx,ly,w,d,y0,y1){const[x,z]=F.W(lx,ly);addBox(L,key,w,y1-y0,d,x,y0,z,F.ry)}
function oSeg(L,F,ax,ay,bx,by,y0,y1,r=.12){const[a,b]=F.W(ax,ay),[c,d]=F.W(bx,by);collSeg(a,b,c,d,r,y0,y1)}
function oFlight(L,key,o,F,lx,w,lyA,hA,lyB,hB,n){const rise=(hB-hA)/n;
 for(let i=0;i<n;i++){const y0=lyA+(lyB-lyA)*i/n,y1=lyA+(lyB-lyA)*(i+1)/n,top=hA+rise*(i+1);oBox(L,(i,nx,ny)=>ny<-.5?'ceil':key,F,lx,(y0+y1)/2,w,Math.abs(y1-y0),top-Math.abs(rise)-.5,top);oBox(L,'steel',F,lx,y0+(y1-y0)*.97,w,.06,top-.02,top+.02);if(o.led||o._led){const sg=Math.sign(lyB-lyA)||1;oBox(L,'lamp',F,lx,y0-sg*.012,w-.12,.025,top-.2,top-.14)}}
 WALK.push({ob:{o,lx,w,lyA,hA,lyB,hB}})}
const GLOWS=[];const SLAB_T=.3,INSET=.13;
function oGlow(L,F,ax,ay,bx,by,ox,oy,hSlab,hLow){const P=(x,y,z)=>{const[a,b]=F.W(x,y);return[a,z,b]};
 GLOWS.push({L,q:[P(ax,ay,hLow+.012),P(bx,by,hLow+.012),P(bx+ox*.75,by+oy*.75,hLow+.012),P(ax+ox*.75,ay+oy*.75,hLow+.012)]});
 const e=.012;GLOWS.push({L,q:[P(ax+ox*e,ay+oy*e,hSlab),P(bx+ox*e,by+oy*e,hSlab),P(bx+ox*e,by+oy*e,hLow),P(ax+ox*e,ay+oy*e,hLow)]});
 const len=Math.hypot(bx-ax,by-ay),mx=(ax+bx)/2+ox*.05,my=(ay+by)/2+oy*.05;oBox(L,'stepLed',F,mx,my,Math.abs(ox)>.5?.05:len-.1,Math.abs(ox)>.5?len-.1:.05,hSlab-.03,hSlab)}
function floatFlight(L,key,o,F,lx,w,lyA,hA,lyB,hB,n,open){const rise=(hB-hA)/n,sg=Math.sign(lyB-lyA)||1;// open = side (+1/-1 in local x) that is not against a wall
 for(let i=0;i<n;i++){const y0=lyA+(lyB-lyA)*i/n,y1=lyA+(lyB-lyA)*(i+1)/n,top=hA+rise*(i+1),a=y0,b=y1+sg*(i<n-1?INSET+.1:0);
  oBox(L,key,F,lx,(a+b)/2,w,Math.abs(b-a),top-SLAB_T,top);
  const rx=lx-open*.06,rw=w-.12,ry=y0+sg*INSET;oBox(L,key,F,rx,ry+sg*.05,rw,.1,top-rise-(i?SLAB_T-.02:0),top-SLAB_T);
  oGlow(L,F,rx-rw/2,ry,rx+rw/2,ry,0,-sg,top-SLAB_T,top-rise)}
 WALK.push({ob:{o,lx,w,lyA,hA,lyB,hB}})}
function slopeBar(L,key,F,x,ya,ha,yb,hb,w,h){const m=(hb-ha)/(yb-ya),g=new THREE.BoxGeometry(w,h,Math.abs(yb-ya)*Math.hypot(1,m));g.rotateX(-Math.atan(m));const[X,Z]=F.W(x,(ya+yb)/2);_q.setFromEuler(_e.set(0,F.ry,0));_m.compose(_v.set(X,(ha+hb)/2,Z),_q,_s);g.applyMatrix4(_m);pushGeo(L,g,()=>key)}
function slopeRail(L,F,x,ya,na,yb,nb,cap,h=3.4){const at=y=>na+(nb-na)*(y-ya)/(yb-ya),k=Math.round(Math.abs(yb-ya)/.4);
 slopeBar(L,'blackMetal',F,x,ya,na+.25,yb,nb+.25,.1,.08);slopeBar(L,'blackMetal',F,x,ya,na+h-.2,yb,nb+h-.2,.16,.12);if(cap)slopeBar(L,'m:teak',F,x,ya,na+h-.07,yb,nb+h-.07,.3,.14);
 for(let i=0;i<=k;i++){const y=ya+(yb-ya)*i/k,e=i===0||i===k;oBox(L,'blackMetal',F,x,y,e?.12:.06,e?.12:.06,at(y)-(e?.02:-.22),at(y)+h-.2)}}
function wrapSteps(o){const L=o.f,F=frame(o),key='sf:'+o.id,W=o.w/2,t=o.d/2,sx=+o.wside||1,r=(+o.wrap||0)/2,wl=+o.wl||0,rm=roomAt(L,...F.W(0,0)),dr=rm&&rm.drop||1,T=LV[L]+.06,B=LV[L]-dr,mid=B+dr/2+.02,y0=-o.d/2,hi=1.2;
 const R=(xa,xb,ya,yb,top,low,ex={})=>{// one slab with its set-back base; ex = exposed edges
   const x1=Math.min(xa*sx,xb*sx),x2=Math.max(xa*sx,xb*sx);oBox(L,key,F,(x1+x2)/2,(ya+yb)/2,x2-x1,yb-ya,top-SLAB_T,top);
   const bx1=x1+((sx>0&&ex.s)?INSET:0),bx2=x2-((sx<0&&ex.s)?INSET:0),by2=yb-(ex.y?INSET:0);oBox(L,key,F,(bx1+bx2)/2,(ya+by2)/2,bx2-bx1,by2-ya,B-.02,top-SLAB_T);
   const[p,q]=F.W(x1,ya),[u,v]=F.W(x2,yb);WALK.push({rect:[Math.min(p,u),Math.min(q,v),Math.max(p,u),Math.max(q,v)],y:top})};
 const G=(ax,ay,bx,by,ox,oy,top,low)=>oGlow(L,F,ax*sx,ay,bx*sx,by,ox*sx,oy,top-SLAB_T,low);
 const y1=y0+t,ye=y0+wl;
 R(-W,W-r,y0-hi,y0,T,mid,{y:1});if(r){R(W-r,W,y0-hi,y0+.01,T,mid);R(W-r,W,y0,ye-r,T,mid,{s:1,y:1})}
 G(-W,y0-INSET,W-r+INSET,y0-INSET,0,1,T,mid);if(r){G(W-r+INSET,y0-INSET,W-r+INSET,ye-r-INSET,-1,0,T,mid);G(W-r+INSET,ye-r-INSET,W,ye-r-INSET,0,1,T,mid)}
 R(-W,W-2*r,y0-INSET-.1,y1,mid,B,{y:1});if(r){R(W-2*r,W-r+INSET+.1,y0-INSET-.1,y1+.01,mid,B);R(W-2*r,W-r+INSET+.1,y1,ye,mid,B,{s:1,y:1});R(W-r,W,ye-r-INSET-.1,ye,mid,B,{y:1})}
 const f=B+.04;G(-W,y1-INSET,W-2*r+INSET,y1-INSET,0,1,mid,f);if(r){G(W-2*r+INSET,y1-INSET,W-2*r+INSET,ye-INSET,-1,0,mid,f);G(W-2*r+INSET,ye-INSET,W,ye-INSET,0,1,mid,f)}}
const LAND=[];
function landingOver(w){const L=LAND.find(q=>{if(q.L!==w.f)return false;const[x,y]=q.fr.Lc((w.x1+w.x2)/2,(w.y1+w.y2)/2),[x1]=q.fr.Lc(w.x1,w.y1),[x2]=q.fr.Lc(w.x2,w.y2);return Math.abs(x)<q.w/2-.5&&y>q.a+.7&&y<q.b+.5&&Math.abs(x1-x2)>q.w*.5});return L?L.y:null}
function aboveLanding(L,x,z){return LAND.find(q=>{if(q.L!==L)return false;const[a,b]=q.fr.Lc(x,z);return Math.abs(a)<q.w/2+.3&&b>q.a-.3&&b<q.b+.1})}
function stairWall(q){for(const s of[1,-1]){const r=roomAt(q.L,...q.fr.W(s*q.w/4,0));if(r&&!r.out)return'w:'+r.id}return'x:plaster'}
function stairs(){
 LAND.length=0;GLOWS.length=0;for(const H of HOLES)H.length=0;
 const st=PLAN.objects.filter(o=>o.t==='stair'&&o.f<3);
 const over=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.d+b.d)/2;
 for(const S of st){const L=S.f,key='sf:'+S.id;let F=S,side=-1,dog=S.up===2;
  if(!dog){const up=st.find(o=>o.f===L+1&&o.up===2&&over(o,S));if(up){F=up;dog=true;side=frame(up).Lc(S.x,S.y)[0]<0?-1:1}}
  F._led=S.led?1:0;const fr=frame(F),w=F.w,d=F.d,h0=LV[L],h1=LV[L+1],N=Math.max(4,Math.round((h1-h0)/.58)),top=L===2;
  if(dog){const n1=S.n1>1&&S.n1<N-1?Math.round(S.n1):Math.floor(N/2),hm=S.n1?h0+(h1-h0)*n1/N:(h0+h1)/2,hw=w/2;let Ld=Math.min(hw,4.2);
   for(const q of PLAN.walls){if(q.f!==L||q.st==='rail')continue;const[ax,ay]=fr.Lc(q.x1,q.y1),[bx,by]=fr.Lc(q.x2,q.y2);if(Math.abs(ay-by)>.05||Math.min(ax,bx)>-w/2+.3||Math.max(ax,bx)<w/2-.3)continue;const face=Math.max(ay,by)+(q.t||.3)/2,gap=(-d/2-Ld)-face;if(face<-d/2-Ld+.02&&gap<1.2)Ld+=gap}
   const given=!!S.n1,rs=(h1-h0)/N,e2=given?Math.min(d/2,-d/2+(N-n1-1)*d/(n1-1)):d/2;
   const own=S.led&&given,q=fr.Lc(S.x,S.y),sw=S.w,yS=q[1]+S.d/2,yE=q[1]-S.d/2;
   if(own){floatFlight(L,key,F,fr,q[0],sw,yS,h0,yE,hm-rs,n1-1,-side);if(yE>-d/2){oBox(L,key,fr,q[0],(yE-d/2)/2,sw,yE+d/2,hm-.6,hm);WALK.push({ob:{o:F,lx:q[0],w:sw,lyA:yE,hA:hm,lyB:-d/2,hB:hm}})}
    const ry=yE-INSET,x=q[0]+side*.06;oGlow(L,fr,x-sw/2+.06,yE+.012,x+sw/2-.06,yE+.012,0,1,hm-SLAB_T,hm-rs)}
   else if(given)oFlight(L,key,F,fr,side*w/4,hw-.12,d/2,h0,-d/2,hm-rs,n1-1);else oFlight(L,key,F,fr,side*w/4,hw-.12,d/2,h0,-d/2,hm,n1);
   oBox(L,(i,nx,ny)=>ny<-.5?'ceil':key,fr,0,-d/2-Ld/2,w,Ld,hm-.6,hm);WALK.push({ob:{o:F,lx:0,w,lyA:-d/2,hA:hm,lyB:-d/2-Ld,hB:hm}});
   if(own){floatFlight(L,key,F,fr,-side*w/4,hw-.12,-d/2,hm,e2,h1-rs,N-n1-1,side)}else if(given)oFlight(L,key,F,fr,-side*w/4,hw-.12,-d/2,hm,e2,h1-rs,N-n1-1);else oFlight(L,key,F,fr,-side*w/4,hw-.12,-d/2,hm,d/2,h1,N-n1);
   {const cups=PLAN.objects.filter(c=>CUP.has(c.t)&&c.f===L&&Math.abs(fr.Lc(c.x,c.y)[0])<w/2&&Math.abs(fr.Lc(c.x,c.y)[1])<d/2);let y=-d/2;
    const sp=(a,b,lo)=>{if(b-a>.02&&!S.rail)oBox(L,'x:plaster',fr,0,(a+b)/2,.22,b-a,lo,h1+3.2)};
    for(const c of cups){const m=fr.Lc(c.x,c.y)[1],a=Math.max(y,m-c.w/2),b=Math.min(d/2,m+c.w/2);sp(y,a,h0);sp(a,b,h0+7);y=b;
     const st=q=>h0+(hm-h0)*(d/2-q)/d;if(!S.rail)for(let q=a+.2;q<b;q+=.42){const s0=st(q)+.05,s1=Math.min(h0+7,s0+2.9);if(s1-s0>.3)oBox(L,'blackMetal',fr,side*.06,q,.07,.07,s0,s1)}
     {const k=(hm-h0)/d,qa=Math.max(a,d/2-(4.1)/k),ln=b-qa;if(ln>.5&&!S.rail){const g=new THREE.BoxGeometry(.16,.12,ln*Math.hypot(1,k));g.rotateX(Math.atan(k));const[x,z]=fr.W(side*.06,(qa+b)/2);_q.setFromEuler(_e.set(0,fr.ry,0));_m.compose(_v.set(x,st((qa+b)/2)+2.98,z),_q,_s);g.applyMatrix4(_m);pushGeo(L,g,()=>'m:teak')}}}
    sp(y,d/2,h0)}if(!own||!S.rail)oSeg(L,fr,0,-d/2,0,d/2,h0,h1+3.2);
    if(own){const xo=q[0]-side*sw/2,xi=-side*.06,m=(hm-rs-h0)/(yE-yS),at=y=>h0+m*(y-yS),cap=S.rail==='barsWood';
     slopeBar(L,'blackMetal',fr,xo+side*.12,yS-.35,at(yS-.35)-.58,yE,at(yE)-.58,.14,.56);
     {const ya=-d/2,k2=(h1-rs-hm)/(e2-ya);slopeBar(L,'blackMetal',fr,xi-side*.12,ya+.4,hm+k2*.4-.58,e2,hm+k2*(e2-ya)-.58,.14,.56)}
     for(let i=0;i<n1-1;i++){const ym=yS+(yE-yS)*(i+.5)/(n1-1);const cup=PLAN.objects.some(c=>CUP.has(c.t)&&c.f===L&&Math.abs(fr.Lc(c.x,c.y)[0])<w/2&&Math.abs(fr.Lc(c.x,c.y)[1]-ym)<c.w/2);oBox(L,'m:#f1eee8',fr,xo+side*.12,ym,.1,Math.abs(yE-yS)/(n1-1)+.01,cup?at(ym)-1.7:h0-1.1,at(ym)-.6)}
     for(const c of PLAN.objects)if(CUP.has(c.t)&&c.f===L){const[cx,cy]=fr.Lc(c.x,c.y);if(Math.abs(cx)<w/2&&Math.abs(cy)<d/2)oBox(L,'m:'+(c.fin||'whiteLam'),fr,xo-side*.03,(yS+yE)/2-.1,.08,yS-yE-.3,h0-1,h0+.02)}
     if(S.rail){const hr=+S.rh||3.4;slopeRail(L,fr,xo+side*.14,yS-.1,h0+rs,yE,hm,cap,hr);slopeRail(L,fr,xi-side*.14,-d/2+.1,hm+rs,e2,h1,cap,hr);
      oSeg(L,fr,xo+side*.14,yS,xo+side*.14,yE,h0-1,hm+hr);oSeg(L,fr,xi-side*.14,-d/2,xi-side*.14,e2,hm-.3,h1+hr)}}
   if(S.rail==='glass'){const gx=side*.09,P=[[d/2,h0-.3],[-d/2,hm-.55],[-d/2,hm+3.2],[d/2,h0+3.2]].map(([ly,y])=>{const[x,z]=fr.W(gx,ly);return[x,y,z]});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute([...P[0],...P[1],...P[2],...P[0],...P[2],...P[3],...P[0],...P[2],...P[1],...P[0],...P[3],...P[2]],3));G.computeVertexNormals();pushGeo(L,G,()=>'railGlass');
    const k=(hm-h0)/d,ln=d*Math.hypot(1,k),g=new THREE.BoxGeometry(.06,.05,ln);g.rotateX(Math.atan(k));const[x,z]=fr.W(gx,0);_q.setFromEuler(_e.set(0,fr.ry,0));_m.compose(_v.set(x,(h0+hm)/2+3.2,z),_q,_s);g.applyMatrix4(_m);pushGeo(L,g,()=>'blackMetal');
    {const ux=-side*.09,ya=-d/2,yb=e2,ha=hm,hb=h1-rs,P2=[[ya,ha-.55],[yb,hb-.55],[yb,hb+3.2],[ya,ha+3.2]].map(([ly,y])=>{const[x,z]=fr.W(ux,ly);return[x,y,z]});
     const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute([...P2[0],...P2[1],...P2[2],...P2[0],...P2[2],...P2[3],...P2[0],...P2[2],...P2[1],...P2[0],...P2[3],...P2[2]],3));G2.computeVertexNormals();pushGeo(L,G2,()=>'railGlass');
     const k2=(hb-ha)/(yb-ya),l2=Math.abs(yb-ya)*Math.hypot(1,k2),g2=new THREE.BoxGeometry(.06,.05,l2);g2.rotateX(-Math.atan(k2));const[x2,z2]=fr.W(ux,(ya+yb)/2);_m.compose(_v.set(x2,(ha+hb)/2+3.2,z2),_q,_s);g2.applyMatrix4(_m);pushGeo(L,g2,()=>'blackMetal');
     oSeg(L,fr,ux,ya,ux,yb,ha,hb+3.2)}}
   oSeg(L,fr,-w/2,-d/2,-w/2,d/2,h0+1.2,h1-.3);oSeg(L,fr,w/2,-d/2,w/2,d/2,h0+1.2,h1-.3);
   LAND.push({L,fr,w,a:-d/2-Ld,b:-d/2,y:hm-.6});
   const hole=(lx,ww,a,b)=>{const[x,y]=fr.W(lx,(a+b)/2);HOLES[L+1].push({x,y,w:ww,d:b-a,r:F.r||0,stair:1})};
   {// a stair starting on the floor above over the first flight's half: the cut there stops at its foot, so the floor runs on to its first step
    let hb=d/2;const hx0=side*w/4-hw/2,hx1=side*w/4+hw/2,lo=Math.min(e2,d/2);for(const U of st){if(U.f!==L+1||U===F||U===S)continue;const Uf=frame(U),P=[[-U.w/2,-U.d/2],[U.w/2,-U.d/2],[U.w/2,U.d/2],[-U.w/2,U.d/2]].map(p=>fr.Lc(...Uf.W(...p)));
     const x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1]));if(x1>hx0+.2&&x0<hx1-.2&&y0<d/2)hb=Math.min(hb,Math.max(-d/2,y1))}
    if(e2>d/2-.05){if(hb>=d/2-.05)hole(0,w,-d/2-Ld,d/2);else{hole(-side*w/4,hw,-d/2-Ld,d/2);hole(side*w/4,hw,-d/2-Ld,hb)}}
    else{hole(-side*w/4,hw,-d/2-Ld,e2);hole(side*w/4,hw,-d/2-Ld,Math.max(e2,hb))}}
   if(top&&!/outside|outer/i.test((S.name||'')+(F.name||'')))mumty(F,fr,w,d,Ld,-side);else if(top)holeRail(F,fr,w,d,Ld,-side)}
  else{oFlight(L,key,F,fr,0,w,d/2,h0,-d/2,h1,N);oSeg(L,fr,-w/2,-d/2,-w/2,d/2,h0+1.2,h1-.3);oSeg(L,fr,w/2,-d/2,w/2,d/2,h0+1.2,h1-.3);
   HOLES[L+1].push({x:F.x,y:F.y,w,d,r:F.r||0,stair:1});if(top)mumty(F,fr,w,d,0,0)}}}
function holeRail(F,fr,w,d,Ld,arr){const R=(ax,ay,bx,by)=>{const[p,q]=fr.W(ax,ay),[s2,t]=fr.W(bx,by);rail(3,p,q,s2,t,{metal:1})};const a=-d/2-Ld,b=d/2,l=-w/2,r=w/2;R(l,a,r,a);R(l,a,l,b);R(r,a,r,b);if(arr<0)R(0,b,r,b);else R(l,b,0,b)}
function mumty(F,fr,w,d,Ld,arr){const y=LV[3],H=8.5,a=-d/2-Ld-.3,b=d/2+.3,l=-w/2-.3,r=w/2+.3;
 const Wl=(ax,ay,bx,by,ops)=>{const[p,q]=fr.W(ax,ay),[s,t]=fr.W(bx,by);wall(3,p,q,s,t,{e:1,h:H,t:.5,key:'x:plaster',ops})};
 Wl(l,a,r,a);Wl(l,a,l,b);Wl(r,a,r,b);
 const dl=arr<0?l+.3:0,dr=arr<0?0:r-.3,L2=r-l;Wl(l,b,r,b,arr?[{sa:1,k:'d',a:dl-l+.1,b:dr-l-.1,s0:7,o:{side:1,hinge:0}}]:[{sa:1,k:'d',a:L2/2-1.5,b:L2/2+1.5,s0:7,o:{side:1,hinge:0}}]);
 const[cx,cz]=fr.W(0,(a+b)/2);addBox(3,(i,nx,ny)=>ny<-.5?'ceil':ny>.5?'slabTop':'x:plaster',r-l+1,.6,b-a+1,cx,y+H,cz,fr.ry)}
function opsFor(w,L,yoff){const l=Math.hypot(w.x2-w.x1,w.y2-w.y1);
 return PLAN.openings.filter(o=>o.wall===w.id).map(o=>{const a=Math.max(.05,o.s-o.w/2),b=Math.min(l-.05,o.s+o.w/2);
  if(o.t==='win'){const bx=PLAN.objects.find(q=>q.t==='boxwin'&&q.f===L&&Math.hypot(q.x-o.x,q.y-o.y)<Math.max(2,q.w/2));
   return{sa:1,k:bx?'bw':'w',a,b,s0:yoff+(+o.sill||0),s1:yoff+(+o.sill||0)+(+o.h||4),o:{box:!!bx,bxo:bx,op:o}}}
  const k=o.t==='dm'?'dm':o.t==='dd'?'dd':o.t==='gap'?'o':'d';return{sa:1,k,a,b,s0:yoff+(+o.h||7),o:{side:o.side,hinge:o.hinge,op:o}}})}
function shelfScreen(L,w,l,ux,uy,base,h){if(w.v==='open')return openShelf(L,w,l,ux,uy,base,h);const k='m:'+(w.fin||'oak'),ry=Math.atan2(-uy,ux),t=Math.max(.5,w.t),lo=2.7,top=h-.45,sh=Math.min(2.4,l*.3),post=.8;
 const b=(key,s,ww,y0,y1,d,off=0)=>addBox(L,key,ww,y1-y0,d,w.x1+ux*s-uy*off,base+y0,w.y1+uy*s+ux*off,ry);
 b(k,l/2,l,0,lo-.12,t);b(k,l/2,l+.1,lo-.12,lo,t+.16);b(k,l/2,l+.1,top,h,t+.16);b(k,post/2,post,lo,top,t);
 const a=post,e=l-sh,n=Math.max(1,Math.round((e-a)/.52));for(let i=1;i<n;i++)b(k,a+(e-a)*i/n,.13,lo,top,.16);
 b(k,e+.05,.1,lo,top,t);b(k,l-.05,.1,lo,top,t);const m=Math.max(2,Math.round((top-lo)/1.45));
 for(let i=0;i<m;i++){const y=lo+(top-lo)*i/m;if(i)b(k,e+sh/2,sh,y-.09,y,t);if(y-lo>5)continue;
  if(i%3===0){b('m:#c0764a',e+sh*.32,.28,y,y+.62,.28);b('m:#e8e0d0',e+sh*.68,.42,y,y+.26,.34)}
  else if(i%3===1){for(let j=0;j<5;j++)b('m:'+['#51627a','#d8cdb8','#7d8c71','#a5543c','#ece4d6'][j],e+.4+j*.15,.12,y,y+.62+(j%2)*.12,.42);b('m:#2b2c2e',e+sh*.75,.26,y,y+.42,.26)}
  else{b('m:#f7f7f5',e+sh*.5,.5,y,y+.2,.4);b('m:#7d8c71',e+sh*.5,.2,y+.2,y+.6,.2)}}
 collSeg(w.x1,w.y1,w.x2,w.y2,t/2,base,base+h)}
function glassSide(w,L){return PLAN.objects.some(o=>{if(o.t!=='stair'||o.f!==L||!o.rail)return false;const F=frame(o),[ax,ay]=F.Lc(w.x1,w.y1),[bx,by]=F.Lc(w.x2,w.y2);
 return Math.abs(ax-bx)<.05&&Math.abs(Math.abs(ax)-o.w/2)<.45&&Math.min(ay,by)>-o.d/2-.6&&Math.max(ay,by)<o.d/2+.6})}
function openShelf(L,w,l,ux,uy,base,h){const k='m:'+(w.fin||'oak'),ry=Math.atan2(-uy,ux),t=Math.max(.6,w.t||.9),lo=2.5,top=Math.min(h-.2,8.2),fm=.1;
 const b=(key,s,ww,y0,y1,d,off=0)=>addBox(L,key,ww,y1-y0,d,w.x1+ux*s-uy*off,base+y0,w.y1+uy*s+ux*off,ry);
 b(k,l/2,l,.25,lo,t);b('blackMetal',l/2,l-.1,0,.25,t-.1);for(let i=1;i<4;i++)b('m:#6b4f36',l*i/4,.02,.45,lo-.2,t+.01);
 for(const s of[fm/2,l-fm/2])b('blackMetal',s,fm,lo,top,t);b('blackMetal',l/2,l,top-fm,top,t);b('blackMetal',l/2,l,lo,lo+.06,t);
 const ys=[lo+(top-lo)*.27,lo+(top-lo)*.53,lo+(top-lo)*.79];
 ys.forEach((y,i)=>{b(k,l/2,l-2*fm,y-.12,y,t-.06);b('lamp',l/2,l-.4,y-.15,y-.12,.06,-(t/2-.15));
  const P=[[.18,'#c0764a',.3,.75],[.42,'#e8e0d0',.5,.3],[.66,'#2b2c2e',.28,.5]];for(const[f,c,ww,hh]of P){const s=l*((f+i*.11)%1*.8+.1);b('m:'+c,s,ww,y,y+hh,ww)}
  if(i===1)for(let j=0;j<6;j++)b('m:'+['#51627a','#d8cdb8','#7d8c71','#a5543c','#ece4d6','#3e4a3d'][j],l*.78+j*.14,.12,y,y+.6+(j%2)*.12,.45)});
 collSeg(w.x1,w.y1,w.x2,w.y2,t/2,base,base+lo)}
function buildHouse(){
 const H=PLAN.house,S=H.slab;
 LV[0]=PLAN.levels[0];LV[1]=PLAN.levels[1];LV[2]=PLAN.levels[2];LV[3]=PLAN.levels[3];FH=H.fh0;
 analyse();{const bx=PLAN.objects.find(o=>o.t==='boxwin'&&o.f===2&&o.y>FRONT-1.5);const fw=PLAN.walls.filter(w=>w.f>0&&!w.st&&Math.abs(w.y1-w.y2)<.01&&Math.min(w.y1,w.y2)>FR[w.f]-.6);const X0=fw.length?Math.min(...fw.flatMap(w=>[w.x1,w.x2])):0;XS=bx?Math.max(X0+4,bx.x-bx.w/2-2.6):1e9}stairs();
 const maxDrop=L=>Math.max(0,...ROOMS[L].map(r=>r.drop||0));
 const Y=SITE.ymax;
 addBox(-1,'grass',600,.1,600,24,-.12,24);
 slab(-1,SITE.poly,[],.03,.03,{top:'sitePavers',side:'sitePavers',bot:'sitePavers',walk:false});
 addBox(-1,'kerb',300,.35,2.6,24,0,Y+1.45);WALK.push({rect:[-130,Y+.15,180,Y+2.75],y:.35});
 addBox(-1,'asphalt',300,.05,30,24,-.02,Y+17.75);for(let x=-120;x<170;x+=12)addBox(-1,'paint',6,.02,.4,x,.03,Y+17.75);
 const xs=SITE.poly.map(p=>p[0]);addBox(-1,'nbr',40,9,50,Math.max(...xs)+21,0,Y/2);addBox(-1,'nbr',30,8,50,Math.min(...xs)-16,0,Y/2);
 palm(-1,Math.min(...xs)-3,Y+1.8,17);palm(-1,Math.max(...xs)+3,Y+2,15);
 for(const w of PLAN.walls.filter(isBoundary)){const front=Math.min(w.y1,w.y2)>SITE.ymax-1.5;const hedge=front&&PLAN.objects.some(o=>o.t==='plants'&&o.f===0&&o.y>SITE.ymax-2.5&&o.w>o.d*3&&Math.abs(o.x-(w.x1+w.x2)/2)<Math.abs(w.x2-w.x1)/2+1);wall(-1,w.x1,w.y1,w.x2,w.y2,{base:0,h:hedge?1.2:w.h,t:Math.max(.3,w.t),key:w.fin?'m:'+w.fin:front?'stoneWall':'x:plaster'})}
 for(let L=0;L<3;L++){const g=GRID[L],md=maxDrop(L);
  const area=PLAN.objects.filter(o=>o.f===L&&AREA_T.has(o.t)),holes=HOLES[L].concat(PLAN.objects.filter(o=>o.f===L&&(o.t==='void'||o.t==='duct')));
  const inHole=k=>{const x=gcx(k%GW),y=gcy((k/GW)|0);return holes.some(h=>inObj(h,x,y,h.t==='void'&&g[k]===0?.45:0))};
  const dropAt=k=>lab[k]>0?RLIST[lab[k]].drop||0:0;// the strip under a wall lies at the level of the room next to it
  const inside=new Uint8Array(GW*GH);for(let k=0;k<inside.length;k++){if(g[k]!==-1&&!inHole(k))inside[k]=1}
  if(L===0)for(const op of PLAN.openings.filter(o=>o.f===0&&o.t==='gap')){const w=PLAN.walls.find(q=>q.id===op.wall);if(!w)continue;const l=Math.hypot(w.x2-w.x1,w.y2-w.y1)||1,ux=(w.x2-w.x1)/l,uy=(w.y2-w.y1)/l,nx=-uy,ny=ux;
   const outAt=(x,y)=>{const k=gi(x,y);if(k<0)return true;const v=g[k];return v===-1||(v>0&&RLIST[v]?.out)};const cx=w.x1+ux*op.s,cy=w.y1+uy*op.s,e=(w.t||.3)/2+.6;
   if(!(outAt(cx+nx*e,cy+ny*e)&&outAt(cx-nx*e,cy-ny*e)))continue;
   for(let s2=op.s-op.w/2;s2<=op.s+op.w/2;s2+=.1)for(let t2=-(w.t||.3)/2-.15;t2<=(w.t||.3)/2+.15;t2+=.1){const k=gi(w.x1+ux*s2+nx*t2,w.y1+uy*s2+ny*t2);if(k>=0&&g[k]===0)inside[k]=0}}
  if(L>0)for(const o of area.filter(o=>o.t==='balc'))for(let k=0;k<inside.length;k++){if(!inside[k]&&inObj(o,gcx(k%GW),gcy((k/GW)|0))&&!inHole(k))inside[k]=1}
  const lab=new Int32Array(GW*GH);for(let k=0;k<lab.length;k++){if(!inside[k])continue;let v=g[k];
   if(v<=0){v=0;for(let d=1;d<=5&&!v;d++)for(const q of[k-d,k+d,k-d*GW,k+d*GW])if(q>=0&&q<g.length&&g[q]>0){v=g[q];break}}
   if(!v){let bd=26;for(let dj=-5;dj<=5;dj++)for(let di=-5;di<=5;di++){const e=di*di+dj*dj,q=k+dj*GW+di;if(e<bd&&q>=0&&q<g.length&&g[q]>0){bd=e;v=g[q]}}}// where walls meet, the nearest room is on the diagonal
   lab[k]=v}
  const drops=new Set([0,...ROOMS[L].map(r=>r.drop||0)]);
  for(const dv of drops){const top=LV[L]-dv;const m=k=>inside[k]&&(lab[k]>0?RLIST[lab[k]].drop||0:0)===dv;
   for(const q of rectsOf(m)){const[x0,y0,x1,y1]=q;
    if(L===0)addBox(0,(i,nx,ny)=>ny>.5?'slabTop':'x:stone',x1-x0,top,y1-y0,(x0+x1)/2,0,(y0+y1)/2);
    else addBox(L,(i,nx,ny)=>ny>.5?'slabTop':ny<-.5?'ceil':'x:plaster',x1-x0,S,y1-y0,(x0+x1)/2,top-S,(y0+y1)/2)}}
  const keyAt=k=>{const x=gcx(k%GW),y=gcy((k/GW)|0);const a=area.find(o=>o.t!=='balc'&&inObj(o,x,y));if(a)return'fa:'+a.id;const b=area.find(o=>inObj(o,x,y));if(b&&(lab[k]<=0||RLIST[lab[k]].syn))return'fa:'+b.id;return lab[k]>0?'f:'+RLIST[lab[k]].id:'slabTop'};
  const keyOf=new Array(GW*GH);const keys=new Set();for(let k=0;k<lab.length;k++)if(inside[k]){keyOf[k]=keyAt(k);keys.add(keyOf[k])}
  for(const key of keys)for(const q of rectsOf(k=>inside[k]&&keyOf[k]===key)){const[x0,y0,x1,y1]=q;const k=gi((x0+x1)/2,(y0+y1)/2);const top=LV[L]-dropAt(k);
   addBox(L,key,x1-x0,.04,y1-y0,(x0+x1)/2,top,(y0+y1)/2);WALK.push({rect:q,y:top+.04})}
  for(const p of PLAN.openings){if(p.f!==L||p.t==='win')continue;const w=PLAN.walls.find(q=>q.id===p.wall);if(!w)continue;
   const nx=-p.dy,ny=p.dx,at=s=>gi(p.x+nx*s,p.y+ny*s),e=w.t/2,da=dropAt(at(e+.4)),db=dropAt(at(-e-.4));if(Math.abs(da-db)<.05)continue;
   const sg=da<db?1:-1,hi=Math.min(da,db),lo=Math.max(da,db);let s=-e;while(s<e+.4&&Math.abs(dropAt(at(sg*s))-hi)>.01)s+=.01;
   const len=s+e;if(len<.03)continue;const m=sg*(s-e)/2,cx=p.x+nx*m,cz=p.y+ny*m,flat=Math.abs(p.dx)>.5,ww=p.w-.02;
   addBox(L,'m:granite',ww,lo-hi+.04,len,cx,LV[L]-lo,cz,Math.atan2(-p.dy,p.dx));WALK.push({rect:flat?[cx-ww/2,cz-len/2,cx+ww/2,cz+len/2]:[cx-len/2,cz-ww/2,cx+len/2,cz+ww/2],y:LV[L]-hi+.04})}
  if(L===0)for(const o of area){const F=frame(o),raised=/verandah|porch|sit/i.test(o.name||''),hy=raised?Math.max(.4,LV[0]-.5):.05;
   const[cx,cz]=F.W(0,0);addBox(0,(i,nx,ny)=>ny>.5?'fa:'+o.id:'x:stone',o.w,hy,o.d,cx,0,cz,F.ry);WALK.push({ob:{o,lx:0,w:o.w,lyA:-o.d/2,hA:hy,lyB:o.d/2,hB:hy}})}
  for(const w of PLAN.walls.filter(w=>w.f===L&&!isBoundary(w))){
   if(glassSide(w,L))continue;
   if(w.st==='rail'){rail(L,w.x1,w.y1,w.x2,w.y2,{h:w.h,metal:/metal|steel|alu|bars/i.test(w.fin||''),cap:w.fin==='barsWood'});continue}
   const dx=w.x2-w.x1,dy=w.y2-w.y1,l=Math.hypot(dx,dy)||1e-3,nx=-dy/l,ny=dx/l;let outs=0;
   for(const f of[.2,.5,.8])for(const sg of[1,-1]){const k=gi(w.x1+dx*f+nx*sg*(w.t/2+.6),w.y1+dy*f+ny*sg*(w.t/2+.6));if(k>=0&&GRID[L][k]===-1)outs++}
   const ext=outs>0,yoff=L===0?md:0,base=LV[L]-yoff,h=(ext&&Math.abs(w.h-(H['fh'+L]-S))<.01?H['fh'+L]:w.h)+yoff,under=landingOver(w),hh=under==null?h:Math.min(h,under-base);
   if(w.st==='glass'){wall(L,w.x1,w.y1,w.x2,w.y2,{key:'glass',t:.08,h,base});const[ax,az]=[w.x1,w.y1];addBox(L,'alu',l,.15,.2,(w.x1+w.x2)/2,base+h-.15,(w.y1+w.y2)/2,Math.atan2(-dy,dx));continue}
   if(w.st==='slat'){const n=Math.max(2,Math.round(l/.38)),ry=Math.atan2(-dy,dx),k='m:'+(w.fin||'teak');
    for(let i=0;i<=n;i++){const x=w.x1+dx*i/n,z=w.y1+dy*i/n;addBox(L,k,.16,h,Math.max(.2,w.t*.7),x,base,z,ry)}
    addBox(L,k,l,.25,Math.max(.2,w.t*.7),(w.x1+w.x2)/2,base+h-.25,(w.y1+w.y2)/2,ry);collSeg(w.x1,w.y1,w.x2,w.y2,w.t/2,base,base+h);continue}
   if(w.st==='shelf'){shelfScreen(L,w,l,dx/l,dy/l,base,h);continue}
   const reach=(x,y,ox,oy)=>{let best=0,thru=0;for(const q of PLAN.walls){if(q===w||q.f!==L||isBoundary(q)||q.st==='rail')continue;const ex=q.x2-q.x1,ey=q.y2-q.y1,l2=ex*ex+ey*ey||1;let u=((x-q.x1)*ex+(y-q.y1)*ey)/l2;if(u<-.02||u>1.02)continue;u=Math.max(0,Math.min(1,u));
     const px=q.x1+ex*u,py=q.y1+ey*u,d=Math.hypot(px-x,py-y);if(d>q.t/2+.6)continue;const sgn=(px-x)*ox+(py-y)*oy;if(sgn<-.01)continue;const ql=Math.sqrt(l2),cos=Math.abs((ex*ox+ey*oy)/ql);if(cos>.3)continue;const e=d+q.t*.4-w.t/2;best=Math.max(best,e);if(e<0&&u*ql>q.t+.3&&(1-u)*ql>q.t+.3)thru=e}return best>0?Math.min(.6,best):thru};// a thick wall meeting a thinner one that runs on stops inside it
   const c0=WALLS.length;
   wall(L,w.x1,w.y1,w.x2,w.y2,{e:ext,t:w.t,h:hh,base,key:w.fin?'m:'+w.fin:undefined,ops:opsFor(w,L,yoff).map(p=>under==null?p:{...p,s1:p.s1&&Math.min(p.s1,hh-.1),s0:p.k==='w'||p.k==='bw'?p.s0:Math.min(p.s0,hh-.1)}),x0:reach(w.x1,w.y1,-dx/l,-dy/l),x1:reach(w.x2,w.y2,dx/l,dy/l)});
   if(under!=null)for(const c of WALLS.slice(c0))c.y1=Math.min(c.y1,under-1.2)}// do not stop people on the last steps up to the landing
  for(const o of PLAN.objects.filter(o=>o.f===L&&o.t==='void')){const F=frame(o),w2=o.w/2,d2=o.d/2,R=Math.min(+o.rad||0,o.w,o.d),loc=R>0?[[-w2+R,-d2],[w2,-d2],[w2,d2],[-w2,d2],[-w2,-d2+R]]:[[-w2,-d2],[w2,-d2],[w2,d2],[-w2,d2]];
   if(R>0)for(let j=1;j<10;j++){const t=Math.PI+j/10*Math.PI/2;loc.push([-w2+R+R*Math.cos(t),-d2+R+R*Math.sin(t)])}
   const c=loc.map(p=>F.W(...p)),op={metal:1,fascia:1,cap:o.rail==='barsWood'};
   for(let i=0;i<c.length;i++){const[a,b]=c[i],[p,q]=c[(i+1)%c.length];const mx=(a+p)/2,mz=(b+q)/2,ex=p-a,ez=q-b,el=Math.hypot(ex,ez)||1;let nx2=ez/el,nz2=-ex/el;if(nx2*(mx-o.x)+nz2*(mz-o.y)<0){nx2=-nx2;nz2=-nz2}const back=gi(mx+nx2*.6,mz+nz2*.6);
    if(back>=0&&GRID[L][back]===0)continue;rail(L,a,b,p,q,op)}}
 }
 {const holes=HOLES[3].concat(PLAN.objects.filter(o=>o.f===2&&o.t==='duct'));const inH=k=>holes.some(h=>inObj(h,gcx(k%GW),gcy((k/GW)|0)));
  const m=k=>ROOF[k]&&!inH(k);
  for(const q of rectsOf(m).flatMap(q=>q[0]<XS-.05&&q[2]>XS+.05?[[q[0],q[1],XS,q[3]],[XS,q[1],q[2],q[3]]]:[q])){const[x0,y0,x1,y1]=q;addBox(3,(i,nx,ny,nz,px,py,pz)=>ny>.5?'f:terrace':ny<-.5?'ceil':nz>.7&&pz>frontAt(2,px)-.2?(px>XS?'x:slat':'x:trav'):'x:plaster',x1-x0,S,y1-y0,(x0+x1)/2,LV[3]-S,(y0+y1)/2);WALK.push({rect:q,y:LV[3]})}
  const ducts=PLAN.objects.filter(o=>o.f===2&&o.t==='duct'),RF=new Uint8Array(ROOF.length);for(let k=0;k<RF.length;k++)RF[k]=ROOF[k]&&!ducts.some(h=>inObj(h,gcx(k%GW),gcy((k/GW)|0),.26))?1:0;
  const segs=[];
  for(let j=0;j<=GH;j++){let run=null;for(let i=0;i<=GW;i++){const a=!!(j>0&&i<GW&&RF[(j-1)*GW+i]),b=!!(j<GH&&i<GW&&RF[j*GW+i]);const e=i<GW&&a!==b?(b?1:-1):0;
    if(run&&e!==run.e){segs.push([GX0+run.i*GS,GY0+j*GS,GX0+i*GS,GY0+j*GS,0,run.e]);run=null}if(e&&!run)run={i,e}}}
  for(let i=0;i<=GW;i++){let run=null;for(let j=0;j<=GH;j++){const a=!!(i>0&&j<GH&&RF[j*GW+i-1]),b=!!(i<GW&&j<GH&&RF[j*GW+i]);const e=j<GH&&a!==b?(b?1:-1):0;
    if(run&&e!==run.e){segs.push([GX0+i*GS,GY0+run.j*GS,GX0+i*GS,GY0+j*GS,1,run.e]);run=null}if(e&&!run)run={j,e}}}
  for(let i=segs.length-1;i>=0;i--){const q=segs[i];if(!q[4]&&q[0]<XS-.3&&q[2]>XS+.3){segs.splice(i,1,[q[0],q[1],XS,q[3],0,q[5]],[XS,q[1],q[2],q[3],0,q[5]])}}
  const roofAt=(x,y)=>{const k=gi(x,y);return k>=0&&!!ROOF[k]},ext=(x,y,v,e,d)=>{const q=.125*e,a=v?roofAt(x+q,y+d*.125):roofAt(x+d*.125,y+q),b=v?roofAt(x-q,y+d*.125):roofAt(x+d*.125,y-q);return a&&b?(v?0:.5):a?0:(v?-.5:0)};
  for(const[x1,y1,x2,y2,v,e]of segs){if(Math.hypot(x2-x1,y2-y1)<.6)continue;const o=.25*e,j={e:1,h:3.5,t:.5,x0:ext(x1,y1,v,e,-1)-.25,x1:ext(x2,y2,v,e,1)-.25};
   if(v)wall(3,x1+o,y1,x2+o,y2,j);else wall(3,x1,y1+o,x2,y2+o,j)}}
 for(const o of PLAN.objects)if(o.t==='steps'&&o.led)wrapSteps(o);
 for(const o of PLAN.objects){const L=o.f,F=frame(o),[cx,cz]=F.W(0,0),y=L===0&&!roomAt(0,cx,cz)?0:LV[L];
  if(o.t==='plants'&&L===0&&cz>SITE.ymax-2.5&&o.w>o.d*3){addBox(L,'planter',o.w,1.2,o.d,cx,y,cz,F.ry);addBox(L,'hedge',o.w-.3,4.2,o.d-.3,cx,y+1.2,cz,F.ry);bush(L,cx,y+3.3,cz,o.w/2,2.2,o.d/2+.1,Math.min(2400,Math.round(o.w*70)),'leafSmall',.8);bush(L,cx,y+1.4,cz+o.d/2+.3,o.w/2,.4,.4,Math.round(o.w*14),'leafBig',.7);collSeg(...F.W(-o.w/2,0),...F.W(o.w/2,0),o.d/2,y,y+5.4)}
  else if(o.t==='plants'){addBox(L,'planter',o.w,1.5,o.d,cx,y,cz,F.ry);bush(L,cx,y+2.6,cz,o.w/2,1.2,o.d/2,Math.min(1600,Math.round(o.w*o.d*40)),'leafSmall',.8);collSeg(...F.W(-o.w/2,0),...F.W(o.w/2,0),o.d/2,y,y+1.5)}
  else if(o.t==='pillar'){const h=o.h||7.2;addBox(L,'x:stone',o.w,h,o.d,cx,y,cz,F.ry);addBox(L,'lamp',o.w*.5,.3,o.d*.5,cx,y+h,cz);collSeg(cx,cz-.01,cx,cz+.01,Math.max(o.w,o.d)/2,y,y+h)}
  else if(o.t==='gate'){const h=o.h||6;if(o.w<6){addBox(L,'gate',o.w-.1,h,Math.max(.15,o.d*.5),cx,y+.2,cz,F.ry)}else{addBox(L,'gate',o.w,h,Math.max(.15,o.d*.5),cx,y+.2,cz,F.ry);collSeg(...F.W(-o.w/2,0),...F.W(o.w/2,0),.2,y,y+h)}}
  else if(o.t==='duct'&&L>0){}
 }
 for(const o of PLAN.objects.filter(o=>o.t==='boxwin')){const op=PLAN.openings.find(p=>p.f===o.f&&p.t==='win'&&Math.hypot(p.x-o.x,p.y-o.y)<Math.max(2,o.w/2));if(!op)continue;
  const w=PLAN.walls.find(q=>q.id===op.wall);if(!w)continue;const L=o.f,l=Math.hypot(w.x2-w.x1,w.y2-w.y1),ux=(w.x2-w.x1)/l,uy=(w.y2-w.y1)/l,nx=-uy,ny=ux;
  let sg=1;{const k=gi(op.x+nx*(w.t/2+1),op.y+ny*(w.t/2+1));if(k>=0&&GRID[L][k]>0&&!RLIST[GRID[L][k]].out)sg=-1}// sg = outward
  const ry=Math.atan2(-uy,ux),ww=op.w,base=LV[L],sill=+op.sill||0,head=sill+(+op.h||4);
  if(sill<=2.6){const cb=PLAN.objects.some(q=>q.t==='curt'&&q.split&&q.f===o.f&&Math.abs(q.x-o.x)<q.w/2&&Math.abs(q.y-o.y)<3)?.38:0;// a short sheer hangs behind the cushion, which is that much shallower
   const seat=Math.max(1.4,sill),D=w.t+2.2+1.3,off=sg*(w.t/2+2.2)-sg*D/2;const P=(s,f)=>[op.x+ux*s+nx*f,op.y+uy*s+ny*f];
   const[sx,sz]=P(0,off);if(op.panes||op.blind){addBox(L,'m:#ece4d6',ww-.1,seat-.3,D-.1,sx,base+.15,sz,ry);addBox(L,'m:teak',ww,.18,D,sx,base,sz,ry);addBox(L,'m:teak',ww+.1,.18,D+.12,sx,base+seat-.18,sz,ry);
    for(const[s,c,q]of[[-ww/2+2.3,'cushion',1.2],[ww/2-2.1,'cushion3',1.1]]){const[px,pz]=P(s,sg*(w.t/2+1.35-cb));addBox(L,c,q,1.1,.4,px,base+seat+.3,pz,ry+.12)}}
   else addBox(L,'boxWood',ww-.1,seat,D,sx,base,sz,ry);const[cx2,cz2]=P(0,off+sg*(.075-cb/2));addBox(L,'cushion',ww-.9,.3,D-1.25-cb,cx2,base+seat,cz2,ry);
   for(const[s,c]of[[-ww/2+.6,'cushion2'],[ww/2-.6,'cushion2'],[-ww/2+1.5,'cushion3']]){const[px,pz]=P(s,sg*(w.t/2+.88-cb));addBox(L,c,.45,1.2,1.5,px,base+seat+.3,pz,ry)}
   const[qx,qz]=P(0,-sg*(w.t/2+.55));collSeg(...P(-ww/2,-sg*(w.t/2+.55)),...P(ww/2,-sg*(w.t/2+.55)),.1,base,base+seat)}
  if(L>0){const d=ny*sg>.7&&op.y>FRONT-1?boxD(op.y+w.t/2):3,P=(s,f)=>[op.x+ux*s+nx*f,op.y+uy*s+ny*f],f=sg*(w.t/2+d/2);
   const[hx,hz]=P(0,f);addBox(L,'x:frameBox',ww+2.2,1.1,d,hx,base+head+.15,hz,ry);
   for(const s of[-ww/2-.55,ww/2+.55]){const[jx,jz]=P(s,f);addBox(L,'x:frameBox',1.1,head-sill+1.3,d,jx,base+sill-1,jz,ry)}
   const[bx,bz]=P(0,f);addBox(L,'x:frameBox',ww+2.2,.6,d,bx,base+sill-1,bz,ry)}}
 facadeDress();
 LAMPS.length=0;
 for(let L=0;L<3;L++)for(const r of ROOMS[L]){if(r.out||!r.cells?.length||hasLight(L,r))continue;let sx=0,sy=0;for(const k of r.cells){sx+=gcx(k%GW);sy+=gcy((k/GW)|0)}let cx=sx/r.cells.length,cz=sy/r.cells.length;
  if(roomAt(L,cx,cz)!==r){const k=r.cells[r.cells.length>>1];cx=gcx(k%GW);cz=gcy((k/GW)|0)}
  const dbl=L<2&&PLAN.objects.some(o=>o.f===L+1&&o.t==='void'&&inObj(o,cx,cz,1));const cy=dbl?LV[L+2]-S:LV[L+1]-S;
  addBox(L,'lamp',.9,.06,.9,cx,cy-.06,cz);LAMPS.push({L,x:cx,z:cz,y:cy-1.2})}
 decorLamps();
}
const MAPT={bed:'bed',side:'side',ward:'ward',sofa:'sofa',couch:'sofa',coffee:'coffee',round:'arm',tv:'tv',dine6:'dine6',dine4:'dine4',desk:'desk',dress:'dress',shelf:'shelf',swing:'swing',puja:'puja',counter:'kit',sink:'sinkTop',hob:'hobTop',fridge:'fridge',tall:'tall',wash:'washer',wc:'wc',basin:'vanity',basin2:'vanity',shower:'shower',tub:'tub',plant:'plant',car:'car',bike:'bike',steps:'steps',rack:'rack',cup:'cup',pantry:'cup',bench:'bench'};
const TINT=new Set(['sofa','couch','round','ward','tall','counter','bench','cup','pantry']);
function splashLow(o){const F=frame(o),out=[];for(const p of PLAN.openings){if(p.f!==o.f||p.t!=='win'||Math.abs(p.dx*F.c+p.dy*F.s)<.9)continue;const[lx,ly]=F.Lc(p.x,p.y);if(Math.abs(ly+o.d/2)>1.2)continue;const a=Math.max(-o.w/2,lx-p.w/2),b=Math.min(o.w/2,lx+p.w/2);if(b-a>.05)out.push([a,b,+p.sill||0])}return out.sort((a,b)=>a[0]-b[0])}
function roomBeside(L,x,z,ux,uz){if(L>2||!GRID[L])return roomAt(L,x,z);for(let d=0;d<=1.2;d+=.12)for(const g of d?[d,-d]:[0]){const k=gi(x+ux*g,z+uz*g),v=k<0?-1:GRID[L][k];if(v>0)return RLIST[v];if(v===-1)return null}return null}
function planFurniture(){const out=[];for(const o of PLAN.objects){if(STRUCT_T.has(o.t)||(o.t==='steps'&&o.led))continue;const t=MAPT[o.t];if(!t)continue;
 let w=o.w,d=o.d,r=-(o.r||0);if(o.t==='couch'&&d>w){[w,d]=[d,w];r-=90}
 const it={id:o.id,t,L:o.f,x:o.x,z:o.y,r,w,d,pt:o.t,name:o.name||''};const c=TINT.has(o.t)?colorOf(o.fin):null;if(c!=null)it.c=c;
 if(CUP.has(o.t)){const F=frame(o),un=lx=>{const[x,y]=F.W(lx,0);let b=null;for(const s of WALK)if(s.ob&&s.ob.o.t==='stair'){const h=surfH(s,x,y);if(h!=null&&h>LV[o.f]+.05&&h<LV[o.f]+9&&(b==null||h<b))b=h}return b==null?null:Math.max(.25,b-LV[o.f]-1.15)};
  const a=un(-w/2+.05),b=un(w/2-.05);it.hl=a??b??o.h;it.hr=b??a??o.h}
 if(t==='kit')it.low=splashLow(o);
 const fy=getH(o.x,o.y,LV[o.f]+.3);it.y=o.f===0&&!roomAt(0,o.x,o.y)?fy:Math.min(LV[o.f],Math.max(fy,LV[o.f]-3));out.push(it)}return out}
let XS=1e9;
function frontAt(L,x){const q=PLAN.walls.filter(w=>w.f===L&&!w.st&&Math.abs(w.y1-w.y2)<.01&&x>=Math.min(w.x1,w.x2)-.3&&x<=Math.max(w.x1,w.x2)+.3).map(w=>w.y1);return q.length?Math.max(...q):FR[Math.min(L,3)]}
const boxD=face=>Math.max(1.2,Math.min(3,SITE.ymax-.15-face));
function facadeDress(){
 const S=PLAN.house.slab,fw=PLAN.walls.filter(w=>w.f>0&&!w.st&&Math.abs(w.y1-w.y2)<.01&&Math.min(w.y1,w.y2)>FR[w.f]-.6);if(!fw.length)return;
 const X0=Math.min(...fw.flatMap(w=>[w.x1,w.x2])),X1=Math.max(...fw.flatMap(w=>[w.x1,w.x2]));
 const rails=L=>PLAN.walls.filter(w=>w.f===L&&w.st==='rail'&&Math.abs(w.y1-w.y2)<.01&&Math.min(w.y1,w.y2)>Math.min(FR[1],FR[2])-.6);
 const bx=PLAN.objects.find(o=>o.t==='boxwin'&&o.f===2&&o.y>FRONT-1.5);
 const FZ=FRONT+.3;
 const FL=frontAt(2,X0+1),stepped=FRONT-FL>.2,xm=stepped?Math.min(...PLAN.walls.filter(w=>w.f===2&&!w.st&&Math.abs(w.y1-w.y2)<.01&&w.y1>FRONT-.1).flatMap(w=>[w.x1,w.x2]))-.6:X0-.6;
 {const y=LV[3]+3.5,x0=X0-.6,x1=X1+1.4,z0=FRONT-9;for(const[a,b,f]of stepped?[[x0,xm,FL],[xm,x1,FRONT]]:[[x0,x1,FRONT]]){const z1=Math.min(f+3.2,SITE.ymax+.2);addBox(3,(i,nx,ny)=>ny<-.5?'soffit':ny>.5?'slabTop':'fascia',b-a,.9,z1-z0,(a+b)/2,y,(z0+z1)/2)}
  addBox(3,(i,nx,ny)=>ny<-.5?'soffit':ny>.5?'slabTop':'fascia',1.6,.9,z0-1.5,X1+.6,y,(z0+1.5)/2+.75)}
 if(Math.abs(FL-FR[1])>.2){addBox(1,'x:slat',1.5,LV[2]-S-(LV[1]-1),.9,X0+.25,LV[1]-1,FR[1]+.5);addBox(2,'x:slat',1.5,LV[3]+3.5-(LV[2]-S),.9,X0+.25,LV[2]-S,FL+.5)}
 else addBox(1,'x:slat',1.5,LV[3]+3.5-(LV[1]-1),.9,X0+.25,LV[1]-1,FL+.5);
 addBox(1,'x:trav',1.2,LV[3]+3.5-(LV[1]-1),.9,X1+.1,LV[1]-1,FZ+.2);
 const lr=[1,2].map(L=>rails(L).filter(w=>Math.max(w.x1,w.x2)<=X0+.5)[0]).filter(Boolean);
 const lx0=lr.length?Math.min(...lr.flatMap(w=>[w.x1,w.x2])):X0-6.3,lx1=X0-.3,lz=(lr[0]?lr[0].y1:FRONT+.2)+.9,lc=(lx0+lx1)/2,lw=lx1-lx0;
 for(const L of[1,2,3]){const y=LV[L]-(L===3?0:.5),h=L===3?2.4:1.6;addBox(L,'planter',lw,h,1.6,lc,y,lz);
  if(L===1){tropical(L,lc,y+h,lz,lw/2-.4,.5,40,2.4)}else{bush(L,lc,y+h+.3,lz,lw/2,.5,.7,260,'leafSmall',.7);vines(L,lx0+.2,lx1-.2,lz+.75,y+h,L===3?9:6.5,60)}}
 const rr=rails(1).filter(w=>Math.min(w.x1,w.x2)>=X0-1).sort((a,b)=>Math.abs(b.x2-b.x1)-Math.abs(a.x2-a.x1))[0];
 if(rr){const z=rr.y1,ra=Math.min(rr.x1,rr.x2),rb=Math.max(rr.x1,rr.x2),p0=Math.max(ra+3,XS),pw=rb-p0;
  addBox(1,'planter',pw,2.2,1.6,p0+pw/2,LV[1],z-.85);collSeg(p0,z-.85,rb,z-.85,.8,LV[1],LV[1]+2.2);tropical(1,p0+pw/2,LV[1]+2.1,z-.85,pw/2-.5,.5,Math.round(pw*7),3.2);
  addBox(1,'x:slat',rb-XS+.3,1.7,.5,(XS+rb)/2,LV[1]-1.7,z+.2)}
 if(XS<1e8)addBox(2,'x:slat',X1-XS+.5,1.4,.5,(XS+X1)/2,LV[2]-1.4,FZ+.15);
 if(bx){const op=PLAN.openings.find(p=>p.f===2&&p.t==='win'&&Math.hypot(p.x-bx.x,p.y-bx.y)<Math.max(2,bx.w/2));if(op){const y=LV[2]+(+op.sill||0)-.4,z=FRONT+Math.min(2.2,boxD(FRONT+.3)-.7);bush(2,op.x,y+.6,z,op.w/2,.45,.55,260,'leafSmall',.7);tropical(2,op.x,y+.2,z,op.w/2-.3,.4,26,1.3)}}
}
const BOX=new THREE.BoxGeometry(1,1,1);const CYL=new THREE.CylinderGeometry(1,1,1,28);
const M={};const mm=(k,f)=>M[k]??=f();
const MT={
 teak:()=>std({map:tex('grain',2,MK.grain),color:0x9a6136,roughness:.5}),
 oak:()=>std({map:tex('grain',2,MK.grain),color:0xd0a978,roughness:.5}),
 lam:()=>std({color:0xe5ddd0,roughness:.45}),
 black:()=>std({color:0x1c1c1d,roughness:.5,metalness:.2}),
 steel:()=>std({color:0xc3c6c9,roughness:.25,metalness:1}),
 chrome:()=>std({color:0xe5e7ea,roughness:.08,metalness:1}),
 ceramic:()=>std({color:0xf7f7f5,roughness:.1}),
 screen:()=>std({color:0x050607,roughness:.12,metalness:.4}),
 granite:()=>std({map:tex('granite',3,MK.granite),roughness:.2}),
 marble:()=>std({map:tex('makrana',4,MK.makrana),roughness:.15}),
 mirror:()=>std({color:0xffffff,roughness:.02,metalness:1}),
 glow:()=>std({color:0xfff4e0,emissive:0xffd9a0,emissiveIntensity:1.2}),
 gold:()=>std({color:0xc8a35e,roughness:.3,metalness:1}),
 sheet:()=>std({map:tex('fabric',2,MK.fabric),color:0xf4f1ea,roughness:.95}),
 pot:()=>std({color:0xe9e4da,roughness:.6}),
 potT:()=>std({color:0xb0613e,roughness:.8}),
 soil:()=>std({color:0x3b2b20,roughness:1}),
 glass:()=>FIXED.glass(),
 tyre:()=>std({color:0x151515,roughness:.9}),
};
const mt=k=>mm(k,MT[k]);
const fab=c=>std({map:tex('fabric',2,MK.fabric),color:c,roughness:.95});
const paintM=c=>std({color:c,roughness:.3,metalness:.4});
function B(g,mat,w,h,d,x,y,z,ry=0){const m=new THREE.Mesh(BOX,mat);m.scale.set(w,h,d);m.position.set(x,y+h/2,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);return m}
function C(g,mat,r,h,x,y,z,r2){const m=new THREE.Mesh(r2==null?CYL:new THREE.CylinderGeometry(r,r2,1,28),mat);if(r2==null)m.scale.set(r,h,r);else m.scale.set(1,h,1);m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
const LEAFMAT={};
function leafMat(kind){return LEAFMAT[kind]??=std({map:tex(kind,1,MK[kind]),alphaTest:.5,side:THREE.DoubleSide,roughness:.75})}
const LEAFGEO=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
function leafMesh(kind,arr){const im=new THREE.InstancedMesh(LEAFGEO,leafMat(kind),arr.length);arr.forEach((a,i)=>{dummy.position.set(a[0],a[1],a[2]);dummy.rotation.set(a[4],a[3],0);dummy.scale.set(a[5],a[6],1);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);im.setColorAt(i,a[7])});im.castShadow=true;im.receiveShadow=true;return im}
function booksMesh(arr){const im=new THREE.InstancedMesh(BOX,std({roughness:.8}),arr.length);const cols=[0x7b2d26,0x2d4b6b,0xd9c8a0,0x3c5a3c,0x8a6d3b,0x222222,0xb85c38,0xe8e2d0,0x5a4a6a];arr.forEach((b,i)=>{dummy.position.set(b[0],b[1]+b[4]/2,b[2]);dummy.rotation.set(0,b[7]||0,0);dummy.scale.set(b[3],b[4],b[5]);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);im.setColorAt(i,new THREE.Color(cols[Math.floor(b[6]*cols.length)]))});im.castShadow=im.receiveShadow=true;im.userData.part='Books';return im}
function plantInto(g,s,y0,kind='leafBig',n=34){const arr=[];for(let i=0;i<n;i++){const t=R0();arr.push([rnd(-.15,.15)*s,y0+rnd(0,.6)*s,rnd(-.15,.15)*s,rnd(0,6.3),rnd(.15,1.1),rnd(.45,.7)*s,rnd(1.2,2.1)*s,green()])}g.add(leafMesh(kind,arr))}
function chair(g,c,x,z,ry){const k=new THREE.Group();k.position.set(x,0,z);k.rotation.y=ry;B(k,fab(c),1.45,.35,1.45,0,1.45,0);B(k,fab(c),1.45,1.7,.22,0,1.6,-.65);for(const[a,b]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])B(k,mt('teak'),.12,1.45,.12,a,0,b);g.add(k)}
function sofaInto(g,w,c,c2){const f=fab(c),f2=fab(c2??c);B(g,f,w,1.2,3,0,.35,0);for(const[a,b]of[[-w/2+.3,-1.2],[w/2-.3,-1.2],[-w/2+.3,1.2],[w/2-.3,1.2]])B(g,mt('teak'),.14,.35,.14,a,0,b);B(g,f,w,1.6,.7,0,1.3,-1.15);B(g,f,.55,.95,3,-w/2+.275,1.55,0);B(g,f,.55,.95,3,w/2-.275,1.55,0);const n=Math.max(1,Math.round((w-1.1)/2.4)),cw=(w-1.1)/n;for(let i=0;i<n;i++){B(g,f2,cw-.06,.45,2.2,-w/2+.55+cw*(i+.5),1.55,.3);B(g,f2,cw-.1,1.3,.5,-w/2+.55+cw*(i+.5),2.0,-.6)}}
const FURN={
 bed:{n:'Bed',c:0x8c7b6b,make(g,o){const w=o.w||6,l=6.7;B(g,mt('black'),w-.4,.3,l-.6,0,0,0);B(g,mt('teak'),w+.3,.75,l,0,.3,0);B(g,mt('sheet'),w-.15,.75,l-.5,0,1.05,.15);B(g,fab(o.c),w+.8,3.3,.4,0,.8,-l/2+.05);for(const s of[-1,1])B(g,mt('sheet'),w/2-.5,.45,1.1,s*w/4,1.8,-l/2+1.05);B(g,fab(new THREE.Color(o.c).multiplyScalar(.75)),w,.12,1.8,0,1.8,l/2-1.2)}},
 side:{n:'Side table',make(g){B(g,mt('teak'),1.6,1.8,1.4,0,0,0);B(g,mt('black'),1.4,.04,.02,0,1.2,.71);C(g,mt('gold'),.1,.55,0,1.8,0);C(g,mt('glow'),.32,.55,0,2.35,0,.42)}},
 ward:{n:'Wardrobe',c:0xd8ccb8,make(g,o){const w=o.w||6;B(g,std({color:o.c,roughness:.45}),w,8.8,2,0,0,0);const n=Math.max(2,Math.round(w/1.8));for(let i=1;i<n;i++)B(g,mt('black'),.03,8.6,.03,-w/2+w*i/n,.1,1.0);B(g,mt('black'),w,.03,.03,0,7.2,1.0);for(let i=0;i<n;i++)B(g,mt('gold'),.05,1.6,.06,-w/2+w*(i+.5)/n+(i%2?-.3:.3)*w/n,3.1,1.04)}},
 tv:{n:'TV unit',c:0x3d3733,make(g,o){const w=o.w||6;B(g,std({map:tex('slat',2,MK.slat),roughness:.55}),w,8,.15,0,0,-.62);B(g,std({color:o.c,roughness:.5}),w*.9,1.2,1.3,0,.6,-.05);const tw=Math.min(w*.62,5);B(g,mt('screen'),tw,tw*.57,.1,0,3.1,-.5);B(g,mt('glow'),w*.9,.04,.04,0,.58,.55)}},
 sofa:{n:'Sofa',c:0x8f8a83,make(g,o){sofaInto(g,o.w||7,o.c)}},
 arm:{n:'Armchair',c:0xb5a48c,make(g,o){sofaInto(g,3,o.c)}},
 coffee:{n:'Coffee table',make(g){C(g,mt('marble'),1.6,.12,0,1.25,0);C(g,mt('black'),.55,1.25,0,0,0,.65)}},
 dine6:{n:'Dining table (6)',c:0x7d8a8c,make(g,o){B(g,mt('teak'),6.4,.15,3.2,0,2.4,0);B(g,mt('black'),.25,2.4,2.4,-2.6,0,0);B(g,mt('black'),.25,2.4,2.4,2.6,0,0);for(const x of[-2.1,0,2.1]){chair(g,o.c,x,-2.1,0);chair(g,o.c,x,2.1,Math.PI)}}},
 dine4:{n:'Dining table (4)',c:0xa49582,make(g,o){B(g,mt('oak'),4.4,.15,2.8,0,2.4,0);B(g,mt('black'),.2,2.4,2,-1.8,0,0);B(g,mt('black'),.2,2.4,2,1.8,0,0);for(const x of[-1.1,1.1]){chair(g,o.c,x,-1.9,0);chair(g,o.c,x,1.9,Math.PI)}}},
 kit:{n:'Kitchen counter',c:0xe6dfd3,make(g,o){const w=o.w||8,m=std({color:o.c,roughness:.35});B(g,mt('black'),w,.35,1.7,0,0,-.1);B(g,m,w,2.6,1.95,0,.35,0);B(g,mt('granite'),w+.05,.13,2.1,0,2.95,.05);{const tl=std({color:0xe9e6e0,roughness:.25}),run=(a,b,t)=>{if(b-a>.03&&t>3.12)B(g,tl,b-a,t-3.08,.05,(a+b)/2,3.08,-1.0)};let c=-w/2;for(const[a,b,s]of o.low||[]){run(c,a,4.83);run(Math.max(a,c),b,Math.min(4.83,s-.02));c=Math.max(c,b)}run(c,w/2,4.83)}const n=Math.round(w/2);for(let i=1;i<n;i++)B(g,mt('black'),.02,2.5,.02,-w/2+w*i/n,.4,.98);B(g,mt('steel'),w-.4,.05,.05,0,2.75,1.0);
  if(o.hob!=null){B(g,mt('screen'),2,.03,1.5,o.hob,3.08,.1);B(g,mt('black'),2.6,.6,1.7,o.hob,5.4,-.2);B(g,mt('black'),.9,3,.9,o.hob,6,-.55)}
  if(o.sink!=null){B(g,mt('steel'),2.2,.04,1.5,o.sink,3.06,.1);C(g,mt('chrome'),.05,1,o.sink,3.08,-.65)}
  if(o.up)B(g,m,w,2.4,1.2,0,5.2,-.45)}},
 fridge:{n:'Refrigerator',make(g){B(g,mt('steel'),2.7,6.2,2.3,0,0,0);B(g,mt('black'),2.7,.03,.02,0,3.9,1.16);B(g,mt('chrome'),.06,2.4,.1,.2,1.2,1.18);B(g,mt('chrome'),.06,1.5,.1,.2,4.3,1.18)}},
 tall:{n:'Tall storage',c:0xe6dfd3,make(g,o){const w=o.w||4,m=std({color:o.c,roughness:.35});B(g,m,w,8.4,1.8,0,0,0);const n=Math.round(w/1.6);for(let i=1;i<n;i++)B(g,mt('black'),.02,8.2,.02,-w/2+w*i/n,.1,.91)}},
 wc:{n:'WC (wall hung)',make(g){B(g,mt('ceramic'),1.2,.95,1.85,0,1.05,.15);B(g,mt('ceramic'),1.25,.07,1.9,0,2,.15);B(g,std({color:0xdcd8d0,roughness:.5}),1.8,3.6,.4,0,0,-.9);B(g,mt('chrome'),.7,.45,.04,0,3.1,-.69)}},
 vanity:{n:'Vanity & mirror',make(g,o){const w=o.w||2.8,d=o.d||1.6,R=Math.min(.6,d/2-.06,w/2-.08),n=w>4.2?2:1;B(g,mt('teak'),w-.08,1.4,d-.06,0,1.4,-.03);B(g,mt('granite'),w,.1,d,0,2.8,0);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w/2;C(g,mt('ceramic'),R,.4,x,2.9,d/2-R-.05,R*.83);C(g,mt('chrome'),.05,.8,x,2.9,-d/2+.12)}B(g,mt('mirror'),w-.2,3,.05,0,3.8,-d/2+.03);B(g,mt('glow'),w-.1,.05,.06,0,6.85,-d/2+.06)}},
 shower:{n:'Shower',make(g,o){const w=o.w||5,d=o.d||3.2,z=d/2-.05;B(g,mt('glass'),w,6.6,.05,0,.05,z);B(g,mt('black'),w,.08,.1,0,6.65,z);B(g,mt('black'),.08,6.7,.1,-w/2,0,z);C(g,mt('chrome'),.4,.04,0,7.4,-d/2+.9);C(g,mt('chrome'),.03,.8,0,7.4,-d/2+.4)}},
 sinkTop:{n:'Sink',make(g,o){B(g,mt('steel'),(o.w||2)-.2,.05,(o.d||1.7)-.3,0,3.06,0);C(g,mt('chrome'),.05,1,0,3.08,-(o.d||1.7)/2+.15)}},
 hobTop:{n:'Hob',make(g,o){B(g,mt('screen'),(o.w||2.4)-.3,.03,(o.d||1.6)-.2,0,3.08,0);B(g,mt('black'),(o.w||2.4)+.2,.6,1.7,0,5.4,-(o.d||1.6)/2+.6);B(g,mt('black'),.9,3,.9,0,6,-(o.d||1.6)/2+.45)}},
 bike:{n:'Two-wheeler',make(g,o){B(g,mt('black'),.6,1.6,(o.d||5)-1.4,0,.9,0);for(const z of[-(o.d||5)/2+.9,(o.d||5)/2-.9]){const t=C(g,mt('tyre'),.85,.3,0,.85,z);t.rotation.z=Math.PI/2}}},
 steps:{n:'Steps',make(g,o){const w=o.w||3,d=o.d||1.7,m=finishMat('kota');B(g,m,w,.5,d/2,0,0,-d/4);B(g,mt('steel'),w,.02,.05,0,.49,-.03)}},
 rack:{n:'Storage rack',make(g,o){const w=o.w||5,d=o.d||1.9,h=4;for(const y of[0,1.3,2.6,3.9])B(g,mt('teak'),w,.1,d,0,y,0);for(const x of[-w/2+.05,w/2-.05])B(g,mt('teak'),.1,h,d,x,0,0)}},
 cup:{n:'Under-stair cupboards',c:0xf0efeb,make(g,o){const w=o.w||6,d=o.d||2.5,hl=o.hl??o.h??4.6,hr=o.hr??hl,H=x=>hl+(hr-hl)*(x+w/2)/w,m=std({color:o.c,roughness:.4});
  const slab=(x0,x1,y0,z,dep,gap)=>{const s=new THREE.Shape([[x0,y0],[x1,y0],[x1,Math.max(y0+.02,H(x1)-gap)],[x0,Math.max(y0+.02,H(x0)-gap)]].map(p=>new THREE.Vector2(...p)));const e=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false}),dep>.5?mt('black'):m);e.position.z=z;e.castShadow=e.receiveShadow=true;g.add(e)};
  slab(-w/2+.02,w/2-.02,0,-d/2,d-.12,.06);B(g,m,w,.22,.1,0,0,d/2-.08);const n=Math.max(1,Math.round(w/1.7));
  for(let i=0;i<n;i++){const x0=-w/2+w*i/n+.015,x1=-w/2+w*(i+1)/n-.015;slab(x0,x1,.24,d/2-.1,.08,.02);const x=hr>hl?x0+.22:x1-.22,hh=H(x)-.9;if(hh>.7)B(g,mt('teak'),.09,Math.min(2.2,hh-.3),.09,x,.6,d/2+.03)}}},
 bench:{n:'Built-in bench',c:0xe6ddcc,make(g,o){const w=o.w||6,d=o.d||1.9;B(g,mt('teak'),w,1.4,d,0,0,0);B(g,fab(o.c),w-.2,.3,d-.2,0,1.4,0);B(g,fab(0x51627a),1.2,1.1,.4,-w/2+.9,1.7,-d/2+.3)}},
 tub:{n:'Bathtub',make(g){B(g,mt('ceramic'),5.5,1.8,2.6,0,0,0);B(g,std({color:0xcfe0e6,roughness:.05}),5,.04,2.1,0,1.72,0)}},
 washer:{n:'Washing machine',make(g){B(g,mt('ceramic'),2,2.8,2,0,0,0);const d=C(g,mt('screen'),.55,.06,0,1.3,1.0);d.rotation.x=Math.PI/2}},
 puja:{n:'Puja unit',make(g,o){const w=o.w||3.4;B(g,mt('teak'),w,2.4,1.2,0,.4,0);B(g,mt('teak'),w,.25,1.2,0,6.6,0);B(g,mt('teak'),.2,4.2,1.2,-w/2+.1,2.8,0);B(g,mt('teak'),.2,4.2,1.2,w/2-.1,2.8,0);B(g,mt('glow'),w-.4,4.2,.05,0,2.8,-.55);B(g,mt('gold'),.5,.25,.5,0,2.8,-.1)}},
 plant:{n:'Plant',make(g,o){const s=o.s||1.2;C(g,mt('pot'),.6*s,1.4*s,0,0,0,.42*s);C(g,mt('soil'),.55*s,.05,0,1.36*s,0);plantInto(g,s*1.4,1.3*s)}},
 plantS:{n:'Small plant',make(g){C(g,mt('potT'),.45,1,0,0,0,.32);plantInto(g,.9,.95,'leafBig',22)}},
 rug:{n:'Rug',c:0xc9bca6,make(g,o){const m=new THREE.Mesh(BOX,fab(o.c));m.scale.set(o.w||8,.04,o.d||6);m.position.y=.04;m.receiveShadow=true;g.add(m)}},
 lamp:{n:'Floor lamp',make(g){C(g,mt('black'),.45,.08,0,0,0);C(g,mt('black'),.04,5,0,0,0);C(g,mt('glow'),.55,.9,0,4.8,0,.7)}},
 chand:{n:'Chandelier',make(g,o){const y=(o.ch||10)-2.6;C(g,mt('gold'),.02,2.6,0,y,0);C(g,mt('gold'),1.4,.08,0,y,0);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const m=new THREE.Mesh(new THREE.SphereGeometry(.22,16,10),mt('glow'));m.position.set(Math.cos(a)*1.25,y-.3,Math.sin(a)*1.25);g.add(m)}}},
 shelf:{n:'Bookshelf',make(g,o){const w=o.w||6,h=8;B(g,mt('oak'),w,.12,1.2,0,0,0);B(g,mt('oak'),w,.12,1.2,0,h,0);B(g,mt('black'),w,h,.05,0,0,-.58);for(let i=0;i<=Math.round(w/2);i++)B(g,mt('oak'),.12,h,1.2,-w/2+w*i/Math.round(w/2),0,0);const bk=[],r=rng(3);for(let y=1.3;y<h;y+=1.4){B(g,mt('oak'),w,.08,1.15,0,y-.05,0);let x=-w/2+.15;while(x<w/2-.3){const bw=.1+r()*.12;if(r()>.85){x+=.5;continue}bk.push([x,y+.03-1.3,0,bw,.8+r()*.4,.8,r()]);x+=bw+.01}}bk.forEach(b=>b[1]+=1.3);g.add(booksMesh(bk))}},
 swing:{n:'Swing (jhula)',c:0xd9c7a8,make(g,o){const y=o.ch||9;B(g,mt('teak'),4.2,.25,1.8,0,1.5,0);B(g,fab(o.c),4,.35,1.6,0,1.75,0);B(g,mt('teak'),4.2,1.5,.15,0,1.75,-.85);for(const x of[-2,2])for(const z of[-.8,.8])B(g,mt('gold'),.04,y-1.5,.04,x,1.5,z)}},
 desk:{n:'Study desk',c:0x5d6b7a,make(g,o){B(g,mt('oak'),4.5,.12,2,0,2.45,0);B(g,mt('black'),.1,2.45,1.8,-2.1,0,0);B(g,mt('black'),.1,2.45,1.8,2.1,0,0);chair(g,o.c,0,1.4,Math.PI);C(g,mt('glow'),.25,.4,1.6,2.57,-.5,.35)}},
 dress:{n:'Dressing table',make(g){B(g,mt('teak'),3,2.5,1.4,0,0,0);B(g,mt('mirror'),2.6,3.4,.05,0,3,-.68)}},
 outdoor:{n:'Outdoor chairs',c:0xc8b089,make(g,o){C(g,mt('teak'),.9,.1,0,1.7,0);C(g,mt('black'),.15,1.7,0,0,0);for(const s of[-1,1]){const k=new THREE.Group();k.position.set(s*2.2,0,0);k.rotation.y=-s*Math.PI/2;sofaInto(k,2.6,o.c);k.scale.setScalar(.9);g.add(k)}}},
 slatwall:{n:'Slat partition (pseudo wall)',make(g,o){const w=o.w||4.6,h=o.ch||10;B(g,mt('teak'),w,1.7,1.6,0,0,0);for(let i=1;i<3;i++)B(g,mt('black'),.02,1.5,.02,-w/2+w*i/3,.1,.81);for(let x=-w/2+.1;x<=w/2;x+=.38)B(g,mt('teak'),.16,h-1.7,.28,x,1.7,0);B(g,mt('teak'),w,.15,.4,0,h-.15,0);C(g,mt('pot'),.35,1.2,-w/4,1.7,.3,.3);plantInto(g,.9,2.8,'leafBig',18)}},
 car:{n:'Car',c:0x2b4a6a,make(g,o){const p=paintM(o.c);B(g,p,6,1.9,14.2,0,.75,0);B(g,mt('screen'),5.5,1.5,7.4,0,2.6,-.6);B(g,p,5.6,.15,6.6,0,4.05,-.7);for(const x of[-2.75,2.75])for(const z of[-4.5,4.6]){const t=C(g,mt('tyre'),1.05,.75,x,1.05,z);t.rotation.z=Math.PI/2;t.position.y=1.05}B(g,mt('glow'),1.2,.35,.05,-2.1,2.05,7.1);B(g,mt('glow'),1.2,.35,.05,2.1,2.05,7.1)}},
};
const LIGHT_T=new Set(['pend','spots','wlamp','flamp']);
const RB=new Map();function rbox(w,h,d,r){r=Math.min(r,w/2.05,h/2.05,d/2.05);const k=[w,h,d,r].map(v=>v.toFixed(2)).join();if(!RB.has(k))RB.set(k,new RoundedBoxGeometry(w,h,d,3,r));return RB.get(k)}
function R(g,mat,w,h,d,x,y,z,r=.12,ry=0,rx=0,rz=0){const m=new THREE.Mesh(rbox(w,h,d,r),mat);m.position.set(x,y+h/2,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;g.add(m);return m}
function LT(g,mat,pts,x,y,z,seg=28){let v=0;for(let i=1;i<pts.length;i++)v+=(pts[i][0]+pts[i-1][0])**2*(pts[i][1]-pts[i-1][1]);if(v<0)pts=pts.slice().reverse();// always faces outward
 const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
function S3(g,mat,r,x,y,z,sy=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),mat);m.scale.y=sy;m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
Object.assign(MT,{
 loak:()=>std({map:tex('grain',2,MK.grain),color:0xc79f6e,roughness:.55}),
 loakD:()=>std({color:0x9b7446,roughness:.6}),
 walnut:()=>std({map:tex('grain',2,MK.grain),color:0x6b4a31,roughness:.5}),
 brass:()=>std({color:0xb98d45,roughness:.32,metalness:.95}),
 clay:()=>std({color:0xa9583a,roughness:.85}),
 stoneW:()=>std({color:0xe6ded0,roughness:.8}),
 char:()=>std({color:0x3c3835,roughness:.8}),
 lantern:()=>std({color:0xfff3df,emissive:0xffd6a0,emissiveIntensity:.8,roughness:.9,side:THREE.DoubleSide}),
 cane:()=>std({map:ownTx('cane'),roughness:.75,side:THREE.DoubleSide}),
 cream:()=>fab(0xe9dfcd),linen:()=>std({map:tex('fabric',2,MK.fabric),color:0xe8dfcf,roughness:.95,side:THREE.DoubleSide}),
 rug1:()=>std({map:ownTx('rug1'),roughness:1}),rug2:()=>std({map:ownTx('rug2'),roughness:1}),
 flower:()=>std({color:0xe08a2c,roughness:.9}),paper:()=>std({color:0xf1ebdf,roughness:.9}),
});
const OWN={};function ownTx(k){if(!OWN[k]){const t=new THREE.CanvasTexture(DRAW[k]());t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;OWN[k]=t}return OWN[k]}
const cv=(w,h,bg)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);return[c,x]};
const DRAW={
 cane(){const[c,x]=cv(256,256,'#cfae7c');x.strokeStyle='#8d6a3d';x.lineWidth=2;for(let i=-256;i<512;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+256,256);x.moveTo(i+256,0);x.lineTo(i,256);x.stroke()}x.strokeStyle='#e4cb9d';x.lineWidth=3;for(let i=8;i<256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.moveTo(0,i);x.lineTo(256,i);x.stroke()}return c},
 rug1(){const W=640,H=800,[c,x]=cv(W,H,'#a87a5c'),r=rng(4);const fr=(m,col)=>{x.fillStyle=col;x.fillRect(m,m,W-2*m,H-2*m)};fr(14,'#d8c8ac');fr(24,'#9a6248');fr(84,'#d8c8ac');fr(94,'#d3c0a0');
  const dm=(a,b,w,h,k)=>{x.fillStyle=k;x.beginPath();x.moveTo(a,b-h);x.lineTo(a+w,b);x.lineTo(a,b+h);x.lineTo(a-w,b);x.fill()};
  const mo=(a,b,s)=>{dm(a,b,s,s,'#d8c8ac');dm(a,b,s*.62,s*.62,'#7d7a58');dm(a,b,s*.26,s*.26,'#d8c8ac')};
  for(let i=0;i<11;i++){const t=54+i*(W-108)/10;mo(t,54,20);mo(t,H-54,20)}for(let i=1;i<13;i++){const t=54+i*(H-108)/13;mo(54,t,20);mo(W-54,t,20)}
  for(let j=0;j<13;j++)for(let i=0;i<9;i++){const a=130+i*47.5+(j%2?0:0),b=130+j*45;x.fillStyle=(i+j)%2?'#b98d6c':'#a39b78';x.fillRect(a-3,b-11,6,22);x.fillRect(a-11,b-3,22,6)}
  for(const[w,h,k]of[[176,250,'#9a6248'],[156,226,'#d8c8ac'],[140,204,'#b07a5a'],[96,144,'#d3c0a0'],[62,96,'#7d7a58'],[30,48,'#d8c8ac']])dm(W/2,H/2,w,h,k);
  for(let i=0;i<60000;i++){x.fillStyle=r()>.5?'rgba(255,240,215,.14)':'rgba(60,35,20,.10)';x.fillRect(r()*W,r()*H,4,1.5)}return c},
 rug2(){const[c,x]=cv(400,512,'#ddd2bd'),r=rng(8);x.strokeStyle='#b9a583';x.lineWidth=5;for(let j=0;j<9;j++)for(let i=0;i<7;i++){const a=i*66+2,b=j*64;x.beginPath();x.moveTo(a+33,b);x.lineTo(a+66,b+32);x.lineTo(a+33,b+64);x.lineTo(a,b+32);x.closePath();x.stroke()}x.strokeStyle='#8f6b4b';x.lineWidth=8;x.strokeRect(12,12,376,488);for(let i=0;i<14000;i++){x.fillStyle=r()>.5?'rgba(255,255,255,.12)':'rgba(60,40,20,.09)';x.fillRect(r()*400,r()*512,3,1.5)}return c},
 tree(){const W=640,H=800,[c,x]=cv(W,H,'#2b211b'),r=rng(12);x.strokeStyle='#c39a54';x.fillStyle='#c39a54';x.lineCap='round';x.lineWidth=5;x.strokeRect(26,26,W-52,H-52);x.lineWidth=2;x.strokeRect(38,38,W-76,H-76);const tips=[];
  const br=(a,b,ang,l,w,d)=>{const e=a+Math.cos(ang)*l,f=b+Math.sin(ang)*l;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(ang+.25)*l*.5,b+Math.sin(ang+.25)*l*.5,e,f);x.stroke();if(d===0||w<1.2){tips.push([e,f]);return}const n=d>3?3:2;for(let i=0;i<n;i++)br(e,f,ang+(i-(n-1)/2)*.62+(r()-.5)*.2,l*(.72+r()*.1),w*.66,d-1)};
  br(W/2,H-120,-Math.PI/2,150,24,6);for(const[a,b]of tips){x.save();x.translate(a,b);x.rotate(r()*6);x.beginPath();x.ellipse(0,0,9,4.5,0,0,7);x.fill();x.restore()}
  x.lineWidth=3;x.beginPath();x.moveTo(80,H-116);x.quadraticCurveTo(W/2,H-140,W-80,H-116);x.stroke();for(let i=0;i<13;i++){x.beginPath();x.arc(80+i*40,H-84,9,0,7);x.stroke()}return c},
 lotus(){const[c,x]=cv(480,600,'#efe5d2');x.strokeStyle='#8f4a33';x.lineWidth=6;x.beginPath();x.moveTo(60,560);x.lineTo(60,250);x.quadraticCurveTo(60,60,240,40);x.quadraticCurveTo(420,60,420,250);x.lineTo(420,560);x.closePath();x.stroke();const L=(X,Y,s)=>{for(let k=-3;k<=3;k++){x.save();x.translate(X,Y);x.rotate(k*.32);x.fillStyle=k%2?'#c9744f':'#dd9a78';x.beginPath();x.ellipse(0,-s*.55,s*.17,s*.55,0,0,7);x.fill();x.restore()}};x.strokeStyle='#6d7348';x.lineWidth=6;for(const[a,b,s]of[[240,230,110],[150,340,70],[330,350,70]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+(a-240)*.2,460,240,555);x.stroke()}x.fillStyle='#6d7348';for(const[a,b,w]of[[165,470,60],[320,480,66],[240,520,80]]){x.beginPath();x.ellipse(a,b,w,20,0,0,7);x.fill()}L(240,240,110);L(150,345,70);L(330,355,70);return c},
 hills(){const[c,x]=cv(480,600,'#f0e6d3');x.fillStyle='#c9744f';x.beginPath();x.arc(310,190,62,0,7);x.fill();[['#cdb893',300],['#a89a72',370],['#7d7f56',440],['#4d5540',510]].forEach(([k,y],i)=>{x.fillStyle=k;x.beginPath();x.moveTo(0,600);x.lineTo(0,y);x.bezierCurveTo(120,y-90+i*50,240,y+70-i*30,480,y-40+i*12);x.lineTo(480,600);x.fill()});return c},
 arch(){const[c,x]=cv(480,600,'#e9dcc4');[['#b5532f',190],['#d99a72',145],['#efe2ca',100],['#6d7348',58]].forEach(([k,r])=>{x.fillStyle=k;x.beginPath();x.arc(240,300,r,Math.PI,0);x.lineTo(240+r,560);x.lineTo(240-r,560);x.fill()});return c},
};
const ART=['tree','lotus','hills','arch'];
function artInto(g,k,w,h,x,y,z){B(g,mt(k==='dune'?'honeyD':'walnut'),w,h,.09,x,y,z);const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mm('art:'+k,()=>std({map:ownTx(k),roughness:.85})));m.scale.set(w-.16,h-.16,1);m.position.set(x,y+h/2,z+.05);g.add(m)}
const KN={
 vase:(g,x,y,z,s=1,m='stoneW')=>LT(g,mt(m),[[0,0],[.16,0],[.27,.18],[.29,.36],[.2,.58],[.1,.7],[.13,.8]].map(p=>[p[0]*s,p[1]*s]),x,y,z),
 jug:(g,x,y,z,s=1,m='clay')=>LT(g,mt(m),[[0,0],[.2,0],[.34,.2],[.3,.4],[.14,.5],[.17,.56]].map(p=>[p[0]*s,p[1]*s]),x,y,z),
 bowl:(g,x,y,z,s=1,m='brass')=>LT(g,mm(m+'2',()=>{const q=mt(m).clone();q.side=THREE.DoubleSide;return q}),[[0,0],[.14,0],[.3,.1],[.36,.22]].map(p=>[p[0]*s,p[1]*s]),x,y,z),
 books:(g,x,y,z,s=1)=>{B(g,std({color:0x747a55,roughness:.8}),.75*s,.11,.55*s,x,y,z,.1);B(g,mt('paper'),.68*s,.1,.5*s,x,y+.11,z,-.12);B(g,std({color:0xa9603f,roughness:.8}),.6*s,.09,.44*s,x,y+.21,z,.2)},
 upright:(g,x,y,z)=>{const c=[0xa9603f,0xe4d3b6,0x747a55,0x3f4b5d,0xc9a873,0x7a3b2a];let q=x;for(let i=0;i<6;i++){const w=.09+(i*37%5)*.012;B(g,mm('bk'+i,()=>std({color:c[i],roughness:.8})),w,.68+(i*53%7)*.035,.5,q,y,z);q+=w+.012}},
 frame:(g,x,y,z,k='hills')=>{const f=new THREE.Group();f.position.set(x,y,z);f.rotation.x=-.14;artInto(f,k,.62,.8,0,0,0);g.add(f)},
 bell:(g,x,y,z)=>{LT(g,mt('brass'),[[.2,0],[.18,.08],[.13,.2],[.1,.32],[.03,.38],[0,.38]],x,y,z);S3(g,mt('brass'),.05,x,y+.43,z)},
 diya:(g,x,y,z)=>{LT(g,mt('brass'),[[0,0],[.17,0],[.05,.07],[.04,.42],[.15,.5],[.17,.56]],x,y,z);S3(g,mt('glow'),.045,x,y+.62,z,1.6)},
 elephant:(g,x,y,z,s=1)=>{const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);const m=mt('brass');const b=S3(q,m,.25,0,.42,0,.86);b.scale.x=1.3;S3(q,m,.17,.36,.56,0);for(const[a,c]of[[-.18,-.12],[-.18,.12],[.18,-.12],[.18,.12]])C(q,m,.07,.3,a,0,c);const e1=S3(q,m,.13,.3,.58,.15,1.1);e1.scale.z=.3;const e2=S3(q,m,.13,.3,.58,-.15,1.1);e2.scale.z=.3;const tr=new THREE.Mesh(new THREE.TorusGeometry(.19,.045,10,16,2.2),m);tr.position.set(.66,.52,0);tr.rotation.z=2.7;q.add(tr);g.add(q)},
 pothos:(g,x,y,z,s=.6)=>{C(g,mt('stoneW'),.2*s*1.4,.42*s*1.3,x,y,z,.15*s*1.4);const k=new THREE.Group();k.position.set(x,0,z);plantInto(k,s*.6,y+.45*s,'leafBig',16);g.add(k)},
 urli:(g,x,y,z,s=1)=>{KN.bowl(g,x,y,z,1.5*s);const w=C(g,mm('water',()=>std({color:0x6f8a86,roughness:.05,metalness:.2})),.46*s,.02,x,y+.24*s,z);for(let i=0;i<9;i++){const a=i*2.4,r=.09*Math.sqrt(i)*s*1.35;S3(g,mm(i%3?'flower':'flw2',i%3?MT.flower:()=>std({color:0xf4e6c6,roughness:.9})),.075*s,x+Math.cos(a)*r,y+.27*s,z+Math.sin(a)*r,.6)}},
 dried:(g,x,y,z,s=1)=>{KN.vase(g,x,y,z,s,'char');const m=mm('dry',()=>std({color:0xcdb084,roughness:1}));for(let i=0;i<9;i++){const a=i*2.4,t=.12+.05*(i%3);const st=C(g,m,.012*s,1.05*s,x+Math.cos(a)*.08*s,y+.7*s,z+Math.sin(a)*.08*s);st.rotation.set(Math.sin(a)*t,0,-Math.cos(a)*t);const h=S3(g,m,.05*s,x+Math.cos(a)*(.08+t*1.1)*s,y+1.8*s,z+Math.sin(a)*(.08+t*1.1)*s,3.2)}},
};
function cushion(g,c,x,y,z,s=1.25,rx=-.22,ry=0){const m=new THREE.Mesh(rbox(s,s,.42,.2),mm('cu'+c,()=>fab(c)));m.position.set(x,y+s/2,z);m.rotation.set(rx,ry,0);m.castShadow=m.receiveShadow=true;g.add(m)}
function sofaNew(g,o,seats){const w=o.w||7,d=Math.max(2.4,o.d||3),f=fab(o.c),b=-d/2,arm=.45,iw=w-2*arm,n=seats||Math.max(1,Math.round(iw/2.6)),cw=iw/n;
 for(const x of[-w/2+.3,w/2-.3])for(const z of[b+.25,d/2-.25])B(g,mt('walnut'),.16,.4,.16,x,0,z);
 R(g,f,w,.62,d,0,.38,0,.12);R(g,f,w,1.75,.55,0,.8,b+.28,.2);for(const s of[-1,1])R(g,f,arm,1.35,d,s*(w/2-arm/2),.6,0,.18);
 for(let i=0;i<n;i++){const x=-iw/2+cw*(i+.5);R(g,f,cw-.03,.55,d-.62,x,.98,.28,.17);R(g,f,cw-.05,1.25,.55,x,1.42,b+.72,.2,0,-.12)}
 if(w>4.5){const y=1.52,z=b+1.18;cushion(g,0xa9603f,-iw/2+.75,y,z,1.3,-.25,.18);cushion(g,0xefe3cd,-iw/2+1.75,y,z+.1,1.1,-.25,-.1);cushion(g,0x747a55,iw/2-.75,y,z,1.3,-.25,-.18);
  if(w>9){cushion(g,0xc79a62,iw/2-1.8,y,z+.1,1.1,-.25,.12)}}}
function chandFan(g,o){const ch=o.ch||10,y=Math.min(ch-1,o.h||8.6),r=(o.w||4.33)/2,br=mt('brass');
 LT(g,br,[[0,0],[.1,.02],[.24,.16],[.26,.3],[0,.3]],0,ch-.3,0);C(g,br,.045,ch-y-.4,0,y+.25,0);
 LT(g,br,[[0,-.12],[.3,-.1],[.4,0],[.42,.14],[.3,.26],[.1,.32],[0,.32]],0,y,0);LT(g,br,[[0,-.62],[.05,-.6],[.09,-.5],[.2,-.42],[.22,-.3],[.1,-.2],[.12,-.1]],0,y,0);
 for(let i=0;i<5;i++){const k=new THREE.Group();k.rotation.y=i*Math.PI*2/5+.3;const a=B(k,br,.34,.035,.12,.52,y,0);a.rotation.x=.18;const bl=R(k,mt('walnut'),r-.62,.045,.46,.62+(r-.62)/2,y+.02,0,.02);bl.rotation.x=.18;g.add(k)}
 for(let i=0;i<4;i++){const k=new THREE.Group();k.rotation.y=i*Math.PI/2+.5;const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.12,-.36],[.3,-.28],[.46,-.36],[.5,-.48]].map(p=>new THREE.Vector3(p[0],y+p[1],0))),16,.022,8),br);k.add(t);
  const s=new THREE.Group();s.position.set(.5,y-.46,0);s.rotation.z=.42;LT(s,br,[[0,.04],[.08,.03],[.09,-.05]],0,0,0);LT(s,mt('lantern'),[[.08,-.04],[.15,-.12],[.17,-.24],[.2,-.36],[.25,-.42]],0,0,0);S3(s,mt('glow'),.075,0,-.24,0);k.add(s);g.add(k)}}
const isLight=o=>LIGHT_T.has(o.t)||(o.t==='fan'&&o.v==='chand');
Object.assign(DRAW,{
 hwood(){const[c,x]=cv(512,512,'#ece3d6'),r=rng(21);for(let i=0;i<420;i++){const y=r()*512,a=.05+r()*.12;x.strokeStyle=r()>.45?`rgba(130,98,62,${a})`:`rgba(255,250,238,${a})`;x.lineWidth=.6+r()*2.4;const b=r()*9,p=r()*6;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+b,340,y-b,512,y+Math.sin(p)*2);x.stroke()}return c},
 boucle(){const[c,x]=cv(512,512,'#efece5'),r=rng(31);for(let i=0;i<9000;i++){const a=r()*512,b=r()*512,s=2.5+r()*4;x.fillStyle='rgba(120,112,98,.20)';x.beginPath();x.arc(a+1.2,b+1.6,s,0,7);x.fill();x.fillStyle='rgba(255,254,250,.55)';x.beginPath();x.arc(a,b,s*.8,0,7);x.fill()}return c},
 wool(){const N=1024,[c,x]=cv(N,N,'#d9c9ab'),r=rng(41);for(let j=0;j<N;j+=8){const t=.5+.5*Math.sin(j*.02)+r()*.5;x.fillStyle=`rgba(150,122,82,${.05+.07*t})`;x.fillRect(0,j,N,8);for(let i=(j/8%2)*7;i<N;i+=14){const q=r();x.fillStyle=q>.5?'rgba(255,248,230,.42)':'rgba(246,232,204,.28)';x.beginPath();x.ellipse(i,j+4,6,3,0,0,7);x.fill()}}return c},
 flat(){const W=900,H=1040,[c,x]=cv(W,H,'#b9a98d'),r=rng(43);for(let j=0;j<H;j+=5)for(let i=(j/5%2)*4;i<W;i+=8){const q=r();x.fillStyle=q>.62?'rgba(236,224,200,.55)':q>.25?'rgba(214,198,168,.45)':'rgba(120,100,74,.30)';x.beginPath();x.ellipse(i,j+2,3.6,1.9,0,0,7);x.fill()}x.fillStyle='#d6c7a8';for(const q of[[0,0,W,34],[0,H-34,W,34],[0,0,34,H],[W-34,0,34,H]])x.fillRect(...q);x.strokeStyle='rgba(120,98,66,.35)';x.lineWidth=1.5;for(let i=0;i<W;i+=7){x.beginPath();x.moveTo(i,0);x.lineTo(i+4,34);x.moveTo(i,H-34);x.lineTo(i+4,H);x.stroke()}for(let j=0;j<H;j+=7){x.beginPath();x.moveTo(0,j);x.lineTo(34,j+4);x.moveTo(W-34,j);x.lineTo(W,j+4);x.stroke()}return c},
 stoneP(){const N=1024,[c,x]=cv(N,N,'#cfc1ab'),r=rng(71);x.filter='blur(18px)';for(let i=0;i<260;i++){x.fillStyle=r()>.5?'rgba(234,224,206,.13)':'rgba(164,146,122,.09)';x.beginPath();x.ellipse(r()*N,r()*N,30+r()*120,24+r()*90,r()*3,0,7);x.fill()}x.filter='none';for(let i=0;i<16000;i++){x.fillStyle=r()>.6?'rgba(245,238,224,.20)':'rgba(110,94,74,.14)';x.fillRect(r()*N,r()*N,1+r()*2.5,1+r()*2)}return c},
 dune(){const[c,x]=cv(640,800,'#efe5d3'),r=rng(51);x.fillStyle='#c58a62';x.beginPath();x.arc(400,250,86,0,7);x.fill();[['#e2d2b6',430],['#cfb792',520],['#b08e66',620],['#8a6b4a',710]].forEach(([k,y],i)=>{x.fillStyle=k;x.beginPath();x.moveTo(0,800);x.lineTo(0,y+(i%2?30:-20));x.bezierCurveTo(200,y-90+i*34,420,y+84-i*30,640,y-36+i*10);x.lineTo(640,800);x.fill()});for(let i=0;i<26000;i++){x.fillStyle=r()>.5?'rgba(255,255,255,.10)':'rgba(70,45,20,.07)';x.fillRect(r()*640,r()*800,3,1.5)}return c},
 basket(){const[c,x]=cv(256,256,'#b8945f');for(let j=0;j<16;j++)for(let i=0;i<16;i++){const u=(i+j)%2;x.fillStyle=u?'#d2b07a':'#a27d4b';x.beginPath();x.ellipse(i*16+8,j*16+8,u?9:7,u?5:7,0,0,7);x.fill()}return c},
 pot(){const[c,x]=cv(256,256,'#b9ab95'),r=rng(61);for(let i=0;i<9000;i++){x.fillStyle=r()>.5?'rgba(240,230,212,.25)':'rgba(70,58,44,.2)';x.fillRect(r()*256,r()*256,1+r()*4,1+r()*2)}return c},
});
const repTx=(k,n)=>{const t=new THREE.CanvasTexture(DRAW[k]());t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(n,n);t.anisotropy=ANISO;return t};
Object.assign(MT,{
 honey:()=>std({map:repTx('hwood',1),color:0xc9a072,roughness:.5}),honeyD:()=>std({map:repTx('hwood',1),color:0xa97a4c,roughness:.5}),
 boucle:()=>{const t=repTx('boucle',2);return std({map:t,bumpMap:t,bumpScale:1.6,color:0xfbeed8,roughness:1})},
 weave:()=>std({map:tex('fabric',2,MK.fabric),color:0xffefd0,roughness:.95}),basket:()=>{const t=repTx('basket',1);return std({map:t,bumpMap:t,bumpScale:2,roughness:.95})},walD:()=>std({map:repTx('hwood',1),color:0x7a5638,roughness:.45}),slatC:()=>std({color:0xa67c50,roughness:.6}),
 wool:()=>{const t=repTx('wool',1);return std({map:t,bumpMap:t,bumpScale:1,color:0xffffff,roughness:1})},
 flat:()=>{const t=ownTx('flat');return std({map:t,bumpMap:t,bumpScale:1.5,roughness:1})},
 stoneP:()=>std({map:repTx('stoneP',1),roughness:.8}),
 potR:()=>std({map:repTx('pot',1),roughness:.95}),bark:()=>std({color:0x8d7860,roughness:1}),
 mleaf:()=>std({color:0x2f5a34,roughness:.42,side:THREE.DoubleSide}),mstem:()=>std({color:0x55793f,roughness:.7}),
 snake:()=>std({color:0x55714a,roughness:.55,side:THREE.DoubleSide}),oleaf:()=>std({color:0xffffff,roughness:.7,side:THREE.DoubleSide}),bleaf:()=>std({color:0x557a3c,roughness:.6,side:THREE.DoubleSide}),
});
const tube=(g,m,pts,r,seg=20)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,8),m);t.castShadow=true;g.add(t);return t};
function sofaBlock(g,o){const w=o.w||7,d=o.d||3,b=-d/2,m=mt('weave'),na=o.v==='blockA'?-1:o.v==='blockB'?1:0,arm=.75,xl=-w/2+(na<0?0:arm),xr=w/2-(na>0?0:arm),iw=xr-xl,n=Math.max(1,Math.round(iw/2.8)),cw=iw/n;
 B(g,mt('honey'),w-.02,.2,d-.02,0,.16,0);B(g,mt('black'),w-.6,.16,d-.6,0,0,0);R(g,m,w,.56,d,0,.36,0,.1);R(g,m,w,1.9,.6,0,.5,b+.3,.16);
 for(const s of[-1,1])if(s!==na)R(g,m,arm,1.62,d,s*(w/2-arm/2),.36,0,.16);
 for(let i=0;i<n;i++){const x=xl+cw*(i+.5);R(g,m,cw-.02,.62,d-.55,x,.82,.27,.14);R(g,m,cw-.04,1.2,.6,x,1.4,b+.82,.2,0,-.1)}
 const z=b+1.32,y=1.44;cushion(g,0xeadfca,xl+.7,y,z,1.3,-.28,.16);cushion(g,0x4b4a48,xl+1.55,y,z+.14,1.05,-.28,-.1);if(iw>5)cushion(g,0xd3c2a4,xr-.75,y,z,1.25,-.28,-.16)}
function olive(g,o){LT(g,mt('potR'),[[0,0],[.5,0],[.66,.35],[.7,.8],[.6,1.25],[.52,1.3]],0,0,0);C(g,mt('soil'),.54,.04,0,1.2,0);const br=mt('bark');
 tube(g,br,[[0,1.1,0],[.1,2.1,.06],[-.05,3.1,.16],[.1,4.1,.3]],.075);const im=[],q=new THREE.Matrix4(),e=new THREE.Euler();
 for(let i=0;i<17;i++){const a=i*2.4,l=1+R0()*.9,y0=3+R0()*1.1,dx=Math.cos(a)*l*.95,dz=Math.max(-.75,Math.sin(a)*l*.95+.3),up=.7+R0()*1.6,p=[[.03,y0,.2],[dx*.5,y0+up*.55,.2+(dz-.2)*.5],[dx,y0+up,dz]];tube(g,br,p,.022,10);
  const c=new THREE.CatmullRomCurve3(p.map(v=>new THREE.Vector3(...v)));for(let k=0;k<46;k++){const t=.22+.78*k/45,P=c.getPoint(t);im.push([P,a+k*2.4,.5+R0()*.8])}}
 const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(.5,.45,0,1);s.quadraticCurveTo(-.5,.45,0,0);const M=new THREE.InstancedMesh(new THREE.ShapeGeometry(s,5),mt('oleaf'),im.length),v1=new THREE.Vector3(),Q=new THREE.Quaternion();
 im.forEach(([P,a,t],i)=>{e.set(t,a,0,'YXZ');Q.setFromEuler(e);if(P.z<-.6)P.z=-.6;q.compose(P,Q,v1.set(.2,.4+R0()*.16,1));M.setMatrixAt(i,q);M.setColorAt(i,new THREE.Color().setHSL(.24+R0()*.05,.24+R0()*.14,.2+R0()*.16))});M.castShadow=M.receiveShadow=true;g.add(M)}
let MLEAF;function monLeaf(){if(MLEAF)return MLEAF;const N=90,s=new THREE.Shape();const R1=t=>{const a=Math.abs(t);let r=.62+.42*Math.cos(a*.5)-(a>2.6?(a-2.6)*.75:0);const c=Math.cos(a*7.2);if(a>.45&&a<2.5&&c>.72)r*=.52;return r};for(let i=0;i<=N;i++){const t=-Math.PI+2*Math.PI*i/N,r=R1(t),x=Math.sin(t)*r*.6,y=.42+Math.cos(t)*r*.62;i?s.lineTo(x,y):s.moveTo(x,y)}const G=new THREE.ShapeGeometry(s),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.22*p.getX(i)**2-.12*p.getY(i)**2+.03);G.computeVertexNormals();return MLEAF=G}
function monstera(g,o){const k=(o.w||1.8)/1.8;LT(g,mt('potR'),[[0,0],[.42,0],[.58,.3],[.6,.75],[.52,1.05],[.46,1.08]],0,0,0);C(g,mt('soil'),.48,.04,0,.98,0);const L=[[0,.95,2.5,1.15],[.9,.8,2.05,1.05],[-.9,.85,2.2,1.1],[1.9,.7,1.6,.9],[-1.8,.7,1.75,.95],[.35,.45,3.05,1],[-.45,.5,3.3,1.05],[2.7,.3,2.5,.85],[-1.2,1.05,1.35,.8],[1.3,1.05,1.3,.8]];
 for(const[a,r,h,s]of L){const X=Math.sin(a)*r*k,Z=Math.max(-.35,Math.cos(a)*r*k),Y=1+h*.72;tube(g,mt('mstem'),[[X*.12,1,Z*.12],[X*.45,1+h*.5,Z*.45],[X,Y,Z]],.028,12);const m=new THREE.Mesh(monLeaf(),mt('mleaf'));m.position.set(X,Y,Z);m.scale.setScalar(s*1.15*k);m.rotation.order='YXZ';m.rotation.set(1.95+(a*7%3)*.12,a,0);m.castShadow=m.receiveShadow=true;g.add(m)}}
function snakePlant(g,o){const k=(o.w||1.1)/1.1;LT(g,mt('stoneW'),[[0,0],[.36,0],[.42,.5],[.42,.95],[.37,1]],0,0,0);C(g,mt('soil'),.38,.04,0,.92,0);const s=new THREE.Shape();s.moveTo(-.09,0);s.quadraticCurveTo(-.16,.55,0,1);s.quadraticCurveTo(.16,.55,.09,0);const G=new THREE.ShapeGeometry(s,8),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,1.6*p.getX(i)**2);G.computeVertexNormals();
 for(let i=0;i<13;i++){const a=i*2.4,r=.06*Math.sqrt(i),m=new THREE.Mesh(G,mt('snake'));m.position.set(Math.cos(a)*r,.94,Math.sin(a)*r);m.scale.set(1.15,(1.5+(i*37%10)*.12)*k,1);m.rotation.set(.05+r*.7,Math.PI/2-a,0,'YXZ');m.castShadow=true;g.add(m)}}
function coffeeOval(g,o){const w=o.w||2.6,d=o.d||4.2,m=mt('honeyD'),k=w<d;const s=new THREE.Shape(),a=Math.max(w,d)/2,b=Math.min(w,d)/2,N=72,sg=v=>Math.sign(v)*Math.abs(v)**.8;for(let i=0;i<=N;i++){const t=i/N*Math.PI*2,x=a*sg(Math.cos(t)),y=b*sg(Math.sin(t));i?s.lineTo(x,y):s.moveTo(x,y)}
 const G=new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:4}),u=G.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.25,u.getY(i)*.25);const T=new THREE.Mesh(G,m);T.rotation.x=-Math.PI/2;if(k)T.rotation.z=Math.PI/2;T.position.y=1.02;T.castShadow=T.receiveShadow=true;g.add(T);
 const at=(p,q)=>k?[q,p]:[p,q];for(const q of[-1,1]){const[x,z]=at(q*a*.48,0);C(g,m,.52,.98,x,0,z,.52)}
 let[x,z]=at(-a*.45,.1);KN.books(g,x,1.21,z,1);[x,z]=at(-a*.45,.1);KN.bowl(g,x,1.52,z,.55,'stoneW');[x,z]=at(a*.42,-.15);KN.sprig(g,x,1.21,z,.95);[x,z]=at(a*.12,.4);KN.bowl(g,x,1.21,z,.8,'clay')}
function coffeeFrame(g,o){const w=o.w||2.6,d=o.d||4.4,k=mt('black'),t=.07;R(g,mt('honey'),w,.13,d,0,1.12,0,.02);for(const x of[-1,1]){for(const z of[-1,1])B(g,k,t,1.12,t,x*(w/2-.08),0,z*(d/2-.08));B(g,k,t,t,d-.16,x*(w/2-.08),1.05,0);B(g,k,t,t,d-.16,x*(w/2-.08),.22,0)}for(const z of[-1,1]){B(g,k,w-.16,t,t,0,1.05,z*(d/2-.08));B(g,k,w-.16,t,t,0,.22,z*(d/2-.08))}B(g,mt('walD'),w-.2,.06,d-.2,0,.28,0);
 KN.books(g,-.2,.34,d*.2,1.15);const p=-d*.16;C(g,mt('stoneW'),.62,.05,0,1.25,p,.5);const M=[];for(let i=0;i<70;i++){const a=i*2.4,q=.06*Math.sqrt(i);M.push([Math.cos(a)*q,1.3,p+Math.sin(a)*q,a,.5+R0()*.8,.1,.26+R0()*.1])}leafSet(g,M);KN.bowl(g,.25,1.25,d*.24,.75,'stoneW')}
function leafSet(g,A,mat='bleaf'){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.6,.5,0,1);sh.quadraticCurveTo(-.6,.5,0,0);const M=new THREE.InstancedMesh(new THREE.ShapeGeometry(sh,4),mt(mat),A.length),c=new THREE.Color();A.forEach((p,i)=>{dummy.rotation.order='YXZ';dummy.position.set(p[0],p[1],p[2]);dummy.rotation.set(p[4],p[3],0);dummy.scale.set(p[5],p[6],1);dummy.updateMatrix();M.setMatrixAt(i,dummy.matrix);const v=.75+R0()*.5;M.setColorAt(i,c.setRGB(v,v,v*.95))});dummy.rotation.order='XYZ';M.castShadow=M.receiveShadow=true;g.add(M)}
function ficus(g,o){const k=new THREE.Group();if(+o.n===2)k.scale.x=-1;g.add(k);LT(k,mt('basket'),[[0,0],[.42,0],[.55,.3],[.56,.75],[.48,1.1],[.5,1.14]],0,0,0);C(k,mt('soil'),.46,.04,0,1,0);const br=mt('bark'),A=[],r=rng(9);
 for(let t=0;t<4;t++){const a=t*1.6;tube(k,br,[[Math.cos(a)*.1,1,Math.sin(a)*.08],[Math.cos(a+1)*.16,2.4,.04],[Math.cos(a)*.3,3.6,.1+Math.sin(a)*.12]],.035,14)}
 for(let i=0;i<26;i++){const a=i*2.4,y=3+3.7*(i/26),R=(.95-.55*Math.abs(i/26-.4))*(.6+.5*r()),X=Math.cos(a)*R,Z=Math.max(-.35,Math.sin(a)*R*.8+.12);tube(k,br,[[X*.2,y-.7,Z*.2],[X*.6,y-.2,Z*.6],[X,y,Z]],.014,8);for(let j=0;j<30;j++){const q=j*2.4,e=.36*Math.sqrt(j/30);A.push([X+Math.cos(q)*e,y-.12+(r()-.4)*.5,Math.max(-.42,Z+Math.sin(q)*e),q,1.1+r()*1.1,.17,.3+r()*.12])}}leafSet(k,A)}
KN.fern=(g,x,y,z,s=1)=>{const k=new THREE.Group();k.position.set(x,y,z);k.scale.setScalar(s);KN.globe(k,0,0,0,.75,'stoneW');const A=[];for(let i=0;i<26;i++){const a=i*2.4,l=.45+.35*R0(),up=.35+.5*R0();for(let j=0;j<10;j++){const t=(j+1)/10;A.push([Math.cos(a)*l*t,.55+up*Math.sin(t*2.1),Math.sin(a)*l*t*.8,a+(j%2?1.2:-1.2),1.2,.07,.17*(1.2-t*.6)])}}leafSet(k,A);g.add(k)};
KN.sprig=(g,x,y,z,s=1)=>{const k=new THREE.Group();k.position.set(x,y,z);k.scale.setScalar(s);KN.vase(k,0,0,0,.85,'stoneW');for(let i=0;i<5;i++){const a=i*1.3;tube(k,mt('bark'),[[0,.55,0],[Math.cos(a)*.15,1,Math.sin(a)*.15],[Math.cos(a)*.42,1.45+.1*(i%3),Math.sin(a)*.42]],.012,8);for(let j=0;j<7;j++){const t=.35+j*.1,m=S3(k,mt('mstem'),.05,Math.cos(a)*.42*t+(j%2?.05:-.05),.62+.85*t,Math.sin(a)*.42*t+(j%2?-.04:.04),1.9);m.rotation.z=(j%2?1:-1)*.8}}g.add(k)};
const TVW={
 stone(g,W0,H,b){const sw=1.25,w=W0-2*sw,n=2,pw=w/n;for(const s of[-1,1]){B(g,mt('char'),sw,H,.05,s*(W0/2-sw/2),0,b+.025);const k=8;for(let i=0;i<k;i++)B(g,mt('slatC'),sw/k*.62,H,.13,s*(W0/2-sw/2)-sw/2+(i+.5)*sw/k,0,b+.09)}B(g,mt('char'),w,H,.05,0,0,b+.025);for(let i=0;i<n;i++)for(const[y,h]of[[0,H*.62],[H*.62,H*.38]]){const m=B(g,mt('stoneP'),pw-.025,h-.025,.07,-w/2+pw*(i+.5),y+.012,b+.07);m.geometry=BOX.clone();const u=m.geometry.attributes.uv=m.geometry.attributes.uv.clone();for(let q=0;q<u.count;q++)u.setXY(q,u.getX(q)*pw/7+i*.29,u.getY(q)*h/7+i*.17+y*.1)}},
 wave(g,w,H,b){const G=new THREE.PlaneGeometry(w,H,340,380),p=G.attributes.position,col=new Float32Array(p.count*3),P=[[-w*.25,H*.23,1.15]];
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);let ph=y*1.0+.35*Math.sin(x*.62+.5)+.16*Math.sin(x*1.5+y*.35);for(const[a,c,R]of P){const d=Math.hypot(x-a,y-c),k=1/(1+Math.exp((d-R*1.25)*5));ph=ph*(1-k)+d*k}
   const q=.5+.5*Math.cos(ph*Math.PI*2/.27),h=Math.pow(q,.8);p.setZ(i,h*.09);const v=.66+.36*h+.03*Math.sin(x*91+y*57);col.set([v,v*.99,v*.975],i*3)}
  G.setAttribute('color',new THREE.BufferAttribute(col,3));G.computeVertexNormals();const m=new THREE.Mesh(G,mm('raked',()=>std({color:0xe3d0b0,vertexColors:true,roughness:.95})));m.position.set(0,H/2,b+.03);m.receiveShadow=true;g.add(m)},
 rock(g,w,H,b){const r=rng(77),T=[];for(let y=0;y<H-.05;){const h=Math.min(H-y,.16+r()*.22);for(let x=-w/2;x<w/2-.02;){let l=Math.min(w/2-x,.5+r()*1.5);if(w/2-x-l<.3)l=w/2-x;T.push([x+l/2,y,l-.015,h-.015,.08+r()*.17,r()]);x+=l}y+=h}
  B(g,mt('char'),w,H,.04,0,0,b+.02);const M=new THREE.InstancedMesh(BOX,mm('rockM',()=>std({map:repTx('stoneP',.6),roughness:.95})),T.length),c=new THREE.Color(),C5=[0xf2e6d2,0xe3d3ba,0xeadcc6,0xd2bfa4,0xfaf1e2];T.forEach(([x,y,l,h,d,q],i)=>{dummy.position.set(x,y+h/2,b+d/2);dummy.rotation.set((q-.5)*.05,(q*7%1-.5)*.04,0);dummy.scale.set(l,h,d);dummy.updateMatrix();M.setMatrixAt(i,dummy.matrix);M.setColorAt(i,c.setHex(C5[Math.floor(q*50)%5]))});M.userData.part='Split-face sandstone wall';M.castShadow=M.receiveShadow=true;g.add(M)},
 flute(g,w,H,b){const k=Math.round(w/.2),G=new THREE.CylinderGeometry(.5,.5,1,14,1,false,-Math.PI/2,Math.PI);B(g,mt('honeyD'),w,H,.05,0,0,b+.025);const M=new THREE.InstancedMesh(G,mm('reed',()=>std({color:0xc7a173,roughness:.55})),k),c=new THREE.Color(),r=rng(5);for(let i=0;i<k;i++){dummy.position.set(-w/2+(i+.5)*w/k,H/2,b+.05);dummy.rotation.set(0,0,0);dummy.scale.set(w/k-.02,H,.17);dummy.updateMatrix();M.setMatrixAt(i,dummy.matrix);const v=.9+r()*.16;M.setColorAt(i,c.setRGB(v,v*.99,v*.97))}M.receiveShadow=true;g.add(M)},
};
function tvStone(g,o){const w=o.w||8,d=Math.max(1.35,o.d||1.35),b=-(o.d||1)/2,inch=o.inch||55,tw=inch*.8716/12,th=inch*.4903/12,H=Math.min(o.ch||10,10)-.27,ctr=o.eye||3.75,n=Math.max(2,Math.round(w/2.2)),pw=w/n,W=mt('honey'),D=mt('honeyD');
 (TVW[o.v]||TVW.stone)(g,w,H,b,n,pw);
 
 const uw=Math.min(w,o.v2||w-2.1),y0=.2,uh=1.1,z=b+.12+d/2,F=z+d/2,T=y0+uh;B(g,mt('black'),uw-.5,y0,d-.35,0,0,z-.05);B(g,D,uw-.04,uh-.1,d-.06,0,y0,z-.03);R(g,mt('walD'),uw,.1,d,0,T-.1,z,.015);for(const q of[-1,1])B(g,mt('walD'),.08,uh-.1,d,q*(uw/2-.04),y0,z);const k=3,dw=(uw-.2)/k;for(let i=0;i<k;i++)R(g,W,dw-.035,uh-.17,.05,-uw/2+.1+dw*(i+.5),y0+.035,F-.02,.01);
 R(g,mt('black'),tw+.05,th+.05,.12,0,ctr-th/2,b+.28,.03);B(g,mt('screen'),tw,th,.02,0,ctr-th/2+.025,b+.35);
 KN.fern(g,uw/2-.75,T,z,1);C(g,mt('glow'),.05,.3,uw/2-.3,T,z-.4);const f=new THREE.Group();f.position.set(uw/2-1.55,T,z+.1);f.rotation.x=-.12;B(f,mt('black'),.42,.5,.06,0,0,0);B(f,mt('paper'),.34,.42,.02,0,.04,.035);g.add(f);KN.fern(g,-uw/2+.7,T,z,.62);KN.bowl(g,-uw/2+1.45,T,z+.1,.5,'char')}
KN.tall=(g,x,y,z,s=1,kind='dry')=>{const k=new THREE.Group();k.position.set(x,y,z);k.scale.setScalar(s);LT(k,mt('char'),[[0,0],[.17,0],[.2,.06],[.2,.72],[.15,.88],[.1,.95],[.12,1]],0,0,0);
 if(kind==='dry'){const m=mm('dry',()=>std({color:0xcdb084,roughness:1}));for(let i=0;i<7;i++){const a=i*2.4,q=.14+.09*(i%3),h=1.1+.28*(i%4),X=Math.cos(a)*q,Zz=Math.abs(Math.sin(a))*q*.8;tube(k,m,[[0,.9,0],[X*.5,.9+h*.5,Zz*.5],[X*1.5,.95+h,Zz*1.4]],.01,8);for(let j=0;j<9;j++){const t=.45+j*.065;S3(k,m,.035,X*1.5*t+(j%2?.03:-.03),.93+h*t,Zz*1.4*t,1.7)}}}
 else{const P=[],br=mt('bark');for(const[dx,h,dz]of[[-.75,3.3,.25],[.25,3.9,.3],[-.25,2.4,.45]]){const c=[[0,.8,0],[dx*.25,.9+h*.35,dz*.5],[dx*.8,.9+h*.75,dz],[dx*1.25,.9+h,dz]];tube(k,br,c,.018,14);const v=new THREE.CatmullRomCurve3(c.map(q=>new THREE.Vector3(...q)));for(let j=0;j<9;j++){const p=v.getPoint(.35+j*.075),e=(j%2?1:-1)*(.3+.25*R0()),q=[p.x+e,p.y+.18+.2*R0(),p.z+(R0()-.3)*.25];tube(k,br,[[p.x,p.y,p.z],[p.x+e*.5,p.y+.14,p.z],q],.009,6);for(let i=0;i<9;i++){const t=.2+i*.1;P.push([p.x+(q[0]-p.x)*t,p.y+(q[1]-p.y)*t,p.z+(q[2]-p.z)*t])}}}
  const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.55,.5,0,1);sh.quadraticCurveTo(-.55,.5,0,0);const M=new THREE.InstancedMesh(new THREE.ShapeGeometry(sh,4),mt('bleaf'),P.length);P.forEach((p,i)=>{dummy.position.set(...p);dummy.rotation.set((R0()-.3)*1.2,R0()*2-1,i*2.4);dummy.scale.set(.13,.19,1);dummy.updateMatrix();M.setMatrixAt(i,dummy.matrix)});M.castShadow=true;k.add(M)}
 g.add(k)};
KN.globe=(g,x,y,z,s=1,m='clay')=>LT(g,mt(m),[[0,0],[.16,0],[.36,.16],[.43,.38],[.36,.6],[.17,.74],[.15,.8],[.19,.82]].map(p=>[p[0]*s,p[1]*s]),x,y,z);
Object.assign(FURN,{
 sofa:{n:'Sofa',c:0xe4d9c6,make(g,o){/^block/.test(o.v||'')?sofaBlock(g,o):sofaNew(g,o)}},
 pouf:{n:'Ottoman bench',c:0xb98a5e,make(g,o){const w=o.w||4.5,d=o.d||1.8;if(o.v==='block'){B(g,mt('black'),w-.6,.16,d-.6,0,0,0);B(g,mt('honey'),w-.02,.2,d-.02,0,.16,0);R(g,mt('weave'),w,1.05,d,0,.36,0,.14);return}R(g,fab(o.c),w,.75,d,0,.65,0,.2);B(g,mt('walnut'),w-.3,.12,d-.3,0,.54,0);for(const x of[-w/2+.35,w/2-.35])for(const z of[-d/2+.3,d/2-.3])C(g,mt('walnut'),.07,.55,x,0,z)}},
 cane:{n:'Cane armchair',c:0xe9dfcd,make(g,o){const w=o.w||2.4,d=o.d||2.5,m=mt('walnut');for(const s of[-1,1]){const x=s*(w/2-.08);B(g,m,.13,1.95,.13,x,0,d/2-.2);const bk=B(g,m,.13,2.75,.13,x,0,-d/2+.25);bk.rotation.x=-.14;R(g,m,.22,.1,d-.2,x,1.93,0,.04);const p=B(g,mt('cane'),.03,.75,d-.7,x,1.15,0)}
  B(g,m,w-.2,.12,.1,0,1.02,d/2-.2);B(g,m,w-.2,.12,.1,0,1.02,-d/2+.35);R(g,fab(o.c),w-.32,.42,d-.55,0,1.1,.05,.16);const b=B(g,mt('cane'),w-.3,1.45,.04,0,1.35,-d/2+.12);b.rotation.x=-.14;B(g,m,w-.1,.13,.13,0,2.68,-d/2+.03);cushion(g,0xa9603f,0,1.5,-d/2+.5,1.15,-.2)}},
 coffee:{n:'Coffee table',make(g,o){if(o.v==='oval'){coffeeOval(g,o);return}if(o.v==='frame'){coffeeFrame(g,o);return}const w=o.w||2.3,d=o.d||4,m=mt('loak');R(g,m,w,.16,d,0,1.14,0,.07);R(g,m,w-.4,.1,d-.5,0,.42,0,.04);for(const x of[-w/2+.2,w/2-.2])for(const z of[-d/2+.25,d/2-.25])B(g,m,.17,1.15,.17,x,0,z);const L=Math.max(w,d)/2,a=d>=w?(t,s)=>[s,t]:(t,s)=>[t,s];if(L>1.4){let p=a(-L*.05,0);KN.urli(g,p[0],1.3,p[1],.95);p=a(L*.6,.1);KN.books(g,p[0],1.3,p[1],1);p=a(-L*.66,-.15);KN.jug(g,p[0],1.3,p[1],.62);p=a(-L*.6,.42);KN.diya(g,p[0],1.3,p[1]);p=a(L*.1,-.1);KN.books(g,p[0],.52,p[1],1.1)}}},
 tv:{n:'TV unit',c:0xc79f6e,make(g,o){if(TVW[o.v]){tvStone(g,o);return}const w=o.w||6,b=-(o.d||1)/2,inch=o.inch||43,tw=inch*.8716/12,th=inch*.4903/12,H=8.6,grand=w>=8,pw=grand?w-3.8:Math.max(tw+1.2,w-.2),ctr=o.eye||3.65;
  B(g,mt('stoneW'),pw,H,.08,0,0,b+.04);const n=Math.round(pw/.3);for(let i=0;i<n;i++){const x=-pw/2+(i+.5)*pw/n;B(g,mt('loak'),.17,H,.09,x,0,b+.12)}
  const cy=.75,cd=Math.max(1.1,o.d||1);R(g,mt('loak'),w-.1,.95,cd,0,cy,b+cd/2+.06,.04);const k=Math.max(2,Math.round(w/2.3));for(let i=1;i<k;i++)B(g,mt('loakD'),.025,.85,.02,-w/2+w*i/k,cy+.05,b+cd+.06);B(g,mt('glow'),w-.5,.03,.05,0,cy-.04,b+cd-.1);
  R(g,mt('black'),tw+.05,th+.05,.12,0,ctr-th/2,b+.26,.03);const s=B(g,mt('screen'),tw,th,.02,0,ctr-th/2+.025,b+.33);B(g,mt('glow'),tw-.4,th-.4,.02,0,ctr-th/2+.2,b+.185);
  const top=cy+.96,z=b+cd/2+.05;R(g,mt('char'),Math.min(3,tw*.75),.18,.28,0,top,z+.1,.06);
  if(grand){for(const sd of[-1,1]){const x=sd*(w/2-.92),sw=1.75;B(g,mt('stoneW'),sw,H-top,.06,x,top,b+.03);for(const q of[-1,1])B(g,mt('loak'),.09,H-top,.85,x+q*(sw/2),top,b+.43);for(const y of[top+1.5,top+2.95,top+4.4,top+5.8]){if(y<H)B(g,mt('loak'),sw,.09,.82,x,y,b+.42);B(g,mt('glow'),sw-.25,.03,.04,x,y-.035,b+.1)}B(g,mt('loak'),sw+.09,.1,.86,x,H,b+.43)}
   const L=-(w/2-.92),r=-L,Z=b+.45,Y=i=>top+1.59+(i-1)*1.45;KN.dried(g,L,top,Z,.75);KN.elephant(g,L,Y(1),Z,1.05);KN.upright(g,L-.55,Y(2),Z);KN.jug(g,L+.4,Y(2),Z,.7);KN.pothos(g,L,Y(3),Z,.62);KN.bowl(g,L,top+5.89,Z,1.1,'clay');KN.jug(g,r-.25,top,Z,1.3,'stoneW');KN.diya(g,r+.45,top,Z);KN.frame(g,r,Y(1),Z,'lotus');KN.bell(g,r-.35,Y(2),Z);KN.vase(g,r+.3,Y(2),Z,.95,'clay');KN.books(g,r,Y(3),Z,1);KN.bowl(g,r,Y(3)+.3,Z,.6);KN.vase(g,r,top+5.89,Z,1.1)}
  else{KN.vase(g,-w/2+.5,top,z,.9,'clay');KN.pothos(g,w/2-.55,top,z,.55)}}},
 fan:{n:'Ceiling fan',c:0x6b4a31,make(g,o){if(o.v==='chand'){chandFan(g,o);return}const ch=o.ch||10,y=Math.min(ch-.9,o.h||8.5),r=(o.w||4)/2;LT(g,mt('brass'),[[0,0],[.24,0],[.2,.22],[.06,.3]],0,ch-.3,0).rotation.x=0;C(g,mt('black'),.045,ch-y-.15,0,y+.1,0);LT(g,mt('black'),[[0,0],[.22,.02],[.34,.12],[.34,.26],[.12,.38],[0,.38]],0,y-.12,0);for(let i=0;i<3;i++){const k=new THREE.Group();k.rotation.y=i*Math.PI*2/3+.4;const bl=R(k,mt(o.v==='honey'?'honeyD':'walnut'),r-.28,.045,.5,r/2+.14,y,0,.02);bl.rotation.x=.18;g.add(k)}}},
 pend:{n:'Pendant light',make(g,o){const ch=o.ch||10,v=o.v||'cane',h=o.h||6,w=o.w||1.5;const cord=(x,z,y)=>C(g,mt('black'),.018,ch-y,x,y,z);C(g,mt('black'),Math.min(.6,w*.3),.1,0,ch-.1,0);
  if(v==='lantern'){const L=[[-.32,.1,0,.36,.72],[.34,-.2,1.75,.3,.9],[.02,.36,3.3,.25,.66]];for(const[x,z,dy,r,sy]of L){const R1=r*w,yc=h+R1*sy+dy*w*.42;const X=x*w,Z=z*w;S3(g,mt('lantern'),R1,X,yc,Z,sy).castShadow=false;for(let k=-3;k<=3;k++){const t=k/4,q=new THREE.Mesh(new THREE.TorusGeometry(R1*Math.sqrt(1-t*t)+.006,.008,5,32),mm('rib',()=>std({color:0xcfae7c,roughness:.8})));q.rotation.x=Math.PI/2;q.position.set(X,yc+t*R1*sy,Z);g.add(q)}cord(X,Z,yc+R1*sy)}}
  else if(v==='row'){const n=o.n||3;B(g,mt('black'),w,.08,.18,0,ch-.08,0);for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;LT(g,mm('cane3',()=>mt('cane').clone()),[[.42,0],[.38,.22],[.22,.42],[.06,.5]],x,h,0);S3(g,mt('glow'),.13,x,h+.14,0);cord(x,0,h+.5)}}
  else{LT(g,mt('cane'),[[w*.5,0],[w*.47,w*.2],[w*.3,w*.42],[w*.08,w*.5]],0,h,0,36);S3(g,mt('glow'),.17,0,h+.2,0);cord(0,0,h+w*.5)}}},
 slatceil:{n:'Wood slat ceiling',make(g,o){const w=o.w||4,d=o.d||10,ch=o.ch||10,al=d>=w,S=al?w:d,l=al?d:w,k=Math.round((S-.6)/.2);B(g,mt('char'),w,.03,d,0,ch-.035,0);const M=new THREE.InstancedMesh(BOX,mt('slatC'),k),c=new THREE.Color(),r=rng(3);for(let i=0;i<k;i++){const q=-S/2+.3+(i+.5)*(S-.6)/k,v=.86+r()*.22;dummy.rotation.set(0,0,0);dummy.position.set(al?q:0,ch-.12,al?0:q);dummy.scale.set(al?.115:l-.5,.15,al?l-.5:.115);dummy.updateMatrix();M.setMatrixAt(i,dummy.matrix);M.setColorAt(i,c.setRGB(v,v*.99,v*.97))}M.receiveShadow=true;g.add(M);for(const s of[-1,1]){B(g,mt('honey'),al?.3:w,.27,al?d:.3,al?s*(w/2-.15):0,ch-.27,al?0:s*(d/2-.15));B(g,mt('honey'),al?w-.6:.3,.27,al?.3:d-.6,al?0:s*(w/2-.15),ch-.27,al?s*(d/2-.15):0)}}},
 spots:{n:'Downlights',make(g,o){const n=o.n||3,w=o.w||6;let ch=o.ch||10;if(o.v==='track'){ch-=.2;B(g,mt('black'),w,.09,.1,0,ch-.09,0);for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;C(g,mt('black'),.02,.14,x,ch-.23,0);const q=new THREE.Group();q.position.set(x,ch-.24,0);q.rotation.x=.35;C(q,mt('black'),.085,.34,0,-.34,0);C(q,mt('glow'),.07,.02,0,-.355,0);g.add(q)}return}for(let i=0;i<n;i++){const x=n===1?0:-w/2+w*i/(n-1);C(g,mt('black'),.2,.03,x,ch-.03,0);C(g,mt('glow'),.14,.02,x,ch-.045,0)}}},
 wlamp:{n:'Wall light',make(g,o){const y=o.h||6,b=-(o.d||.5)/2;R(g,mt('brass'),.28,.75,.08,0,y-.35,b+.05,.03);C(g,mt('brass'),.02,.3,0,y-.1,b+.3);C(g,mt('lantern'),.17,.62,0,y-.3,b+.32,.17);B(g,mt('brass'),.05,.05,.3,0,y-.05,b+.17)}},
 flamp:{n:'Floor lamp',make(g){for(let i=0;i<3;i++){const a=i*Math.PI*2/3,l=C(g,mt('walnut'),.05,4.4,Math.cos(a)*.42,0,Math.sin(a)*.42);l.rotation.set(-Math.sin(a)*.17,0,Math.cos(a)*.17)}C(g,mt('lantern'),.5,.95,0,4.2,0,.68)}},
 art:{n:'Wall art',make(g,o){const w=o.w||2.4,h=o.ah||3,b=-(o.d||.3)/2,y=(o.h||5.6)-h/2,k=o.v||'lotus';if(k==='trio'){const s=w/3;['lotus','hills','arch'].forEach((q,i)=>artInto(g,q,s-.2,h,(i-1)*s,y,b+.06))}else artInto(g,k,w,h,0,y,b+.06)}},
 rug:{n:'Rug',make(g,o){const w=o.w||8,d=o.d||6,L=d>=w;if(o.v==='wool'){R(g,mt('wool'),w,.11,d,0,.005,0,.05);return}const m=new THREE.Mesh(BOX,mt(o.v==='flat'?'flat':o.v==='plain'?'rug2':'rug1'));m.scale.set(L?w:d,.05,L?d:w);if(!L)m.rotation.y=Math.PI/2;m.position.y=.035;m.receiveShadow=true;g.add(m)}},
 curt:{n:'Curtains',make(g,o){if(o.v==='tied')return tiedCurtain(g,o);const w=o.w||6,h=o.h||8.6,b=-(o.d||.5)/2+.3,pw=Math.max(.8,w*.17);const rod=C(g,mt('brass'),.04,w+.3,0,h,b);rod.rotation.z=Math.PI/2;rod.position.y=h;for(const s of[-1,1]){const q=new THREE.PlaneGeometry(pw,h-.15,44,1),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)/pw)*Math.PI*11)*.11);q.computeVertexNormals();const m=new THREE.Mesh(q,mt('linen'));m.position.set(s*(w/2-pw/2),(h+.05)/2,b);m.castShadow=m.receiveShadow=true;g.add(m)}}},
 shelf:{n:'Bookshelf',make(g,o){const w=o.w||6,d=Math.min(1.2,o.d||1),h=o.h||7,n=Math.max(1,Math.round(w/1.9)),cw=w/n,b=-d/2;B(g,mt('stoneW'),w,h,.04,0,0,b+.02);for(let i=0;i<=n;i++)B(g,mt('loak'),.1,h,d,-w/2+cw*i,0,0);const rows=Math.max(2,Math.round(h/1.4)),rh=h/rows;for(let j=0;j<=rows;j++)B(g,mt('loak'),w+.1,.1,d,0,j*rh-(j===rows?.1:0),0);const T=['upright','upright','vase','pothos','upright','elephant','books','upright','frame','jug'];for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=T[(i*3+j*7+i*j)%T.length],x=-w/2+cw*(i+.5),y=j*rh+.11;if(k==='upright'){KN.upright(g,x-cw*.4,y,0);if((i+j)%2)KN.jug(g,x+cw*.27,y,0,.6)}else KN[k](g,x,y,0,k==='frame'?ART[1+(i+j)%3]:k==='pothos'?.5:.9)}}},
 console:{n:'Console with decor',make(g,o){const w=o.w||3.5,d=o.d||1.1;R(g,mt('loak'),w,.12,d,0,2.5,0,.04);R(g,mt('loak'),w-.3,.09,d-.15,0,.7,0,.03);for(const x of[-w/2+.12,w/2-.12])for(const z of[-d/2+.1,d/2-.1])B(g,mt('loak'),.12,2.5,.12,x,0,z);KN.dried(g,-w*.3,2.62,0,.85);KN.urli(g,w*.08,2.62,0,.6);KN.diya(g,w*.36,2.62,0);KN.jug(g,-w*.2,.79,0,1.2);KN.books(g,w*.22,.79,0,1)}},
 plant:{n:'Plant',make(g,o){const V={olive,monstera,ficus,snake:snakePlant}[o.v];if(V){V(g,o);return}const s=(o.w||1.6)/1.6;LT(g,mt('stoneW'),[[0,0],[.42,0],[.56,.5],[.55,1.15],[.48,1.25]].map(p=>[p[0]*s,p[1]*s]),0,0,0);C(g,mt('soil'),.47*s,.04,0,1.15*s,0);plantInto(g,1.35*s,1.15*s,'leafBig',40)}},
 side:{n:'Side table',make(g,o){const w=Math.min(o.w||1.5,1.7),d=Math.min(o.d||1.5,1.6);R(g,mt('teak'),w,.75,d,0,1.05,0,.05);B(g,mt('black'),w-.2,.02,.02,0,1.42,d/2);for(const x of[-w/2+.12,w/2-.12])for(const z of[-d/2+.12,d/2-.12])C(g,mt('teak'),.06,1.05,x,0,z);LT(g,mt('clay'),[[0,0],[.2,0],[.26,.2],[.16,.45],[.05,.55]],0,1.8,-.1);C(g,mt('lantern'),.3,.5,0,2.3,-.1,.42);KN.books(g,w*.22,1.8,d*.28,.55)}},
 bed:{n:'Bed',c:0xcabfae,make(g,o){const w=o.w||6,l=o.d||6.7,b=-l/2;R(g,mt('teak'),w+.1,.55,l,0,.35,0,.06);for(const x of[-w/2+.3,w/2-.3])for(const z of[b+.3,-b-.3])B(g,mt('teak'),.2,.35,.2,x,0,z);R(g,mt('teak'),w+.3,3.7,.16,0,.2,b+.08,.05);R(g,fab(o.c),w-.1,1.7,.28,0,1.9,b+.28,.12);R(g,mt('sheet'),w-.15,.8,l-.45,0,.85,.15,.18);R(g,fab(0xf0e9dc),w+.06,.5,l*.62,0,1.25,l*.17,.2);R(g,fab(0xb5734f),w+.1,.1,1.5,0,1.72,l/2-1.35,.05);
  for(const s of[-1,1]){R(g,mt('sheet'),w/2-.5,.5,1.2,s*w/4,1.65,b+1.05,.22,0,-.25);cushion(g,s<0?0x747a55:0xa9603f,s*w*.18,1.75,b+1.85,1.15,-.5)}}},
});
Object.assign(MAPT,{fan:'fan',pend:'pend',spots:'spots',slatceil:'slatceil',wlamp:'wlamp',flamp:'flamp',art:'art',rug:'rug',curt:'curt',cane:'cane',pouf:'pouf',console:'console'});
for(const t of['cane','pouf'])TINT.add(t);
function tiedCurtain(g,o){const w=o.w||10.8,H=(o.ch||10)-.04,d=o.d||.9,bz=-d/2+.2,fz=-d/2+.62,yt=H*.33,r=rng(21);
 const nm=(m,part,mat)=>{m.userData.part=part;m.receiveShadow=true;return m};
 const sheer=mm('sheerC',()=>{const m=std({color:0xfffdf8,emissive:0xfff9ee,emissiveIntensity:.5,roughness:1,transparent:true,opacity:.86,vertexColors:true,side:THREE.DoubleSide,depthWrite:false});m.name='Sheer curtain';m.userData.dayGlow=true;return m});
 const drape=mm('drapeC',()=>{const m=std({map:tex('fabric',2,MK.fabric),color:0xe0cdae,roughness:.95,side:THREE.DoubleSide});m.name='Linen drape';return m});
 for(const z of[bz,fz])B(g,mt('stoneW'),w,.07,.09,0,H-.03,z);
 const cloth=(nu,ys,f,mat,part)=>{const P=[],U=[],I=[],K=[],n=nu+1,sh=part==='Sheer curtain';ys.forEach((y,j)=>{for(let i=0;i<n;i++){const[x,z,s]=f(i/nu,y);P.push(x,y,z);U.push(s,y);if(sh)K.push(1,1,1,Math.min(1,.56+.3*Math.abs(fold(x+.02)-fold(x-.02))/.04+.1*Math.sin(x*5.1)))}});for(let j=0;j<ys.length-1;j++)for(let i=0;i<nu;i++){const a=j*n+i;I.push(a,a+1,a+n+1,a,a+n+1,a+n)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(sh)G.setAttribute('color',new THREE.Float32BufferAttribute(K,4));G.setIndex(I);G.computeVertexNormals();const m=nm(new THREE.Mesh(G,mat),part);g.add(m);return m};
 const fold=x=>Math.sin(x*21+1.3*Math.sin(x*1.7))*.05+Math.sin(x*8.3+2)*.022;
 const pane=(x0,x1,y0,top=H-.07,z=bz,k=1)=>cloth(Math.max(4,Math.round((x1-x0)*k/.04)),[y0,y0+(top-y0)*.5,top],(u,y)=>{const x=x0+(x1-x0)*u;return[x,z+fold(x*k)*(y>top-.13?.6:1),x*k*1.6]},sheer,'Sheer curtain');
 const c=o.seat,a=-w/2+.08,b=w/2-.08,q=o.low;if(q){pane(a,b,q.head+.06);B(g,mt('teak'),w,.2,.33,0,q.head,-d/2+.155);
  B(g,mt('black'),q.x1-q.x0,.05,.06,(q.x0+q.x1)/2,q.y1,q.z);const m=q.x1-q.x0;if(q.open)for(const[u,v]of[[q.x0,q.x0+m*.14],[q.x1-m*.14,q.x1]])pane(u,v,q.y0,q.y1,q.z,2.2);else pane(q.x0,q.x1,q.y0,q.y1,q.z)}
 else if(c){const s0=Math.max(a,c[0]),s1=Math.min(b,c[1]);if(s0-a>.1)pane(a,s0,.06);pane(s0,s1,c[2]);if(b-s1>.1)pane(s1,b,.06)}else pane(a,b,.06);
 const wT=Math.min(2.5,w*.23),wM=.56,wB=1.16,ys=[];for(let i=0;i<=14;i++)ys.push(.05+(yt-.05)*i/14);for(let i=1;i<=34;i++)ys.push(yt+(H-.07-yt)*i/34);
 const N=8,W=y=>{if(y>=yt){const t=(y-yt)/(H-yt);return wM+(wT-wM)*(1-Math.pow(1-t,2.3))}const q=(yt-y)/yt;return wM+(wB-wM)*(1-Math.pow(1-q,2.6))};
 for(const s of[-1,1]){const ph=s>0?.6:0;
  cloth(N*12,ys,(u,y)=>{const k=W(y),near=Math.exp(-Math.pow((y-yt)/1.1,2)),pull=.12*near,A=.13+.02*near,q=u+.012*Math.sin(u*17+ph);
   const z=fz+A*Math.sin(q*N*Math.PI*2+ph)+.09*near*Math.sin(u*Math.PI)+.012*Math.sin(y*1.1+u*9),x=-w/2+pull+k*(u+.018*Math.cos(q*N*Math.PI*2+ph));return[s*x,z,u*4.4]},drape,'Linen drape').castShadow=true;
  const cx=-w/2+.12+wM/2,rx=wM/2+.06,rz=.27,bh=.3,T=[],TU=[],TI=[],M=40;for(let i=0;i<=M;i++){const t=i/M*Math.PI*2,x=cx+rx*Math.cos(t),z=fz+.05+rz*Math.sin(t),y=yt-.16*Math.cos(t)*-1-bh/2;for(const e of[0,1]){T.push(s*x,y+e*bh-.0,z);TU.push(i*.06,e*bh)}if(i<M){const v=i*2;TI.push(v,v+2,v+1,v+1,v+2,v+3)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(T,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(TU,2));G.setIndex(TI);G.computeVertexNormals();const m=nm(new THREE.Mesh(G,mm('drapeTie',()=>{const m=std({map:tex('fabric',2,MK.fabric),color:0xd2bb97,roughness:.95,side:THREE.DoubleSide});m.name='Linen tieback';return m})),'Linen tieback');m.castShadow=true;g.add(m);
  const h=C(g,mt('brass'),.035,.34,s*(-w/2+.1),yt-.18,-d/2+.17);if(h)h.rotation.x=Math.PI/2}}
const SPLIT_AT=1.385;// ft from the outer wall face to the short sheer: clear of the wooden blind and the grill
function ceilAt(L,x,y){let k=L+1;while(k<3&&PLAN.objects.some(o=>o.f===k&&o.t==='void'&&inObj(o,x,y)))k++;return LV[k]-SLB}
function decorItem(it){const o=PLAN.objects.find(q=>q.id===it.id);if(!o)return it;for(const k of['inch','v','n','ah','eye'])if(o[k]!=null&&k!=='n')it[k]=o[k];if(o.n)it.n=o.n;if(['fan','pend','wlamp','art','curt','shelf'].includes(o.t)&&o.h)it.h=+o.h;it.ch=ceilAt(o.f,o.x,o.y)-(it.y??LV[o.f]);
 if(o.t==='curt'&&o.v==='tied'){const b=PLAN.objects.find(q=>q.t==='boxwin'&&q.f===o.f&&Math.abs(q.x-o.x)<o.w/2&&Math.abs(q.y-o.y)<3),p=b&&PLAN.openings.find(q=>q.f===o.f&&q.t==='win'&&Math.hypot(q.x-b.x,q.y-b.y)<3);
  if(p&&(+p.sill||0)<=2.6){const s=o.r===180?-1:1,m=s*(p.x-o.x);it.seat=[m-p.w/2-.12,m+p.w/2+.12,Math.max(1.4,+p.sill||0)+.36];
   if(o.split){const W=PLAN.walls.find(q=>q.id===p.wall),fw=.35,hd=(+p.sill||0)+(+p.h||4);it.low={x0:m-p.w/2+fw+.03,x1:m+p.w/2-fw-.03,y0:Math.max(1.4,+p.sill||0)+.06,y1:hd-fw-.06,head:hd,z:-(Math.abs(p.y-o.y)+(W?W.t:.75)/2+SPLIT_AT),open:o.split==='open'}}}}
 return it}
function hasLight(L,r){return PLAN.objects.some(o=>o.f===L&&isLight(o)&&roomAt(L,o.x,o.y)===r)}
function decorLamps(){for(const o of PLAN.objects){if(!isLight(o))continue;const base=LV[o.f],c=ceilAt(o.f,o.x,o.y);const y=o.t==='spots'?c-1.2:o.t==='flamp'?base+4.6:o.t==='wlamp'?base+(+o.h||6):base+Math.max(3,(+o.h||6)-(o.t==='fan'?1.2:.4));LAMPS.push({L:o.f,x:o.x,z:o.y,y,k:o.t==='spots'||o.t==='fan'?1:o.t==='pend'?1.1:.35})}}
{const _di=decorItem;decorItem=function(it){it=_di(it);const o=PLAN.objects.find(q=>q.id===it.id);if(o){for(const k of['rows','stone','led','rail'])if(o[k]!=null)it[k]=o[k];if(o.fin)it.pfin=o.fin;if(o.h!=null&&['pouf','coffee','sofa'].includes(o.t))it.ph=+o.h}return it}}
const hexOr=(f,d)=>typeof f==='string'&&f[0]==='#'?parseInt(f.slice(1),16):d;
for(let q=0;q<6;q++)DRAW['fam'+q]=()=>{const[c,x]=cv(300,380,['#d9c4a5','#b7c2c4','#cdb89a','#c9c0b0','#a9b8a0','#d6b9a0'][q]),r=rng(90+q);x.filter='blur(14px)';
 for(let i=0;i<7;i++){x.fillStyle=`hsla(${20+r()*60},${20+r()*30}%,${45+r()*35}%,.7)`;x.beginPath();x.ellipse(r()*300,r()*380,40+r()*90,30+r()*70,0,0,7);x.fill()}
 const n=1+Math.floor(r()*3);for(let i=0;i<n;i++){const cx=150+(i-(n-1)/2)*80,s=.8+r()*.3;x.fillStyle=`hsl(${15+r()*25},${25+r()*20}%,${30+r()*25}%)`;x.beginPath();x.ellipse(cx,170*s+60,34*s,40*s,0,0,7);x.fill();x.fillStyle=`hsl(${r()*360},${20+r()*25}%,${35+r()*30}%)`;x.beginPath();x.ellipse(cx,300,62*s,110*s,0,0,7);x.fill()}
 x.filter='none';return c};
DRAW.news=()=>{const[c,x]=cv(512,340,'#ece8dc'),r=rng(7);x.fillStyle='#222';x.font='bold 34px serif';x.fillText('THE DAILY NEWS',120,40);x.fillRect(10,50,492,3);
 for(let k=0;k<4;k++){const x0=12+k*125;if(k===1){x.fillStyle='#8c8c86';x.fillRect(x0,62,115,80);x.fillStyle='#222'}for(let y=(k===1?152:64);y<330;y+=9){x.fillStyle=`rgba(40,40,40,${.35+r()*.3})`;x.fillRect(x0,y,105+r()*10,4)}}return c};
TVW.blocks=function(g,w,H,b){const r=rng(83),T=[];for(let y=0;y<H-.05;){const h=Math.min(H-y,.45+r()*.55);for(let x=-w/2;x<w/2-.02;){let l=Math.min(w/2-x,.9+r()*1.6);if(w/2-x-l<.45)l=w/2-x;T.push([x+l/2,y,l-.03,h-.03,.1+r()*.16,r()]);x+=l}y+=h}
 B(g,mt('char'),w,H,.04,0,0,b+.02);const M=new THREE.InstancedMesh(BOX,mm('blockM',()=>std({map:repTx('stoneP',.45),roughness:.92})),T.length),c=new THREE.Color(),C5=[0xf0e2cb,0xe2cfb1,0xd9c3a0,0xeadbc2,0xcdb592,0xf6ecdb];
 T.forEach(([x,y,l,h,d,q],i)=>{dummy.position.set(x,y+h/2,b+d/2);dummy.rotation.set(0,0,0);dummy.scale.set(l,h,d);dummy.updateMatrix();M.setMatrixAt(i,dummy.matrix);M.setColorAt(i,c.setHex(C5[Math.floor(q*60)%6]))});M.userData.part='Sandstone block wall';M.castShadow=M.receiveShadow=true;g.add(M)};
{const wrap=(k,f)=>{const m0=FURN[k].make;FURN[k].make=function(g,o){if(f(g,o)!==false)return;return m0.call(this,g,o)}};
 wrap('art',(g,o)=>{if(!(o.rows>1))return false;const W=o.w||5,n=+o.n||3,rows=+o.rows,AH=o.ah||8,top=o.h||12,b=-(o.d||.3)/2,gap=.28,fw=(W-gap*(n-1))/n,fh=(AH-gap*(rows-1))/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const q=(j*n+i)%6,x=-W/2+fw/2+i*(fw+gap),y=top-fh/2-j*(fh+gap),ww=fw*(q%2?.9:1),hh=fh*(q%3===1?.86:1);
   B(g,mt(q%3?'black':'walnut'),ww,hh,.08,x,y-hh/2,b+.05);B(g,mt('pot'),ww-.16,hh-.16,.02,x,y-hh/2+.08,b+.1);const m=new THREE.Mesh(new THREE.PlaneGeometry(ww-.42,hh-.42),mm('art:fam'+q,()=>std({map:ownTx('fam'+q),roughness:.6})));m.position.set(x,y,b+.115);g.add(m)}});
 wrap('tv',(g,o)=>{if(o.stone!=='blocks')return false;tvStone(g,Object.assign({},o,{v:'blocks'}))});
 wrap('puja',(g,o)=>{if(o.v!=='arch')return false;const w=o.w||3.75,d=o.d||1.1,oak=finishMat(o.pfin||'oak'),bz=-d/2;
  B(g,oak,w,2.5,d,0,.0,0);for(let i=0;i<2;i++)B(g,mt('walnut'),w/2-.12,2.1,.03,(i-.5)*(w/2),.2,d/2+.005);B(g,mt('brass'),.04,.35,.04,-.14,1.3,d/2+.03);B(g,mt('brass'),.04,.35,.04,.14,1.3,d/2+.03);
  const y0=2.5,y1=7.4,R=w/2-.35;B(g,oak,w,y1-y0+.3,.18,0,y0,bz+.09);
  const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,y1-y0+.35);sh.lineTo(-w/2,y1-y0+.35);sh.lineTo(-w/2,0);
  const hole=new THREE.Path();hole.moveTo(-R,.05);hole.lineTo(R,.05);hole.lineTo(R,y1-y0-R);hole.absarc(0,y1-y0-R,R,0,Math.PI,false);hole.lineTo(-R,.05);sh.holes.push(hole);
  const fg=new THREE.ExtrudeGeometry(sh,{depth:d-.25,bevelEnabled:false,curveSegments:32}),fm=new THREE.Mesh(fg,oak);fm.position.set(0,y0,bz+.18);fm.castShadow=fm.receiveShadow=true;g.add(fm);
  const bs=new THREE.Shape();bs.moveTo(-R,0);bs.lineTo(R,0);bs.lineTo(R,y1-y0-R);bs.absarc(0,y1-y0-R,R,0,Math.PI,false);bs.lineTo(-R,0);const bm=new THREE.Mesh(new THREE.ShapeGeometry(bs,32),mt('glow'));bm.position.set(0,y0+.05,bz+.19);g.add(bm);
  B(g,oak,2*R,.12,d-.3,0,y0+1.3,bz+.15+(d-.3)/2-.0);
  LT(g,mt('brass'),[[0,0],[.22,0],[.24,.06],[.12,.1],[.1,.5],[.17,.62],[.05,.85],[0,.9]],0,y0+1.42,bz+.55);
  for(const s of[-1,1]){LT(g,mt('brass'),[[0,0],[.1,0],[.12,.05],[.06,.08],[.05,.3],[.09,.34],[0,.36]],s*.75,y0+1.42,bz+.6);S3(g,mt('glow'),.035,s*.75,y0+1.82,bz+.6,1.6)}
  LT(g,mt('brass'),[[0,0],[.14,0],[.17,.05],[.05,.1],[.05,.12]],0,y0+.05,bz+.75)});
 wrap('pouf',(g,o)=>{if(o.v!=='round')return false;const r=(o.w||1.7)/2,h=o.ph||.6,f=fab(o.c??hexOr(o.pfin,0xa65a3d));const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.96,h,40),f);m.position.y=h/2;m.castShadow=m.receiveShadow=true;g.add(m);const t=new THREE.Mesh(new THREE.TorusGeometry(r-.04,.06,10,40),f);t.rotation.x=Math.PI/2;t.position.y=h-.02;g.add(t);C(g,mt('walnut'),.06,.03,0,h,0)});
 wrap('pend',(g,o)=>{if(o.v!=='bell')return false;const ch=o.ch||10,h=o.h||5.5;C(g,mt('brass'),.012,ch-h-.55,0,h+.55,0);C(g,mt('brass'),.12,.05,0,ch-.05,0);
  LT(g,mt('brass'),[[0,0],[.26,0],[.25,.06],[.2,.18],[.15,.4],[.13,.5],[.06,.55],[0,.56]],0,h,0);S3(g,mt('brass'),.05,0,h-.05,0)});
 wrap('cane',(g,o)=>{if(o.v!=='fibre')return false;const w=o.w||2.4,d=o.d||2.5,m=mm('fibreW',()=>{const t=repTx('basket',3);return std({map:t,bumpMap:t,bumpScale:2.5,color:0x9a8670,roughness:.95,side:THREE.DoubleSide})});
  const r=Math.min(w,d)/2;R(g,m,w*.9,.42,d*.85,0,.9,d*.02,.18);LT(g,m,[[0,.35],[r*.7,.35],[r*.85,.9],[0,.9]],0,0,0,32);
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(r*.95,r*.9,1.5,40,1,true,Math.PI*.55,Math.PI*.9),m);sh.position.set(0,1.3+.75,0);sh.castShadow=true;g.add(sh);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(r*.95,.07,8,40,Math.PI*.9),m);rim.rotation.set(Math.PI/2,0,Math.PI*.55+Math.PI/2);rim.position.y=2.8;g.add(rim);
  for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])B(g,mt('black'),.06,.38,.06,x*r*.5,0,z*r*.5)});
 wrap('coffee',(g,o)=>{if(o.v!=='round')return false;const r=(o.w||2.3)/2,h=o.ph||1.4,top=std({color:hexOr(o.pfin,0xd8cbb8),roughness:.55});C(g,top,r,.1,0,h-.1,0,r);C(g,mt('black'),.09,h-.2,0,.1,0,.12);C(g,mt('black'),r*.45,.1,0,0,0,r*.5);KN.globe&&KN.globe(g,.3,h,.1,.8)});
 wrap('sofa',(g,o)=>{if(o.v!=='curve')return false;const W=o.w||4,D=o.d||2.6,f=fab(o.c??hexOr(o.pfin,0xc2501e)),sag=Math.min(D*.45,W*.3),Ro=(W*W/4+sag*sag)/(2*sag),a=Math.asin(W/2/Ro),cz=-D/2+Ro;
  const ring=(r0,r1,a0)=>{const s=new THREE.Shape();s.absarc(0,0,r1,-Math.PI/2-a0,-Math.PI/2+a0,false);s.absarc(0,0,r0,-Math.PI/2+a0,-Math.PI/2-a0,true);return s};
  const slab=(r0,r1,y0,y1,mat,aa=a)=>{const G=new THREE.ExtrudeGeometry(ring(r0,r1,aa),{depth:y1-y0,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3,curveSegments:40});G.rotateX(Math.PI/2);G.translate(0,y1,cz);const m=new THREE.Mesh(G,mat);m.castShadow=m.receiveShadow=true;g.add(m);return m};
  slab(Ro-D+.2,Ro-.05,.25,.55,mt('walnut'),a*.98);slab(Ro-D+.15,Ro-.55,.6,1.45,f,a*.94);slab(Ro-.6,Ro,.6,o.ph||2.5,f);
  for(const s of[-1,1]){const m=R(g,f,.55,1.6,D-.6,s*(W/2-.35),.6,-D/2+.3+(D-.6)/2,.2);m.rotation.y=-s*a*.85}});
 FURN.person={n:'Person',make(g,o){const skin=std({color:0xb07a55,roughness:.7}),shirt=fab(0xe9e3d6),pants=fab(0x4a5566),hair=std({color:0x1c1814,roughness:.9}),paper=mm('newsP',()=>std({map:ownTx('news'),roughness:.95,side:THREE.DoubleSide})),
  d=o.d||2.9,bz=-d/2,sit=o.v!=='stand',seat=1.55,hz=bz+.75;
  if(sit){R(g,shirt,1.25,1.9,.7,0,seat,hz,.3);S3(g,skin,.33,0,seat+2.35,hz+.05,1.15);const hr=S3(g,hair,.34,0,seat+2.45,hz-.02,.9);
   for(const s of[-1,1]){R(g,pants,.48,.45,1.7,s*.3,seat-.05,hz+.75,.2);R(g,pants,.5,seat-.1,.52,s*.3,0,hz+1.55,.2);R(g,mt('black'),.4,.18,.8,s*.3,0,hz+1.75,.08);
    const ua=R(g,shirt,.32,1.05,.32,s*.72,seat+.85,hz+.25,.14);ua.rotation.x=-.5;const fa=R(g,skin,.24,.95,.24,s*.62,seat+.95,hz+.85,.11);fa.rotation.x=-1.35}
   const P=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.25,6,1),paper);P.position.set(0,seat+1.85,hz+1.35);P.rotation.x=-.25;const pp=P.geometry.attributes.position;for(let i=0;i<pp.count;i++)pp.setZ(i,-.12*Math.cos(pp.getX(i)/1.15*Math.PI/2));P.geometry.computeVertexNormals();P.castShadow=true;g.add(P)}
  else{R(g,pants,.9,3,.6,0,0,0,.25);R(g,shirt,1.25,2,.7,0,3,0,.3);S3(g,skin,.33,0,5.4,0,1.15)}}};
 Object.assign(MAPT,{person:'person'});
 wrap('steps',(g,o)=>{const w=o.w||3,d=o.d||1.7,m=finishMat(o.pfin||'kota');B(g,m,w,.5,d/2,0,0,-d/4);B(g,mt('steel'),w,.02,.05,0,.49,-.03);if(o.led)B(g,mt('glow'),w-.12,.05,.02,0,.3,.01)});
}
MK.greige=()=>stoneT([150,133,113],61,0,0);FIN.greige={n:'Greige stone, honed',t:'greige',s:7,r:.62,floor:1};
FIXED.stepLed=()=>{const m=std({color:0xffdca8,emissive:0xffb35c,emissiveIntensity:1.6});m.name='Step light';return m};
{const _mm=makeMeshes;makeMeshes=function(){_mm();if(!GLOWS.length)return;
 if(!M.stepGlow){const c=document.createElement('canvas');c.width=4;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,190,105,1)');g.addColorStop(.25,'rgba(255,172,84,.72)');g.addColorStop(.6,'rgba(255,160,72,.25)');g.addColorStop(1,'rgba(255,160,80,0)');x.fillStyle=g;x.fillRect(0,0,4,128);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;M.stepGlow=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});M.stepGlow.name='Step glow'}
 for(let L=0;L<3;L++){const P=[],U=[],N=[];for(const q of GLOWS){if(q.L!==L)continue;const[a,b,c,d]=q.q;for(const[p,u,v]of[[a,0,1],[b,1,1],[c,1,0],[a,0,1],[c,1,0],[d,0,0]]){P.push(...p);U.push(u,v);N.push(0,1,0)}}
  if(!P.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
  const m=new THREE.Mesh(g,M.stepGlow);m.renderOrder=1;m.userData={key:'stepGlow',L};scene.add(m);LEVELOBJ[L].push(m)}}}
let design={v:1,rooms:{},ext:{},furn:[]};
const save=()=>{};
function syncDesign(){design.rooms={};for(const r of RLIST)if(r)design.rooms[r.id]={w:r.wf||'#f1eee8',f:r.ff||'makrana'};const H=PLAN.house;design.ext={trav:H.trav,slat:H.slat,plaster:H.plaster,stone:H.stone,frame:H.frame};design.furn=planFurniture().map(decorItem)}
const KEYMESH=new Map();
function matFor(k){
 if(k.startsWith('w:'))return finishMat(design.rooms[k.slice(2)]?.w||'#f1eee8');
 if(k.startsWith('f:'))return finishMat(design.rooms[k.slice(2)]?.f||'makrana');
 if(k.startsWith('m:'))return MATCACHE[k]??=finishMat(k.slice(2));
 if(k.startsWith('fa:')){const o=PLAN.objects.find(q=>q.id===k.slice(3));return finishMat(o?.ff||'kota')}
 if(k.startsWith('sf:')){const o=PLAN.objects.find(q=>q.id===k.slice(3));return finishMat(o?.fin||'granite')}
 if(k.startsWith('x:')){const e=k.slice(2);if(e==='frameBox')return finishMat(design.ext.frame);return finishMat(design.ext[e]||'#e9e2d4')}
 return MATCACHE[k]??=(FIXED[k]?FIXED[k]():std({color:0xff00ff}));
}
const LEVELOBJ={'-1':[],0:[],1:[],2:[],3:[]};
function clearMeshes(){for(const L in LEVELOBJ){for(const m of LEVELOBJ[L]){scene.remove(m);m.geometry?.dispose();if(m.isInstancedMesh)m.dispose();if(/^(w|f|x|fa|sf):/.test(m.userData.key||''))m.material.dispose?.()}LEVELOBJ[L].length=0}
 BK.clear();KEYMESH.clear();WALLS.length=0;WALK.length=0;for(const k in FOL)delete FOL[k]}
function makeMeshes(){
for(const b of BK.values()){const g=new THREE.BufferGeometry();const P=new Float32Array(b.p),N=new Float32Array(b.n),U=new Float32Array(P.length/3*2);
 for(let i=0,j=0;i<P.length;i+=3,j+=2){const ax=Math.abs(N[i]),ay=Math.abs(N[i+1]),az=Math.abs(N[i+2]);if(ay>=ax&&ay>=az){U[j]=P[i];U[j+1]=-P[i+2]}else if(ax>=az){U[j]=P[i+2]*(N[i]>0?-1:1);U[j+1]=P[i+1]}else{U[j]=P[i]*(N[i+2]>0?1:-1);U[j+1]=P[i+1]}}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.computeBoundingSphere();
 const m=new THREE.Mesh(g,matFor(b.k));const tr=b.k==='glass'||b.k==='railGlass'||b.k==='m:glass';m.castShadow=!tr&&b.k!=='lamp';m.receiveShadow=true;if(tr)m.renderOrder=2;m.userData={key:b.k,L:b.L};
 scene.add(m);LEVELOBJ[b.L].push(m);(KEYMESH.get(b.k)??KEYMESH.set(b.k,[]).get(b.k)).push(m)}
for(const[id,arr]of Object.entries(FOL)){const[L,kind]=id.split('|');const im=leafMesh(kind,arr);scene.add(im);LEVELOBJ[L].push(im)}
}
function refreshKey(k){const arr=KEYMESH.get(k);if(!arr)return;const old=arr[0].material;const m=matFor(k);for(const x of arr)x.material=m;old.dispose?.()}
function refreshAllFinishes(){for(const k of KEYMESH.keys())if(/^[wfx]:/.test(k))refreshKey(k)}
const FG=new THREE.Group();scene.add(FG);
function buildItem(it){const d=FURN[it.t];if(!d)return null;const g=new THREE.Group();d.make(g,{...it,c:it.c??d.c,ch:it.ch??((it.L<3?FH-SLB:9))});g.position.set(it.x,it.y??LV[it.L],it.z);g.rotation.y=it.r*Math.PI/180;g.userData.item=it;g.traverse(o=>{o.userData.root=g});return g}
function rebuildFurniture(){for(const c of[...FG.children]){FG.remove(c);c.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}for(const it of design.furn){const g=buildItem(it);if(g)FG.add(g)}applyVis()}
const sky=new Sky();sky.scale.setScalar(6000);scene.add(sky);
const su=sky.material.uniforms;su.turbidity.value=5;su.rayleigh.value=1.4;su.mieCoefficient.value=.004;su.mieDirectionalG.value=.82;
const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(mobile?2048:4096,mobile?2048:4096);
Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:400});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
scene.add(sun);scene.add(sun.target);sun.target.position.set(24,14,26);
const hemi=new THREE.HemisphereLight(0xcfe3ff,0x8a7a62,.35);scene.add(hemi);
const POOL=[...Array(6)].map(()=>{const l=new THREE.PointLight(0xffd8a8,0,26,2);scene.add(l);return l});
let night=0;
function setHour(h){const a=(h-6)/12*Math.PI;const el=Math.asin(Math.max(-1,Math.min(1,Math.sin(a)*.97)))*1.0;const hx=-Math.sin(a)*.55,hz=Math.cos(a);const hl=Math.hypot(hx,hz)||1;
 const d=new THREE.Vector3(Math.cos(el)*hx/hl,Math.sin(el),Math.cos(el)*hz/hl);su.sunPosition.value.copy(d);sun.position.copy(sun.target.position).addScaledVector(d,200);
 const day=THREE.MathUtils.smoothstep(Math.sin(el),-.03,.18);night=1-THREE.MathUtils.smoothstep(Math.sin(el),-.08,.08);
 sun.intensity=3.4*day;sun.color.setHSL(.09,.9,THREE.MathUtils.lerp(.62,.96,THREE.MathUtils.smoothstep(Math.sin(el),0,.45)));
 hemi.intensity=.06+.34*day;scene.environmentIntensity=.08+.45*day;renderer.toneMappingExposure=.62+.5*night;
 const lm=matFor('lamp');lm.emissiveIntensity=.4+2.6*night;mt('glow').emissiveIntensity=.6+2*night;mt('lantern').emissiveIntensity=.35+.75*night;if(M.sheerC)M.sheerC.emissiveIntensity=.5*(1-night);
 $('hourv').textContent=Math.floor(h)+':'+String(Math.round((h%1)*60)).padStart(2,'0')}
let composer=null,gtao=null,useAO=!mobile;
function makeComposer(){try{const rt=new THREE.WebGLRenderTarget(innerWidth*renderer.getPixelRatio(),innerHeight*renderer.getPixelRatio(),{type:THREE.HalfFloatType,samples:4});composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,camera));gtao=new GTAOPass(scene,camera,innerWidth,innerHeight);gtao.updateGtaoMaterial({radius:2.2,distanceExponent:1.2,thickness:1.5,scale:1.1,samples:12});gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:16});gtao.blendIntensity=.9;composer.addPass(gtao);composer.addPass(new OutputPass())}catch(e){console.warn('AO off',e);composer=null;useAO=false}}
if(useAO)makeComposer();
$('hq').textContent=useAO?'Soft shadows on':'Soft shadows off';$('hq').classList.toggle('on',useAO);
$('hq').onclick=()=>{useAO=!useAO;if(useAO&&!composer)makeComposer();$('hq').textContent=useAO?'Soft shadows on':'Soft shadows off';$('hq').classList.toggle('on',useAO)};
const orbit=new OrbitControls(camera,canvas);orbit.enabled=false;orbit.enableDamping=true;orbit.maxPolarAngle=Math.PI*.49;orbit.minDistance=8;orbit.maxDistance=260;
let mode='walk',editing=false,dollLevel=3;
const pl={x:23.3,z:79,feet:.35,vy:0,yaw:0,pitch:.12};
const keys={};
addEventListener('keydown',e=>{if(!ENV.on||e.composedPath()[0].matches?.('input,textarea,select'))return;keys[e.code]=1;if(editing&&sel){if(e.code==='KeyR')rotateSel(45);if(e.code==='Delete'||e.code==='Backspace')delSel()}});
addEventListener('keyup',e=>{keys[e.code]=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
function getH(x,z,feet){let best=0;for(const s of WALK){const h=surfH(s,x,z);if(h!=null&&h<=feet+1.75&&h>best)best=h}return best}
function collide(feet){for(let it=0;it<3;it++)for(const w of WALLS){if(w.y1<feet+.45||w.y0>feet+5.8)continue;const ex=w.bx-w.ax,ez=w.bz-w.az,l2=ex*ex+ez*ez||1;let t=((pl.x-w.ax)*ex+(pl.z-w.az)*ez)/l2;t=t<0?0:t>1?1:t;const cx=w.ax+ex*t,cz=w.az+ez*t;let dx=pl.x-cx,dz=pl.z-cz;const d=Math.hypot(dx,dz),min=w.r+.75;if(d<min){if(d<1e-5){dx=-ez;dz=ex}const dl=Math.hypot(dx,dz)||1;pl.x=cx+dx/dl*min;pl.z=cz+dz/dl*min}}}
const levelOf=f=>f>=LV[3]-1?3:f>=LV[2]-1?2:f>=LV[1]-1?1:0;
let look=null;
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType==='mouse')return;
 if(editing&&tryPick(e))return;
 if(mode==='walk'){
  if(false){try{const p=canvas.requestPointerLock();p?.catch?.(()=>{})}catch(err){}}
  look={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId)}
 hideHelp()},true);
canvas.addEventListener('pointermove',e=>{
 if(drag&&e.pointerId===drag.id){moveDrag(e);return}
 if(document.pointerLockElement===canvas&&mode==='walk'){pl.yaw-=e.movementX*.0022;pl.pitch=Math.max(-1.45,Math.min(1.45,pl.pitch-e.movementY*.0022));return}
 if(look&&e.pointerId===look.id){const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;look.moved+=Math.abs(dx)+Math.abs(dy);pl.yaw+=dx*.0045;pl.pitch=Math.max(-1.45,Math.min(1.45,pl.pitch+dy*.0045))}});
const endPtr=e=>{if(drag&&e.pointerId===drag.id)endDrag();if(look&&e.pointerId===look.id)look=null};
canvas.addEventListener('pointerup',endPtr);canvas.addEventListener('pointercancel',endPtr);
document.addEventListener('pointerlockchange',()=>{$('cross').style.display=document.pointerLockElement===canvas?'block':'none'});
const joy={x:0,y:0,id:null};const jel=$('joy'),jk=jel.firstElementChild;
jel.addEventListener('pointerdown',e=>{joy.id=e.pointerId;jel.setPointerCapture(e.pointerId);jmove(e);hideHelp()});
jel.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)jmove(e)});
const jend=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;jk.style.transform=''}};jel.addEventListener('pointerup',jend);jel.addEventListener('pointercancel',jend);
function jmove(e){const r=jel.getBoundingClientRect();let dx=(e.clientX-r.left-60)/50,dy=(e.clientY-r.top-60)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=dx;joy.y=-dy;jk.style.transform=`translate(${dx*40}px,${dy*40}px)`}
function hideHelp(){$('help').style.display='none'}
let SPAWN={};function makeSpawn(){const gate=PLAN.objects.filter(o=>o.t==='gate').sort((a,b)=>a.w-b.w)[0];SPAWN={'-1':[gate?gate.x:23.3,SITE.ymax+30,.35,0]};
 for(let L=0;L<4;L++){const rs=ROOMS[L].filter(r=>!r.out&&r.cells?.length).sort((a,b)=>b.cells.length-a.cells.length);const r=rs[0]||ROOMS[L][0];let x=24,z=24;
  if(r?.cells?.length){const k=r.cells[r.cells.length>>1];x=gcx(k%GW);z=gcy((k/GW)|0)}else if(L===3){for(let k=0;k<ROOF.length;k+=97)if(ROOF[k]){x=gcx(k%GW);z=gcy((k/GW)|0);break}}
  SPAWN[L]=[x,z,LV[L]-(r?.drop||0),0]}}
function setMode(m){mode=m;root.querySelectorAll('#modes [data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
 if(m==='doll'){document.exitPointerLock?.();orbit.enabled=true;orbit.target.set(24,LV[Math.min(dollLevel,3)]+3,24);camera.position.set(24+42,LV[Math.min(dollLevel,3)]+52,24+52);orbit.update()}
 else{orbit.enabled=false;dollLevel=3}
 applyVis()}
function applyVis(){const lim=mode==='doll'?dollLevel:3;for(const L of[0,1,2,3])for(const o of LEVELOBJ[L])o.visible=L<=lim;for(const g of FG.children)g.visible=g.userData.item.L<=lim}
root.querySelectorAll('#modes [data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
root.querySelectorAll('#floors button').forEach(b=>b.onclick=()=>{const f=+b.dataset.f;
 if(mode==='doll'){dollLevel=f<0?3:f;orbit.target.set(24,(f<0?LV[3]:LV[f])+3,24);applyVis()}
 else{const s=SPAWN[f];pl.x=s[0];pl.z=s[1];pl.feet=s[2];pl.yaw=s[3];pl.pitch=-.05;pl.vy=0}
 hideHelp()});
$('hour').oninput=e=>setHour(+e.target.value);
const ray=new THREE.Raycaster();const ndc=new THREE.Vector2();
let sel=null,selKey=null,selRoom=null,drag=null;const helper=new THREE.BoxHelper(undefined,0xffe600);helper.visible=false;scene.add(helper);
let db=null,own=false;
function setNdc(e){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera)}
function pickables(){const a=[...FG.children.filter(g=>g.visible)];for(const[k,ms]of KEYMESH)if(/^[wfx]:/.test(k))for(const m of ms)if(m.visible)a.push(m);return a}
function tryPick(e){setNdc(e);const hit=ray.intersectObjects(pickables(),true)[0];if(!hit)return false;
 const root=hit.object.userData.root;
 if(root){select(root);drag={id:e.pointerId,plane:new THREE.Plane(new THREE.Vector3(0,1,0),-root.position.y),off:null,moved:false};
  const p=new THREE.Vector3();if(ray.ray.intersectPlane(drag.plane,p))drag.off=[root.position.x-p.x,root.position.z-p.z];canvas.setPointerCapture(e.pointerId);orbit.enabled=false;return true}
 const k=hit.object.userData.key;sel=null;helper.visible=false;selKey=k;selRoom=k.startsWith('x:')?null:k.slice(2);
 showPanel();return false}
function moveDrag(e){if(!drag||!sel)return;setNdc(e);const p=new THREE.Vector3();if(!ray.ray.intersectPlane(drag.plane,p)||!drag.off)return;sel.position.x=p.x+drag.off[0];sel.position.z=p.z+drag.off[1];drag.moved=true;helper.update()}
function endDrag(){if(drag.moved&&sel){const it=sel.userData.item;it.x=+sel.position.x.toFixed(2);it.z=+sel.position.z.toFixed(2);putItem(it.id,{x:it.x,y:it.z})}drag=null;if(mode==='doll')orbit.enabled=true}
function select(g){sel=g;selKey=null;helper.setFromObject(g);helper.visible=true;showPanel()}
function rotateSel(d){if(!sel)return;const it=sel.userData.item;it.r=((it.r+d)%360+360)%360;sel.rotation.y=it.r*Math.PI/180;helper.setFromObject(sel);const raw=RAW.get(it.id);let pr=((-(it.r))%360+360)%360;if(raw?.t==='couch'&&raw.d>raw.w)pr=(pr+270)%360;putItem(it.id,{r:pr})}
function delSel(){if(!sel)return;const id=sel.userData.item.id;FG.remove(sel);sel=null;helper.visible=false;removeItem(id);showPanel()}
let saving=0;
async function putItem(id,patch){const raw=RAW.get(id);if(!raw||!db||!own){note('Changes save only for the plan’s owner.');return}
 const data={...raw,...patch,id};RAW.set(id,data);saving++;note('Saving to the plan…');
 try{await db.collection('items').doc(id).set(data);note('Saved to the 2D plan')}catch(e){note('Couldn’t save. Try again.')}finally{saving--}}
async function removeItem(id){if(!db||!own)return;saving++;try{if(BASE.some(b=>b.id===id))await db.collection('items').doc(id).set({del:1});else await db.collection('items').doc(id).delete();note('Removed from the 2D plan')}catch(e){note('Couldn’t save. Try again.')}finally{saving--}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const thumb={};function thumbUrl(f){if(f.startsWith('#'))return'';const F=FIN[f];if(!F)return'';if(!thumb[f]){if(!CAN[F.t])CAN[F.t]=MK[F.t]();const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').drawImage(CAN[F.t],0,0,256,256,0,0,64,64);thumb[f]=c.toDataURL()}return thumb[f]}
function swatches(list,cur,attr){return'<div class="sw">'+list.map(f=>`<button data-${attr}="${esc(f)}" class="${f===cur?'cur':''}" title="${esc(f.startsWith('#')?f:FIN[f].n)}" aria-label="${esc(f.startsWith('#')?'Paint '+f:FIN[f].n)}" style="${f.startsWith('#')?'background:'+f:`background-image:url(${thumbUrl(f)})`}"></button>`).join('')+'</div>'}
const WALLFIN=Object.keys(FIN).filter(k=>FIN[k].wall),FLOORFIN=Object.keys(FIN).filter(k=>FIN[k].floor);
function roomName(id){for(const L of ROOMS)for(const r of L)if(r.id===id)return r.n;return id}
function setRoom(id,k,v){const r=RLIST.find(q=>q&&q.id===id);if(!r)return;if(k==='wf')r.wf=v;else r.ff=v;design.rooms[id]={w:r.wf,f:r.ff};refreshKey((k==='wf'?'w:':'f:')+id);
 if(RAW.get(id))putItem(id,{[k]:v});else if(id==='terrace')note('The terrace isn’t in the 2D plan yet, so this finish isn’t saved.');else note('Add a room name in the 2D plan here to save its finishes.');showPanel()}
function showPanel(){const P=$('panel');if(!editing){P.hidden=true;return}P.hidden=false;let h='';
 if(sel){const it=sel.userData.item,d=FURN[it.t];h+=`<h3>${esc(it.name||d.n)}</h3><div class="sub">${['Ground','First','Second','Terrace'][it.L]} floor. Drag it to move.</div><div class="row"><button id="rotL">Rotate left</button><button id="rotR">Rotate right</button><button id="del">Remove</button></div>`}
 else if(selKey&&selKey.startsWith('x:')){const e=selKey.slice(2)==='frameBox'?'frame':selKey.slice(2);h+=`<h3>${esc(EXTN[e]||'Exterior')}</h3><div class="sub">Changes this finish everywhere on the outside.</div><h4>Finish</h4>${swatches([...WALLFIN,...PAINTS],design.ext[e],'ext')}`;h+=`<input type="hidden" id="extKey" value="${esc(e)}">`}
 else if(selRoom&&design.rooms[selRoom]){const r=design.rooms[selRoom];h+=`<h3>${esc(roomName(selRoom))}</h3><div class="sub">Pick a finish for the walls or the floor.</div><h4>Walls</h4>${swatches([...PAINTS,...WALLFIN],r.w,'wf')}<div class="row"><label class="sub">Any paint colour <input type="color" id="pc" value="${r.w.startsWith('#')?r.w:'#f1eee8'}"></label></div><h4>Floor</h4>${swatches(FLOORFIN,r.f,'ff')}<div class="note" id="fname">${esc((FIN[r.f]||{}).n||'')}</div>`}
 else h+=`<h3>Edit finishes and furniture</h3><div class="sub">Click a wall or floor to change its finish, or click furniture to move, turn or remove it.</div>`;
 h+=`<div class="note">Every change here is saved into the 2D plan, so the plan and the 3D always match. Add rooms, walls, windows and furniture in the 2D plan.</div>`;
 P.innerHTML=h;
 P.querySelector('#rotL')?.addEventListener('click',()=>rotateSel(45));P.querySelector('#rotR')?.addEventListener('click',()=>rotateSel(-45));P.querySelector('#del')?.addEventListener('click',delSel);
 P.querySelectorAll('[data-wf]').forEach(b=>b.onclick=()=>setRoom(selRoom,'wf',b.dataset.wf));
 P.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>setRoom(selRoom,'ff',b.dataset.ff));
 P.querySelector('#pc')?.addEventListener('change',e=>setRoom(selRoom,'wf',e.target.value));
 P.querySelectorAll('[data-ext]').forEach(b=>b.onclick=()=>{const e=$('extKey').value;design.ext[e]=b.dataset.ext;PLAN.house[e]=b.dataset.ext;refreshKey(e==='frame'?'x:frameBox':'x:'+e);putItem('house',{[e]:b.dataset.ext});showPanel()});
}
$('editBtn').onclick=()=>{editing=!editing;$('editBtn').classList.toggle('on',editing);if(editing)document.exitPointerLock?.();else{sel=null;helper.visible=false}showPanel();hideHelp()};
function crc32(b){let c,t=crc32.t;if(!t){t=crc32.t=new Uint32Array(256);for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zip(files){const parts=[],cent=[];let off=0;const enc=new TextEncoder();const d=new Date(),dt=((d.getFullYear()-1980)<<25)|((d.getMonth()+1)<<21)|(d.getDate()<<16)|(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
 for(const f of files){const nm=enc.encode(f.name),crc=crc32(f.data),h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(10,dt,true);h.setUint32(14,crc,true);h.setUint32(18,f.data.length,true);h.setUint32(22,f.data.length,true);h.setUint16(26,nm.length,true);
  parts.push(h.buffer,nm,f.data);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(12,dt,true);c.setUint32(16,crc,true);c.setUint32(20,f.data.length,true);c.setUint32(24,f.data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cent.push(c.buffer,nm);off+=30+nm.length+f.data.length}
 let cl=0;for(const x of cent)cl+=x.byteLength;const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cent,e.buffer],{type:'application/zip'})}
async function exportGLB(){const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
 const root=new THREE.Group();root.name='House';root.scale.setScalar(0.3048);const matCache=new Map();
 const FL=['ground','first','second','terrace'];const RN={};for(const r of RLIST)if(r)RN[r.id]??=r.n+' ('+FL[r.L]+')';
 const fin=f=>!f?'':f.startsWith('#')?'paint '+f:(FIN[f]?.n||SPEC.mat?.[f]?.[0]||f);
 const FIX={grass:'Grass',sitePavers:'Driveway pavers',kerb:'Kerb',asphalt:'Road asphalt',paint:'Road marking',nbr:'Neighbour wall',lamp:'Light (emissive)',gate:'Gate wood louvers',planter:'Planter box concrete',trunk:'Palm trunk',ceil:'Ceiling white',slabTop:'Concrete slab',alu:'Black aluminium window frame',glass:'Window glass',edge:'Wall edge white',doorFrame:'Teak door frame',door:'Teak door',steel:'Stainless steel',railGlass:'Toughened glass railing',blackMetal:'Black MS railing',boxWood:'Teak box window lining',fascia:'Fascia dark grey',cushion:'Seat cushion',cushion2:'Cushion blue',cushion3:'Cushion rust'};
 const label=k=>{const i=k.indexOf(':'),p=k.slice(0,i+1),id=k.slice(i+1);if(p==='w:')return'Wall - '+(RN[id]||id)+' - '+fin(design.rooms[id]?.w);if(p==='f:')return'Floor - '+(RN[id]||id)+' - '+fin(design.rooms[id]?.f);
  if(p==='fa:'||p==='sf:'){const o=PLAN.objects.find(q=>q.id===id);return(p==='sf:'?'Stair - ':'Floor - ')+(o?.name||id)+' - '+fin(p==='sf:'?o?.fin:o?.ff)}if(p==='m:')return'Finish - '+fin(id);
  if(p==='x:'){const e=id==='frameBox'?'frame':id;return'Facade - '+({trav:'stone',slat:'louvers',plaster:'paint',stone:'base cladding',frame:'window box frame'}[e]||e)+' - '+fin(design.ext[e])}return FIX[k]||k};
 const unmirror=(g,m)=>{if(m.determinant()<0)for(const a of Object.values(g.attributes)){const n=a.itemSize,v=a.array;for(let i=0;i<v.length;i+=n*3)for(let j=0;j<n;j++){const t=v[i+n+j];v[i+n+j]=v[i+2*n+j];v[i+2*n+j]=t}}return g};
 function bake(mat,name){if(matCache.has(mat.uuid))return matCache.get(mat.uuid);const m=mat.clone();m.name=name;if(m.userData.dayGlow){m.emissive.set(0);m.emissiveIntensity=1}let rep=null;for(const k of['map','normalMap','roughnessMap'])if(m[k]){const t=m[k].clone();rep=rep||t.repeat.clone();t.repeat.set(1,1);t.offset.set(0,0);t.needsUpdate=true;m[k]=t}const r={m,rep};matCache.set(mat.uuid,r);return r}
 scene.updateMatrixWorld(true);const tmp=new THREE.Matrix4(),mw=new THREE.Matrix4();
 scene.traverse(o=>{if(!o.isMesh||o.material.type==='ShaderMaterial'||o.userData.key==='grass'||o===helper)return;
  const name=o.userData.key?label(o.userData.key):(o.userData.root?.userData.item?.name||FURN[o.userData.root?.userData.item?.t]?.n||'Furniture');
  if(o.isInstancedMesh){const parts=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,tmp);mw.multiplyMatrices(o.matrixWorld,tmp);const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(mw);parts.push(unmirror(g,mw))}
   let n=0;for(const g of parts)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=new Float32Array(n*3);let o3=0,o2=0;const col=new THREE.Color();
   parts.forEach((g,i)=>{P.set(g.attributes.position.array,o3);N.set(g.attributes.normal.array,o3);U.set(g.attributes.uv.array,o2);if(o.instanceColor)o.getColorAt(i,col);else col.set(1,1,1);for(let j=0;j<g.attributes.position.count;j++){C[o3+j*3]=col.r;C[o3+j*3+1]=col.g;C[o3+j*3+2]=col.b}o3+=g.attributes.position.array.length;o2+=g.attributes.uv.array.length});
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.setAttribute('color',new THREE.BufferAttribute(C,3));
   const mat=o.material.clone();mat.vertexColors=true;mat.name=o.material.alphaTest?'Plant leaves':o.userData.part||name;const mesh=new THREE.Mesh(G,mat);mesh.name=mat.name;root.add(mesh);return}
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();const{m,rep}=bake(o.material,o.userData.key?name:(o.material.name||name));
  if(rep&&g.attributes.uv){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rep.x,uv.getY(i)*rep.y)}
  g.applyMatrix4(o.matrixWorld);unmirror(g,o.matrixWorld);const mesh=new THREE.Mesh(g,m);mesh.name=o.userData.part||name;root.add(mesh)});
 return new Uint8Array(await new GLTFExporter().parseAsync(root,{binary:true,maxTextureSize:1024}))}
async function downloadModel(){const b=$('dl');const dl=await window.claude?.use?.('downloads');if(!dl){note('Downloads aren’t available here. Open the plan in claude.ai while signed in.');return}
 b.disabled=true;b.textContent='Preparing…';
 try{const glb=await exportGLB();const read=new TextEncoder().encode(`House model from the 2D plan, ${new Date().toLocaleString()}\n\nhouse-model.glb: the whole house in metres, with named materials (rooms, floors, facade, windows, furniture).\nD5 Render: Import > Model > choose the .glb.\nTwinmotion: Import > choose the .glb (Collapse: by material).\nBlender: File > Import > glTF 2.0.\n`);
  await dl.save({filename:'house-model.zip',data:zip([{name:'house-model.glb',data:glb},{name:'README.txt',data:read}])});note('Model saved')}
 catch(e){note(e?.code==='declined'?'Download cancelled':'Couldn’t make the file: '+(e?.message||e))}finally{b.disabled=false;b.textContent='Download 3D model'}}
const clock=new THREE.Clock();let lt=0;
function setFov(){const a=innerWidth/innerHeight;const v=2*Math.atan(Math.tan(110*Math.PI/360)/a)*180/Math.PI;camera.fov=Math.min(88,Math.max(62,v));camera.aspect=a;camera.updateProjectionMatrix()}
function resize(){setFov();renderer.setSize(innerWidth,innerHeight);if(composer){composer.setSize(innerWidth,innerHeight)}}
addEventListener('resize',resize);
function stepWalk(dt){
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+joy.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
  const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}
  const sp=(keys.ShiftLeft||keys.ShiftRight?10:4.8)*dt,sy=Math.sin(pl.yaw),cy=Math.cos(pl.yaw);
  if(l>0){pl.x+=(-sy*f+cy*s)*sp;pl.z+=(-cy*f-sy*s)*sp;collide(pl.feet)}
  const h=getH(pl.x,pl.z,pl.feet);
  if(h>=pl.feet-.02){pl.feet+=(h-pl.feet)*Math.min(1,dt*14);if(Math.abs(h-pl.feet)<.01)pl.feet=h;pl.vy=0}else{pl.vy-=32*dt;pl.feet+=pl.vy*dt;if(pl.feet<h){pl.feet=h;pl.vy=0}}
  camera.position.set(pl.x,pl.feet+5.25,pl.z);camera.rotation.set(pl.pitch,pl.yaw,0);}
function tick(){const dt=Math.min(clock.getDelta(),.05);
 if(mode==='walk')stepWalk(dt);else if(mode!=='shot')orbit.update();
 lt+=dt;if(lt>.25){lt=0;updateLights();updateWhere()}
 if(useAO&&composer)composer.render();else renderer.render(scene,camera);
 (ENV.on?requestAnimationFrame(tick):ENV.wake=()=>{clock.getDelta();tick()})}
function updateLights(){const L=mode==='doll'?Math.min(dollLevel,3):levelOf(pl.feet);const cx=mode==='doll'?orbit.target.x:pl.x,cz=mode==='doll'?orbit.target.z:pl.z;
 const c=LAMPS.filter(l=>l.L===L||(mode==='doll'&&l.L<=L)).sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz));
 POOL.forEach((p,i)=>{const l=c[i];if(!l){p.intensity=0;return}p.position.set(l.x,l.y,l.z);p.intensity=(18+110*night)*(l.k||1)})}
function updateWhere(){let t;if(mode==='doll')t='Dollhouse · '+['Ground floor','First floor','Second floor','Whole house'][dollLevel];else{const L=levelOf(pl.feet),r=roomAt(L,pl.x,pl.z);t=r?['Ground','First','Second','Terrace'][L]+' · '+r.n:(pl.z>SITE.ymax+.2?'Road':'Garden')}$('where').textContent=t}

function note(t){const n=$('note');n.textContent=t;n.hidden=!t;clearTimeout(note.t);note.t=setTimeout(()=>{n.hidden=true},6000)}
const fetchJ=u=>fetch(ENV.base+u,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
function resolvePlan(){PLAN=HousePlan.resolve(BASE,SPEC,DOCS);RAW=new Map(BASE.map(o=>[o.id,o]));for(const d of DOCS){if(d.del)RAW.delete(d.id);else RAW.set(d.id,{...d})}}
const stamp=()=>{$('built').textContent='Built from the 2D plan · '+new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
function rebuild(){try{resolvePlan();clearMeshes();buildHouse();syncDesign();makeMeshes();rebuildFurniture();makeSpawn();applyVis();setHour(+$('hour').value);sel=null;helper.visible=false;if(editing)showPanel();stamp();note('Updated from the plan')}catch(e){console.error(e);note('Couldn’t build this version of the plan: '+e.message)}}
let rbT=null;const scheduleRebuild=()=>{clearTimeout(rbT);rbT=setTimeout(()=>{if(drag||saving){scheduleRebuild();return}rebuild()},500)};
$('dl').onclick=downloadModel;
try{
 await new Promise((res,rej)=>{if(window.HousePlan)return res();const s=document.createElement('script');s.src=ENV.base+'plan.js';s.onload=res;s.onerror=()=>rej(new Error('plan.js'));document.head.append(s)});
 [BASE,SPEC]=await Promise.all([fetchJ('base.json'),fetchJ('spec.json')]);
}catch(e){$('load').textContent='Couldn’t load the plan ('+e.message+'). Reload the page.';throw e}
if(window.__PLAN_DOCS)DOCS=window.__PLAN_DOCS;
let built=false,gotFirst;const first=new Promise(r=>gotFirst=r);setTimeout(()=>gotFirst(),8000);
(async()=>{try{db=await window.claude?.use?.('db')||null}catch{db=null}if(!db){gotFirst();return}
 try{const u=await window.claude?.use?.('user');own=u?await u.isOwner():false}catch{own=false}$('editBtn').hidden=!own;
 db.collection('items').onSnapshot(s=>{if(s.metadata?.fromCache)return;DOCS=s.docs.map(d=>({...d.data(),id:d.id}));if(!built)gotFirst();else scheduleRebuild()},()=>{gotFirst();note('Couldn’t load the latest plan changes.')})})();
(async()=>{try{const dl=await window.claude?.use?.('downloads');if(dl)$('dl').hidden=false}catch{}})();
if(!window.__PLAN_DOCS&&window.claude)await first;
resolvePlan();buildHouse();syncDesign();makeMeshes();built=true;makeSpawn();
pl.x=SPAWN[-1][0];pl.z=SPAWN[-1][1];
setFov();setHour(8.5);rebuildFurniture();setMode('walk');
camera.position.set(pl.x,pl.feet+5.3,pl.z);
$('load').remove();tick();stamp();
ENV.api={select,putItem,lights(t,L){pl.x=t[0];pl.z=t[2];pl.feet=LV[L];mode="walk";updateLights();mode="shot"},scene,camera,pl,setMode,setHour,renderer,stepWalk,keys,ROOMS,FIN,get design(){return design},get PLAN(){return PLAN},get RLIST(){return RLIST},rebuild,exportGLB,zip,getH,roomAt,get WALK(){return WALK},get FRONT(){return FRONT},shot(p,t,f){mode='shot';orbit.enabled=false;camera.position.set(...p);camera.lookAt(...t);camera.fov=f;camera.updateProjectionMatrix();applyVis()}};
}

return ENV}
