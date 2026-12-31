// Free-roam walk. All bounced light, sky and lamp light was calculated in Blender and is stored in lm_*.webp (large surfaces)
// and in the corners of fine pieces. Only the sun disc is drawn live, through an exact shadow map. Metres; the plan is in feet.
import * as THREE from 'three';
import {readRoom} from './room.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {VIEWS,START} from './places.js';
const F=.3048,$=id=>document.getElementById(id),Q=new URLSearchParams(location.search),coarse=matchMedia('(pointer:coarse)').matches,LOW=coarse||Q.has('low'),V3=THREE.Vector3;
const canvas=$('c');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){$('msg').textContent='This browser can’t show 3D. Open the page in Chrome, Edge or Safari.';throw e}
renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.info.autoReset=false;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(70,1,.05,300);camera.rotation.order='YXZ';scene.matrixWorldAutoUpdate=false;

// ---------- sun ----------
const EL=24*Math.PI/180,az=new V3(-.62,0,1).normalize(),SUN=new V3(az.x*Math.cos(EL),Math.sin(EL),az.z*Math.cos(EL)),SUNC=new V3(1,.8,.56).multiplyScalar(14);
const U={uSun:{value:SUN},uSunC:{value:SUNC},uS0:{value:null},uS1:{value:null},uS2:{value:null},uM0:{value:new THREE.Matrix4()},uM1:{value:new THREE.Matrix4()},uE:{value:new THREE.Vector4()},uJ:{value:0},uSR:{value:new V3()},uSU:{value:new V3()},uMax:{value:new V3(3,3,3)},uSoft:{value:1},uSky:{value:new V3(1,1,1)},uLA:{value:null},uLB:{value:null}};
const SHADOW=`
uniform sampler2D uS0,uS1,uS2;uniform mat4 uM0,uM1;uniform vec4 uE;uniform float uJ,uSoft;uniform vec3 uSun,uSunC,uSR,uSU; // uE: metres across near map, metres across far map, depth range, -
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float sunVis(vec3 p,vec3 n){
 float nl=dot(n,uSun);if(nl<=0.)return 0.;
 vec3 q=(uM0*vec4(p+n*.014,1.)).xyz;vec2 e=abs(q.xy-.5);float a=6.2832*fract(ign(gl_FragCoord.xy)+uJ*.61803);
 if(max(e.x,e.y)>.495){q=(uM1*vec4(p+n*.05,1.)).xyz;e=abs(q.xy-.5);if(max(e.x,e.y)>.498)return 1.;float s=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.),t=a+float(i)*2.39996;s+=step(q.z-.0006,texture2D(uS1,q.xy+vec2(cos(t),sin(t))*r*.05/uE.y).r);}return s/6.;}
 float z=q.z-.006/uE.z,b=0.,c=0.;vec2 gr=clamp(vec2(dot(n,uSR),dot(n,uSU))/max(nl,.12),-4.,4.);
 for(int i=0;i<SN;i++){float r=sqrt((float(i)+.5)/float(SN)),t=a+float(i)*2.39996;vec2 o=vec2(cos(t),sin(t))*r*.075;float d=texture2D(uS0,q.xy+o/uE.x).r;if(d<z+(dot(gr,o)-.004*length(gr))/uE.z){b+=d;c+=1.;}}
 float w=c>0.?clamp((z-b/c)*uE.z*.0079,.0045,.075):.0045,s=0.;w=mix(.0045,w,uSoft);
 for(int i=0;i<PN;i++){float r=sqrt((float(i)+.5)/float(PN)),t=a+float(i)*2.39996+1.;vec2 m=vec2(cos(t),sin(t))*r*w,o=q.xy+m/uE.x;float zz=z+(dot(gr,m)-.004*length(gr))/uE.z;s+=step(zz,texture2D(uS0,o).r)*(.54+.46*step(zz,texture2D(uS2,o).r));}
 return s/float(PN);}
`;
const DEF=()=>`#define SN ${LOW?4:8}\n#define PN ${LOW?8:14}\n`;

// ---------- loading ----------
let total=1,got=0;const bar=$('bar').firstElementChild;const SZ={};
async function bytes(u){const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);if(!r.body){return r.arrayBuffer()}const rd=r.body.getReader(),p=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);n+=value.length;got+=value.length;bar.style.width=Math.min(100,got/total*100)+'%'}const o=new Uint8Array(n);let k=0;for(const x of p){o.set(x,k);k+=x.length}return o.buffer}
const ANI=Math.min(LOW?4:12,renderer.capabilities.getMaxAnisotropy());
const texs={};
// every surface picture sits in one .glb container, so the page asks for a handful of files
let PACK=null;const pack=u=>(PACK??=bytes('tex.glb').then(b=>{const v=new DataView(b),n=v.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),m={};for(const i of j.images){const w=j.bufferViews[i.bufferView];m[i.name]=new Uint8Array(b,28+n+w.byteOffset,w.byteLength)}return m})).then(m=>m[u.slice(4,-5)]);
function tex(u,{srgb=false,repeat=true}={}){return texs[u]??=(async()=>{const im=await createImageBitmap(new Blob([await(/^tex\//.test(u)?pack(u):bytes(u))]),{premultiplyAlpha:'none',colorSpaceConversion:'none',...(LOW&&/tex\//.test(u)?(z=>({resizeWidth:z,resizeHeight:z}))(/_(n|r|nor|rough)\.webp$/.test(u)?256:512):{})});const t=new THREE.Texture(im);t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;t.needsUpdate=true;return t})()}

// ---------- reflections: the lit house itself, seen from the middle of each space, fitted to its walls ----------
const f3=a=>new V3(...a).multiplyScalar(F),PROBES={
 hall:{pos:[33.4,6.4,31.2],min:[25.75,1.5,22.4],max:[40.8,22.1,38.5]},void:{pos:[34,16,31.5],min:[25.75,1.5,22.4],max:[40.8,22.1,38.5]},
 dine:{pos:[18.6,6.6,29.4],min:[13.4,1.5,21.2],max:[25.3,11.5,38.4]},pass:{pos:[27.5,6.6,20.2],min:[13,1.5,17.6],max:[41,11.4,24]},
 up:{pos:[28.4,17.4,20.4],min:[24.6,12,16],max:[41,22,24.5]},out:{pos:[30,9,44.6]},road:{pos:[17,7,54]}};
for(const p of Object.values(PROBES)){p.pos=f3(p.pos);p.box=!!p.min;p.min=f3(p.min||[0,0,0]);p.max=f3(p.max||[1,1,1])}
const lum='vec3(.3,.59,.11)';
// mode: map (light map), vert (light in corners), env (light from the reflection picture: fan, plants), none (glass)
function lit(mat,mode,zone,o={}){const pr=PROBES[zone];mat.userData.zone=zone;
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uLM:o.b?U.uLB:U.uLA,uPP:{value:pr.pos},uP0:{value:pr.min},uP1:{value:pr.max},uTr:{value:o.tr||new V3()}});
  s.vertexShader=(mode==='map'?'attribute vec2 lmuv;varying vec2 vLm;':mode==='vert'?'attribute vec4 lit;varying vec3 vL;':'')+(o.inst?'varying float vAo;':'')+'varying vec3 vWP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+
   (o.inst?'vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vAo='+(o.ao||'1.')+';':'vWP=(modelMatrix*vec4(transformed,1.)).xyz;')+(mode==='map'?'vLm=lmuv;':mode==='vert'?'vL=lit.rgb;':''));
  let f=DEF()+(mode==='map'?'varying vec2 vLm;uniform sampler2D uLM;':mode==='vert'?'varying vec3 vL;':'')+(o.inst?'varying float vAo;':'')+'varying vec3 vWP;uniform vec3 uMax;uniform vec3 uPP,uP0,uP1,uTr;\n'+SHADOW+s.fragmentShader;
  let env=THREE.ShaderChunk.envmap_physical_pars_fragment;
  if(pr.box)env=env.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );','reflectVec = inverseTransformDirection( reflectVec, viewMatrix );{vec3 a=(uP1-vWP)/reflectVec,b=(uP0-vWP)/reflectVec,c=max(a,b);float d=max(min(min(c.x,c.y),c.z),0.);reflectVec=normalize(vWP+reflectVec*d-uPP);}');
  f=f.replace('#include <envmap_physical_pars_fragment>',env);
  const base=mode==='map'?'texture2D(uLM,vLm).rgb*uMax':mode==='vert'?'vL*vL*uMax':mode==='env'?'textureCubeUV(envMap,wn,1.).rgb*'+(o.inst?'vAo':'1.'):'vec3(0.)';
  f=f.replace('#include <lights_fragment_maps>',`
   vec3 wn=inverseTransformDirection(geometryNormal,viewMatrix),w0=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
   ${mode==='env'?`
   #if defined(USE_ENVMAP)
   vec3 lmL=${base};
   #else
   vec3 lmL=vec3(.3);
   #endif`:`vec3 lmL=${base};`}
   #if defined(USE_ENVMAP)
    vec3 e0=textureCubeUV(envMap,w0,1.).rgb;
    ${mode==='map'||mode==='vert'?`
    #ifdef USE_NORMALMAP
     vec3 e1=textureCubeUV(envMap,wn,1.).rgb;float rr=dot(e1,${lum})/max(dot(e0,${lum}),1e-3);lmL*=clamp(rr*rr,.45,1.8);
    #endif`:''}
   #endif
   irradiance+=lmL*PI;
   ${mode==='none'?'':`float sv=sunVis(vWP,w0);if(sv>0.){IncidentLight sl;sl.color=uSunC*sv;sl.direction=normalize((viewMatrix*vec4(uSun,0.)).xyz);sl.visible=true;RE_Direct(sl,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}`}
   ${o.tr?'{float bk=sunVis(vWP,-w0);reflectedLight.directDiffuse+=uTr*uSunC*bk*max(0.,-dot(wn,uSun))*RECIPROCAL_PI;}':''}
   #if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
    float oc=${mode==='none'||mode==='env'?'1.':`clamp(dot(lmL,${lum})/max(dot(e0,${lum}),1e-3),0.,1.5)`};oc=mix(oc,.9,metalnessFactor);
    radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*mix(min(1.,oc*3.),oc,smoothstep(.05,.45,material.roughness));
   #endif`);
  if(o.tile)f=f.replace('#include <map_fragment>',TILE(...o.tile));
  s.fragmentShader=f};
 mat.customProgramCacheKey=()=>[mode,pr.box,!!o.tr,!!o.inst,o.ao,JSON.stringify(o.tile||0)].join();return mat}
// floor slabs: thin joints, and another part of the stone picture on every slab
const TILE=([w,h,off,joint],m)=>`
 vec2 tm=vMapUv*${m.toFixed(3)},sz=vec2(${(w*F).toFixed(4)},${(h*F).toFixed(4)}),tq=tm/sz;tq.x+=floor(tq.y)*${off.toFixed(2)};vec2 id=floor(tq),fr=fract(tq);
 vec2 rn=fract(sin(vec2(dot(id,vec2(12.98,78.23)),dot(id,vec2(39.34,11.13))))*43758.5);vec4 tc=textureGrad(map,vMapUv+rn*3.7,dFdx(vMapUv),dFdy(vMapUv));
 vec2 e_=min(fr,1.-fr)*sz;float ed=min(e_.x,e_.y),aw=fwidth(ed)+1e-5;float jn=(1.-smoothstep(${(joint/2).toFixed(4)}-aw*.5,${(joint/2).toFixed(4)}+aw,ed))*clamp(${joint.toFixed(4)}/aw,0.,1.);
 tc.rgb*=.93+.14*rn.x;tc.rgb=mix(tc.rgb,tc.rgb*.45,jn);diffuseColor*=tc;`;

// ---------- build ----------
let world,FAN=new THREE.Group(),META;
async function material(m,g){const r=m.r,al=r.alpha,o={};
 const mat=new THREE.MeshStandardMaterial({roughness:r.rough??.8,metalness:r.metal||0});mat.color.setRGB(...(r.c||[1,1,1]),THREE.LinearSRGBColorSpace);mat.vertexColors=!!g.attributes.color;
 const T=async(u,s)=>tex('tex/'+u+'.webp',{srgb:!!s});
 if(r.set){const[d,n,q]=await Promise.all([T(r.set+'_diff',1),r.nor?T(r.set+'_nor'):null,META.rough[r.set]?T(r.set+'_rough'):null]);const c=(t,k)=>{if(!t)return null;const x=t.clone();x.repeat.setScalar(1/r.m);x.needsUpdate=true;return x};mat.map=c(d);if(n){mat.normalMap=c(n);mat.normalScale.setScalar(r.nor)}if(q){mat.roughnessMap=c(q);mat.roughness=Math.min(1.6,r.rough/META.rough[r.set])}if(r.tile)o.tile=[r.tile,r.m]}
 else if(r.img){const[d,n,q]=await Promise.all([T(r.img,1),r.n?T(r.n):null,r.r?T(r.r):null]);mat.map=d;if(n)mat.normalMap=n;if(q){mat.roughnessMap=q;if(/metal|arm/.test(r.r)){mat.metalnessMap=q;mat.metalness=1}}if(al){mat.alphaTest=.45;mat.side=THREE.DoubleSide}}
 if(/leaf|frond|grass|^cfffffft/.test(r.k)||/leaves|shrub|fern|calathea|pachira|searsia|plant/.test(r.img||'')){mat.side=THREE.DoubleSide;const c=(r.c||[1,1,1]);o.tr=r.img?new V3(.10,.16,.03):new V3(c[0]*1.1,c[1]*1.2,c[2]*.5)}
 if(r.em){mat.emissive.setRGB(...r.em,THREE.LinearSRGBColorSpace);if(r.eimg)mat.emissiveMap=await T(r.eimg,1)}
 return[mat,o]}
let MAXV=3;const casters=[];
// ---------- the pantry under the stair: two leaves a visitor opens and shuts ----------
const DO={open:false,t:0,turn:{L:105,R:-88},g:{},wall:[36.47,10.06,36.47,12.92,.05,.5,7]};
for(const[k,z]of[['L',12.92],['R',10.06]]){const g=DO.g[k]=new THREE.Group();g.position.set(36.475*F,0,z*F);g.updateMatrixWorld(true);scene.add(g)}
const atPantry=()=>pl.feet<1.4&&pl.x>32.8&&pl.z<19&&Math.hypot(pl.x-36.5,pl.z-11.5)<8,inPan=c=>c.pan&&!DO.open;
function pantry(o){DO.open=o;const i=world.walls.indexOf(DO.wall);if(o&&i>=0)world.walls.splice(i,1);if(!o&&i<0)world.walls.push(DO.wall);planF=-1}
function pantryStep(dt){const b=$('act'),n=!!world&&DO.g.L.children.length>0&&atPantry();if(b.hidden===n)b.hidden=!n;const x=DO.open?'Close pantry':'Open pantry';if(b.textContent!==x)b.textContent=x;const to=DO.open?1:0;if(DO.t===to)return false;DO.t=to>DO.t?Math.min(1,DO.t+dt/1.1):Math.max(0,DO.t-dt/1.1);const s=DO.t*DO.t*(3-2*DO.t);for(const k in DO.g){DO.g[k].rotation.y=DO.turn[k]*s*Math.PI/180;DO.g[k].updateMatrixWorld(true)}return true}
const RC_=new THREE.Raycaster();RC_.far=14*F;function tapDoor(d){if(!atPantry())return false;RC_.set(camera.position,d);if(!RC_.intersectObjects([...DO.g.L.children,...DO.g.R.children],false).length)return false;pantry(!DO.open);return true}
function depthMat(m){return m.alphaTest?new THREE.MeshBasicMaterial({map:m.map,alphaTest:.45,side:THREE.DoubleSide}):DM}
const DM=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
async function boot(){
 const[J,W,R,sz]=await Promise.all(['meta.json','walkmap.json','reach.json','sizes.json'].map(u=>fetch(u).then(r=>r.json())));META=J;MAXV=J.maxv;U.uMax.value.setScalar(MAXV);
 const lm=t=>`lm_${t}${LOW?'_s':''}.webp`;total=Object.entries(sz).filter(([k])=>!/^lm_/.test(k)||k===lm('A')||k===lm('B')).reduce((a,[,v])=>a+v,0);
 const LT=async(u,n)=>{const t=await tex(n,{srgb:true,repeat:false});t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.anisotropy=1;U[u].value=t};
 const[glb,skyT]=await Promise.all([bytes('room.glb'),tex('sky.webp',{srgb:true,repeat:true}),LT('uLA',lm('A')),LT('uLB',lm('B'))]);
 const nodes=await readRoom(glb);FAN.position.set(35*F,0,28.6*F);const mats={};
 await Promise.all(nodes.map(async o=>{const m=J.g[+o.name.slice(1)],a=o.geometry.attributes,geo=o.geometry;
  if(m.t==='OCC'){o.material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});o.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb*vColor.rgb;')};scene.add(o);casters.push([o,0]);return} // also drawn, dim, so hairline joints don't show the sky
  if(a.uv1){geo.setAttribute('lmuv',a.uv1);geo.deleteAttribute('uv1')}if(a._lit){geo.setAttribute('lit',a._lit);geo.deleteAttribute('_lit')}
  if(m.t==='G'){const x=new THREE.MeshStandardMaterial({color:0x0a100f,roughness:.03,transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide});o.material=lit(x,'none','out');o.renderOrder=4;scene.add(o);return}
  if(m.t==='S'){const x=new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(.42,.39,.335,THREE.LinearSRGBColorSpace),roughness:1,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});lit(x,'env','hall',{tr:new V3(.42,.38,.31)});const b=x.onBeforeCompile;x.onBeforeCompile=s=>{b(s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{float k=max(abs(dot(normal,normalize(vViewPosition))),.12);diffuseColor.a=1.-pow(.56,1./k);}\n#include <opaque_fragment>')};o.material=x;o.renderOrder=3;scene.add(o);casters.push([o,1]);return}
  const[mat,opt]=await material(m,geo);
  if(m.t==='P'){{const q=a.position,f=new Float32Array(q.count*3);for(let i=0;i<q.count;i++){f[i*3]=q.getX(i);f[i*3+1]=q.getY(i);f[i*3+2]=q.getZ(i)}geo.setAttribute('position',new THREE.BufferAttribute(f,3))}geo.applyMatrix4(o.matrixWorld); // packed positions stop at 1 m, so unpack before scaling
   const L=J.inst[m.n],im=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((x,i)=>im.setMatrixAt(i,new THREE.Matrix4().fromArray(x)));opt.inst=1;opt.ao=/clump|small/.test(m.n)?'mix(.16,1.,smoothstep(.35,1.05,length(position)))*mix(.7,1.,smoothstep(-.6,.8,position.y))':'mix(.45,1.,smoothstep(0.,.7,position.y))';
   lit(mat,'env','out',opt);im.frustumCulled=false;scene.add(im);casters.push([im,0]);return}
  o.material=lit(mat,m.t==='A'||m.t==='B'?'map':m.t==='FAN'?'env':'vert',m.t==='FAN'||m.t==='L'?'void':m.z,{...opt,b:m.t==='B'});
  const pd=/^dt:pd([LR])/.exec(m.r.k||'');if(pd){o.updateMatrixWorld(true);DO.g[pd[1]].attach(o);return}
  if(m.t==='FAN'){FAN.userData.has=1;FAN.updateMatrixWorld(true);FAN.attach(o)}else{scene.add(o);if(m.t!=='L')casters.push([o,0])}}));
 scene.add(FAN);const sk=new THREE.Mesh(new THREE.SphereGeometry(200,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:skyT},uSky:U.uSky},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}',
  // Blender's round picture: centre looks along +y (three -z), u grows to the right
  fragmentShader:'varying vec3 d;uniform sampler2D t;uniform vec3 uSky;void main(){vec3 v=normalize(d);vec2 q=vec2(.5+atan(v.x,-v.z)/6.28318,.5-asin(max(v.y,.004))/3.14159);gl_FragColor=vec4(textureLod(t,q,0.).rgb*8.*uSky,1.);}'}));sk.frustumCulled=false;sk.renderOrder=-1;scene.add(sk);
 $('msg').textContent='Setting the scene';await new Promise(r=>setTimeout(r,30));
 scene.updateMatrixWorld(true);for(const[o]of casters)if(!o.parent)o.updateMatrixWorld(true);
 shadows();world=W;grid(R);pantry(false);probes();probes();resize();place(START);
 for(const i of['places','plan','map','joy','nav'])$(i).hidden=false;hint();drawPlan();requestAnimationFrame(frame);
 $('load').style.opacity=0;setTimeout(()=>$('load').remove(),900);
 window.__walk={keys,sim:motion,spots:()=>[...G.values()],DO,pantry,step:pantryStep,walkTo,mv(b){moving=b},reset(){accN=0},THREE,scene,camera,pl,U,renderer,PROBES,post,draw,get N(){return accN},still,FAN,expo:()=>ex,H,show,setHour,eyes(x,z,f){const k=zoneAt(x,z,f);ex=EXP[k]*DUSK*(k==='out'||k==='balcony'?FRONT:1)}};document.documentElement.dataset.ready=1}

// ---------- sun shadow maps, drawn once ----------
let SC=null;function shadows(){const sc=SC?.sc||new THREE.Scene();sc.matrixWorldAutoUpdate=false;const L=SC?.L||casters.map(([o,s])=>{const c=o.isInstancedMesh?Object.assign(new THREE.InstancedMesh(o.geometry,depthMat(o.material),o.count),{instanceMatrix:o.instanceMatrix}):new THREE.Mesh(o.geometry,depthMat(o.material));c.matrixWorld.copy(o.matrixWorld);c.frustumCulled=false;c.userData.s=s;sc.add(c);return c});SC??={sc,L,rt:{}};
 const up=new V3(0,1,0),mk=(lo,hi,res,sheer,un,um,ei)=>{const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),c=f3(lo).add(f3(hi)).multiplyScalar(.5);cam.position.copy(c).addScaledVector(SUN,45);cam.up.copy(up);cam.lookAt(c);cam.updateMatrixWorld(true);const inv=cam.matrixWorld.clone().invert();let h=0;
  for(let i=0;i<8;i++){const v=f3([i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]]).applyMatrix4(inv);h=Math.max(h,Math.abs(v.x),Math.abs(v.y))}
  Object.assign(cam,{left:-h,right:h,top:h,bottom:-h,near:0,far:90});cam.updateProjectionMatrix();
  const rt=SC.rt[un]??=new THREE.WebGLRenderTarget(res,res,{format:THREE.RedFormat,type:THREE.UnsignedByteType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(res,res,THREE.UnsignedIntType)});rt.depthTexture.minFilter=rt.depthTexture.magFilter=THREE.NearestFilter;
  for(const o of L)o.visible=(o.userData.s===1)===sheer;renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cam);renderer.setRenderTarget(null);U[un].value=rt.depthTexture;
  if(um)U[um].value.makeTranslation(.5,.5,.5).multiply(new THREE.Matrix4().makeScale(.5,.5,.5)).multiply(cam.projectionMatrix).multiply(inv);if(ei===0){U.uSR.value.setFromMatrixColumn(cam.matrixWorld,0);U.uSU.value.setFromMatrixColumn(cam.matrixWorld,1)}if(ei!=null)U.uE.value.setComponent(ei,2*h);U.uE.value.z=90};
 const lo=[19,0,16],hi=[45,24,47],n=Math.min(LOW?2048:4096,renderer.capabilities.maxTextureSize);mk(lo,hi,n,false,'uS0','uM0',0);mk(lo,hi,LOW?1024:2048,true,'uS2');mk([-14,0,-10],[62,40,78],LOW?1024:2048,false,'uS1','uM1',1);
 }

const pm=new THREE.PMREMGenerator(renderer);
function probes(){const cube=new THREE.WebGLCubeRenderTarget(LOW?128:256,{type:THREE.HalfFloatType,generateMipmaps:false}),cc=new THREE.CubeCamera(.05,300,cube);FAN.visible=false;const old=[];
 for(const p of Object.values(PROBES)){cc.position.copy(p.pos);cc.updateMatrixWorld(true);cc.update(renderer,scene);old.push(p.rt);p.rt=pm.fromCubemap(cube.texture)}
 scene.traverse(o=>{const z=o.isMesh&&o.material.userData.zone;if(z){const first=!o.material.envMap;o.material.envMap=PROBES[z].rt.texture;if(first)o.material.needsUpdate=true}});old.forEach(r=>r?.dispose());cube.dispose();FAN.visible=true}

// ---------- picture: scene, sun rays, averaging while still, glow, film colours ----------
const post={ray:Number(Q.get('ray')??5),bloom:Number(Q.get('bloom')??.16),sat:1.08,con:1.13};
let ratio=Math.min(devicePixelRatio||1,LOW?1.5:2)*Number(Q.get('scale')||1),R0,RR,RA,RB,bloom,W0,H0;
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',quad=(u,f,def='')=>new FullScreenQuad(new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:def+'varying vec2 v;\n'+f,depthTest:false,depthWrite:false}));
// light in the slightly hazy air, stepped through the sun's shadow map
const QR=quad({...U,tD:{value:null},uIP:{value:new THREE.Matrix4()},uC:{value:new V3()},uK:{value:1}},SHADOW+`uniform sampler2D tD;uniform mat4 uIP;uniform vec3 uC;uniform float uK;
 void main(){float d=texture2D(tD,v).r;vec4 h=uIP*vec4(vec3(v,d)*2.-1.,1.);vec3 p=h.xyz/h.w,r=p-uC;float L=length(r);r/=L;L=min(L,16.);float j=fract(ign(gl_FragCoord.xy)+uJ*.61803),s=0.,dt=L/float(RN);
  for(int i=0;i<RN;i++){vec3 q=(uM0*vec4(uC+r*dt*(float(i)+j),1.)).xyz;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)<.495)s+=step(q.z,texture2D(uS0,q.xy).r)*(.54+.46*step(q.z,texture2D(uS2,q.xy).r))*step(0.,uC.y);}
  float c=dot(r,uSun),g=.62,ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.0796;gl_FragColor=vec4(uSunC*s*dt*ph*.03*uK,1.);}`,DEF()+`#define RN ${LOW?18:36}\n`);
// each picture is blended with the ones before it, moved to where the camera is now: calm while walking, exact while still
const QC=quad({tC:{value:null},tR:{value:null},tP:{value:null},tD:{value:null},uIP:{value:new THREE.Matrix4()},uPV:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()},p1:{value:new THREE.Vector2()},w:{value:1},mv:{value:0}},`uniform sampler2D tC,tR,tP,tD;uniform mat4 uIP,uPV;uniform vec2 px,p1;uniform float w,mv;
 vec3 S(vec2 o){vec3 c=min(texture2D(tC,v+o*p1).rgb,vec3(40.));return c/(1.+max(c.r,max(c.g,c.b)));}
 void main(){vec3 r=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)r+=texture2D(tR,v+vec2(i,j)*px).rgb;r/=9.;vec3 c=min(texture2D(tC,v).rgb,vec3(40.))+r;
  if(w<1.){vec2 u=v;vec3 h;if(mv>.5){float d=1.;vec3 m=vec3(0.),q=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 o=vec2(i,j);d=min(d,texture2D(tD,v+o*p1).r);vec3 k=S(o*1.5);m+=k;q+=k*k;}
    vec4 a=uIP*vec4(vec3(v,d)*2.-1.,1.);a=uPV*vec4(a.xyz/a.w,1.);u=a.xy/a.w*.5+.5;h=texture2D(tP,u).rgb-r;m/=9.;q=sqrt(max(q/9.-m*m,0.))*1.6+.004;h=max(h,0.);h/=1.+max(h.r,max(h.g,h.b));h=clamp(h,m-q,m+q);h=clamp(h,0.,.985);h/=max(1.-max(h.r,max(h.g,h.b)),.012);h+=r;}
   else h=texture2D(tP,v).rgb;
   if(u==clamp(u,0.,1.)){float k=mv>.5?1.:0.;vec3 a=c/(1.+k*c),b=h/(1.+k*h);a=mix(b,a,w);c=a/max(1.-k*a,.012);}}
  gl_FragColor=vec4(c,1.);}`);
const QO=new FullScreenQuad(new THREE.RawShaderMaterial({uniforms:{t:{value:null},toneMappingExposure:{value:2},g:{value:new THREE.Vector3()},px:{value:new THREE.Vector2()}},vertexShader:'precision highp float;attribute vec3 position;attribute vec2 uv;varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec3 g;uniform vec2 px;
 #include <tonemapping_pars_fragment>
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+g.x)*43758.5453);}
 vec3 T(vec2 o){return texture2D(t,v+o*px).rgb;}
 void main(){vec3 c=T(vec2(0.)),b=(T(vec2(1,0))+T(vec2(-1,0))+T(vec2(0,1))+T(vec2(0,-1)))*.25;vec3 hi=c/(1.+c),lo=b/(1.+b);vec3 s=max(hi+(hi-lo)*.35,0.);s=min(s,.985);c=s/(1.-s);
  vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=AgXToneMapping(c);c=pow(max(c,0.),vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,g.y);c=clamp((c-.5)*g.z+.5,0.,1.);c=mix(c*vec3(.985,1.,1.02),c*vec3(1.015,1.,.975),dot(c,vec3(.333)));
  c+=(h(gl_FragCoord.xy)-.5)*.013;gl_FragColor=vec4(c,1.);}`,depthTest:false,depthWrite:false}));
function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);W0=canvas.width;H0=canvas.height;camera.aspect=w/h;const hf=THREE.MathUtils.degToRad(w>h?88:62);camera.fov=Math.min(78,THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(hf/2)/camera.aspect)));
 for(const r of[R0,RR,RA,RB])r?.dispose();const o={type:THREE.HalfFloatType,depthBuffer:false};R0=new THREE.WebGLRenderTarget(W0,H0,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(W0,H0,THREE.UnsignedIntType)});RR=new THREE.WebGLRenderTarget(Math.ceil(W0/3),Math.ceil(H0/3),o);RA=new THREE.WebGLRenderTarget(W0,H0,o);RB=new THREE.WebGLRenderTarget(W0,H0,o);RA.texture.minFilter=RA.texture.magFilter=RB.texture.minFilter=RB.texture.magFilter=THREE.LinearFilter;RC?.dispose();RC=new THREE.WebGLRenderTarget(W0,H0,o);
 bloom?.dispose();bloom=new UnrealBloomPass(new THREE.Vector2(W0,H0),post.bloom,.6,2.2);bloom.setSize(W0,H0);accN=0}
let RC=null,accN=0,ex=2,moving=false,jf=0;const PV=new THREE.Matrix4(),IP=new THREE.Matrix4();const QB=quad({t:{value:null}},'uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}');
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const lastV=new Float32Array(5);
function draw(){accN=Math.min(accN+1,LOW?24:64);const n=accN;jf=(jf+1)%64;U.uJ.value=jf;
 if(!Q.has('nojit'))camera.setViewOffset(W0,H0,halton(jf+1,2)-.5,halton(jf+1,3)-.5,W0,H0);else camera.clearViewOffset();camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 renderer.setRenderTarget(R0);renderer.clear();renderer.render(scene,camera);
 const u=QR.material.uniforms;u.tD.value=R0.depthTexture;IP.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse).invert();u.uIP.value.copy(IP);u.uC.value.copy(camera.position);{const z=camera.position.z/F;const c=camera.position,s1=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a))),bed=s1(c.y/F,13.5,15)*s1(-c.y/F,-22.5,-21.5)*s1(-c.x/F,-25.7,-24.7)*s1(z,28,29.5)*s1(-z,-43.8,-43.3); // first-floor front bedroom: hardly any haze, or its three slim windows wash out
  u.uK.value=post.ray*(1-.78*s1(z,39.2,41.4)*(1-bed))*(1-.95*bed);}renderer.setRenderTarget(RR);QR.render(renderer);
 const c=QC.material.uniforms;c.tC.value=R0.texture;c.tR.value=RR.texture;c.tP.value=RB.texture;c.px.value.set(1.4/RR.width,1.4/RR.height);c.tD.value=R0.depthTexture;c.p1.value.set(1/W0,1/H0);c.uIP.value.copy(IP);c.uPV.value.copy(PV);c.mv.value=moving?1:0;c.w.value=moving&&n>1?Math.max(.11,1/n):1/n;renderer.setRenderTarget(RA);QC.render(renderer);[RA,RB]=[RB,RA];camera.clearViewOffset();camera.updateProjectionMatrix();PV.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
 QB.material.uniforms.t.value=RB.texture;renderer.setRenderTarget(RC);QB.render(renderer);if(post.bloom){bloom.strength=post.bloom;bloom.threshold=2.2/ex;bloom.render(renderer,null,RC,0,false)}
 const o=QO.material.uniforms;o.t.value=RC.texture;o.px.value.set(1/W0,1/H0);o.toneMappingExposure.value=ex;o.g.value.set(n>=64?0:Math.random(),post.sat,post.con);renderer.setRenderTarget(null);QO.render(renderer)}
addEventListener('resize',()=>world&&resize());
const still=n=>{accN=0;for(let i=0;i<n;i++)draw()};

// ---------- eyes: brighter indoors, darker towards the garden ----------
const EXP={hall:1.5,void:1.45,dine:.95,pass:1.7,up:1.25,stair:1.9,pantry:1.6,balcony:1.5,bed:1.7,bed1:2.3,bath:1.3,out:.85,puja:1.05};
function zoneAt(x,z,f){if(f>11&&z>39.2)return'balcony';if(f<1.4&&x>32.8&&x<36.4&&z>9.8&&z<13)return'pantry';if(x<12.6||x>41.6||z<5||z>40.5)return'out';if(f>2&&x>32.7&&x<41&&z<19)return'stair';if(f<3&&z<18.4&&x<32.6||f>11&&(x<25.4||x<32.6&&z<20.9))return x>27.3&&z<14.2||f>11&&x<16.2&&z>21&&z<28.2?'bath':f>11&&z<19?'bed1':'bed';if(f<1.4&&z<9.6&&x>32.8)return'bath';if(f>9)return x>25.2&&z>24.4?'void':'up';if(f<1.6&&x>25.4&&x<30&&z>16.6&&z<22.4)return'puja';return x<=25.2&&z>18.6?'dine':z<22.4?'pass':'hall'}

// ---------- walking ----------
const pl={x:30,z:36,feet:1.5,yaw:0,pitch:0},keys={},joy={x:0,y:0,id:null},EYE=5.25;
const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
function surf(s,x,z){if(s.ramp){const[A,B,C]=s.ramp,u=[B[0]-A[0],B[1]-A[1]],v=[C[0]-A[0],C[1]-A[1]],d=[x-A[0],z-A[1]],a=(d[0]*u[0]+d[1]*u[1])/(u[0]**2+u[1]**2),b=(d[0]*v[0]+d[1]*v[1])/(v[0]**2+v[1]**2);return a<0||a>1||b<0||b>1?null:s.hA+(s.hB-s.hA)*b}if(!inP(x,z,s.poly))return null;for(const h of s.holes)if(x>h[0]&&x<h[2]&&z>h[1]&&z<h[3])return null;return s.y}
function top1(x,z,f){let b=0;for(const s of world.walk){const h=surf(s,x,z);if(h!=null&&h<=f+1.75&&h>b)b=h}return b}
// floor pieces can meet with a hairline between them (a stair's last step and the floor): never fall through one
function getH(x,z,f){let b=top1(x,z,f);if(f-b>1.6)for(const[i,j]of[[.2,0],[-.2,0],[0,.2],[0,-.2]])b=Math.max(b,top1(x+i,z+j,f));return b}
function block(){for(let it=0;it<3;it++)for(const[ax,az,bx,bz,r,y0,y1]of world.walls){if(y1<pl.feet+.45||y0>pl.feet+5.8)continue;const ex=bx-ax,ez=bz-az,l=ex*ex+ez*ez||1;let t=((pl.x-ax)*ex+(pl.z-az)*ez)/l;t=t<0?0:t>1?1:t;let dx=pl.x-ax-ex*t,dz=pl.z-az-ez*t;const d=Math.hypot(dx,dz),m=r+.7;if(d<m){if(d<1e-5){dx=-ez;dz=ex}const q=Math.hypot(dx,dz)||1;pl.x=ax+ex*t+dx/q*m;pl.z=az+ez*t+dz/q*m}}}
// spots a visitor can stand on, half a foot apart: used to walk to a clicked point around the furniture
const G=new Map(),lv=h=>h>9?1:h>1.7?2:0,gk=(x,z,u)=>Math.round(x*2)*1000+Math.round(z*2)+u*1e6;
function grid(R){for(const[x,z,h]of R){const k=gk(x,z,lv(h));G.set(k,{x,h,z,k,n:[],pan:x>32.8&&x<36.6&&z<13&&z>9.8&&h<1})}for(const c of G.values())for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(i||j)for(const u of[0,1,2]){const o=G.get(gk(c.x+i/2,c.z+j/2,u));if(o&&Math.abs(o.h-c.h)<1.6)c.n.push(o)}}
function near(x,z,h){let b=null,d=1e9;for(const c of G.values()){if(inPan(c))continue;const e=(c.x-x)**2+(c.z-z)**2+((c.h-h)*1.5)**2;if(e<d){d=e;b=c}}return b&&d<9?b:null}
function route(a,b){const D=new Map([[a,0]]),P=new Map(),open=[[0,a]],ho=c=>Math.hypot(c.x-b.x,c.z-b.z,c.h-b.h);while(open.length){let i=0;for(let j=1;j<open.length;j++)if(open[j][0]<open[i][0])i=j;const[,c]=open.splice(i,1)[0];if(c===b)break;for(const n of c.n){if(inPan(n))continue;const g=D.get(c)+Math.hypot(n.x-c.x,n.z-c.z)*(n.n.length<7?1.6:1);if(g<(D.get(n)??1e9)){D.set(n,g);P.set(n,c);open.push([g+ho(n),n])}}}if(!P.has(b)&&a!==b)return null;const r=[b];let c=b;while((c=P.get(c)))r.unshift(c);
 const o=[r[0]];let i=0;while(i<r.length-1){let j=Math.min(r.length-1,i+14);for(;j>i+1;j--){let ok=true;const n=Math.ceil(Math.hypot(r[j].x-r[i].x,r[j].z-r[i].z)*3);for(let k=1;k<n&&ok;k++){const t=k/n,q=[r[i].x+(r[j].x-r[i].x)*t,r[i].z+(r[j].z-r[i].z)*t];ok=G.has(gk(q[0],q[1],lv(r[i].h)))&&Math.abs(r[j].h-r[i].h)<.05}if(ok)break}i=j;o.push(r[i])}return o}
let path=null,glide=null;
function walkTo(x,z,h){const a=near(pl.x,pl.z,pl.feet),b=near(x,z,h);if(!a||!b)return false;const r=route(a,b);if(!r)return false;path={r,i:1};glide=null;return true}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;keys[e.code]=1;if(/^(Arrow|Space)/.test(e.code)&&e.target===canvas||e.target===document.body)/Arrow|Space/.test(e.code)&&e.preventDefault();if(/Arrow|Key[WASD]/.test(e.code)){path=glide=null;hide()}});addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
let look=null;canvas.addEventListener('pointerdown',e=>{look={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})});
canvas.addEventListener('pointermove',e=>{if(!look||e.pointerId!==look.id)return;if(Math.hypot(e.clientX-look.x0,e.clientY-look.y0)>6)look.drag=1;const k=coarse?.0052:.0034;pl.yaw+=(e.clientX-look.x)*k;pl.pitch=Math.max(-1.3,Math.min(1.35,pl.pitch+(e.clientY-look.y)*k));look.x=e.clientX;look.y=e.clientY;if(look.drag){glide=null;if(path)path.free=1;hide()}});
canvas.addEventListener('pointerup',e=>{if(look?.id===e.pointerId){if(!look.drag&&performance.now()-look.t<500)tap(e.clientX,e.clientY);look=null}});canvas.addEventListener('pointercancel',()=>look=null);
let zoom=1;canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.45,Math.min(1.12,zoom*Math.exp(e.deltaY*.0011)))},{passive:false});
function tap(cx,cy){camera.clearViewOffset();camera.updateProjectionMatrix();const d=new V3(cx/innerWidth*2-1,1-cy/innerHeight*2,.5).unproject(camera).sub(camera.position).normalize();if(tapDoor(d))return hide();const y=pl.feet+EYE,was=new Map();for(let t=0;t<60;t+=.1){const x=pl.x+d.x*t,z=pl.z+d.z*t,yy=y+d.y*t;let hit=0;for(const f of world.walk){const h=surf(f,x,z);if(h==null||h<.01){was.delete(f);continue}const g=yy-h,q=was.get(f);was.set(f,g);if(q===undefined?g<=0&&g>-1.2&&h<3:q>0&&g<=0)hit=Math.max(hit,h);else if(q<=0&&g>0)return}if(hit){if(walkTo(x,z,hit)){hide();mark(x,z,hit)}return}}}
const RING=new THREE.Mesh(new THREE.RingGeometry(.13,.16,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(1.4,1.2,.9),transparent:true,opacity:0,depthWrite:false}));RING.renderOrder=5;scene.add(RING);
function mark(x,z,h){RING.position.set(x*F,h*F+.012,z*F);RING.updateMatrixWorld(true);RING.material.opacity=.9}
const J0=$('joy'),K0=J0.firstElementChild,jm=e=>{const r=J0.getBoundingClientRect();let x=(e.clientX-r.left-58)/44,y=(e.clientY-r.top-58)/44;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=-y;K0.style.transform=`translate(${x*35}px,${y*35}px)`};
J0.addEventListener('pointerdown',e=>{joy.id=e.pointerId;J0.setPointerCapture(e.pointerId);jm(e);path=glide=null;hide()});J0.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)jm(e)});for(const n of['pointerup','pointercancel'])J0.addEventListener(n,()=>{joy.id=null;joy.x=joy.y=0;K0.style.transform=''});
let hid=false;function hide(){if(!hid){hid=true;setTimeout(()=>$('help').style.opacity=0,1800)}}
function hint(){$('help').hidden=false;$('help').textContent=coarse?'Tap the floor to walk there. Drag to look around.':'Click the floor to walk there, or use W A S D. Drag to look around.'}
// ---------- places and plan ----------
const pose=v=>{const[,x,z,f,a,b,c]=v,dx=a-x,dz=c-z;return{x,z,feet:f,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(b-f-EYE,Math.hypot(dx,dz))}};
function place(i){Object.assign(pl,pose(VIEWS[i]));path=glide=null;zoom=1;ex=EXP[zoneAt(pl.x,pl.z,pl.feet)];cur(i)}
let at=START;$('prev').onclick=()=>go((at+VIEWS.length-1)%VIEWS.length);$('next').onclick=()=>go((at+1)%VIEWS.length);
if(document.fullscreenEnabled){$('full').hidden=false;$('full').onclick=()=>(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{$('full').hidden=true})}
function cur(i){at=i;$('here').textContent=VIEWS[i][0];[...$('list').querySelectorAll('button')].forEach((b,k)=>b.setAttribute('aria-current',k===i))}
function go(i){const t=pose(VIEWS[i]);hide();cur(i);zoom=1;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return place(i);if(Math.abs(t.feet-pl.feet)<4&&walkTo(t.x,t.z,t.feet)){path.end=t;return}const f=$('fade');f.style.opacity=1;setTimeout(()=>{place(i);f.style.opacity=0},320)}
VIEWS.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v[0];b.onclick=()=>{go(i);if(innerWidth<720)$('places').open=false};$('list').append(b)});{const c=document.createElement('small');c.id='credit';c.textContent='Ganesha statue: MilhoVerde, CC BY 4.0';$('list').append(c)}
let PLN=null,planF=-1;const pc=$('pc'),PS=[0,0,42.5,53]; // plan area in feet; the road side is at the bottom
function drawPlan(){const u=pl.feet>9?1:0,k=pc.width/(PS[2]-PS[0]),c=pc.getContext('2d');if(planF!==u){planF=u;PLN=document.createElement('canvas');PLN.width=pc.width;PLN.height=pc.height;const q=PLN.getContext('2d');q.scale(k,k);q.translate(-PS[0],-PS[1]);q.fillStyle='rgba(251,244,232,.13)';for(const g of G.values())if((g.h>9)===!!u)q.fillRect(g.x-.75,g.z-.75,1.5,1.5);q.strokeStyle='#fbf4e8';q.lineCap='square';const y=u?12:1.5;for(const[a,b,d,e,r,y0,y1]of world.walls)if(y1>y+3.2&&y0<y+3){q.lineWidth=Math.max(.16,Math.min(r*2,.5));q.beginPath();q.moveTo(a,b);q.lineTo(d,e);q.stroke()}}
 c.clearRect(0,0,pc.width,pc.height);c.drawImage(PLN,0,0);c.save();c.translate((pl.x-PS[0])*k,(pl.z-PS[1])*k);c.rotate(-pl.yaw);c.fillStyle='rgba(233,183,124,.35)';c.beginPath();c.moveTo(0,0);c.arc(0,0,4.5*k,-Math.PI/2-.7,-Math.PI/2+.7);c.fill();c.fillStyle='#e9b77c';c.beginPath();c.arc(0,0,.62*k,0,7);c.fill();c.restore()}
pc.addEventListener('click',e=>{const r=pc.getBoundingClientRect(),x=PS[0]+(e.clientX-r.left)/r.width*(PS[2]-PS[0]),z=PS[1]+(e.clientY-r.top)/r.height*(PS[3]-PS[1]);if(walkTo(x,z,pl.feet)){mark(x,z,getH(x,z,pl.feet));hide()}});
// ---------- every frame ----------
let last=0,slow=0,vf=0,vs=0,pt=0;
function motion(dt){const turn=(to,k)=>{let d=to-pl.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));pl.yaw+=d*Math.min(1,k)};
 const M=(f,s,sp)=>{const sy=Math.sin(pl.yaw),cy=Math.cos(pl.yaw),n=Math.max(1,Math.ceil(sp/.2));for(let i=0;i<n;i++){const X=pl.x,Z=pl.z,ok=()=>pl.feet-getH(pl.x,pl.z,pl.feet)<3,dx=(-sy*f+cy*s)*sp/n,dz=(-cy*f-sy*s)*sp/n;pl.x+=dx;pl.z+=dz;block();if(!ok()){pl.x=X+dx;pl.z=Z;block();if(!ok()){pl.x=X;pl.z=Z+dz;block();if(!ok()){pl.x=X;pl.z=Z}}}}};
 if(path){const p=path,t=p.r[p.i];if(!t){if(p.end&&!p.free){pl.x+=(p.end.x-pl.x)*dt*4;pl.z+=(p.end.z-pl.z)*dt*4;turn(p.end.yaw,dt*3.2);pl.pitch+=(p.end.pitch-pl.pitch)*dt*3.2;p.k=(p.k||0)+dt;if(p.k>1.7)path=null}else path=null}
  else{const dx=t.x-pl.x,dz=t.z-pl.z,d=Math.hypot(dx,dz);let rem=d;for(let i=p.i;i<p.r.length-1&&rem<9;i++)rem+=Math.hypot(p.r[i+1].x-p.r[i].x,p.r[i+1].z-p.r[i].z);p.v=Math.min((p.v||0)+dt*7,Math.min(p.end?7:5.2,1+rem*1.5));const st=Math.min(d,p.v*dt);if(d>1e-3){pl.x+=dx/d*st;pl.z+=dz/d*st}if(d<.28||st>=d)p.i++;if(!p.free&&rem>1.6&&p.end)turn(Math.atan2(-dx,-dz),dt*2.6)}}
 else{let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+joy.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;pl.yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.6;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}const a=Math.min(1,dt*9);vf+=(f-vf)*a;vs+=(s-vs)*a;if(Math.abs(vf)+Math.abs(vs)>.004)M(vf,vs,(keys.ShiftLeft||keys.ShiftRight?8:4.4)*dt);else vf=vs=0}
 const h=getH(pl.x,pl.z,pl.feet);pl.feet=Math.abs(h-pl.feet)<.003?h:pl.feet+(h-pl.feet)*Math.min(1,dt*10);}
function frame(ms){if(H.on){H.sleep=1;return}const dt=Math.min((ms-last)/1000||0,.05),raw=ms-last;last=ms;motion(dt);
 camera.position.set(pl.x*F,(pl.feet+EYE)*F,pl.z*F);camera.rotation.set(pl.pitch,pl.yaw,0);camera.zoom+=(1/zoom-camera.zoom)*Math.min(1,dt*10);
 const zn=zoneAt(pl.x,pl.z,pl.feet),te=EXP[zn]*DUSK*(zn==='out'||zn==='balcony'?FRONT:1);ex+=(te-ex)*Math.min(1,dt*1.6);if(RING.material.opacity>0)RING.material.opacity=Math.max(0,RING.material.opacity-dt*.7);
 const v=[pl.x,pl.z,pl.feet,pl.yaw+pl.pitch*7,camera.zoom];let mv=0;for(let i=0;i<5;i++){mv+=Math.abs(v[i]-lastV[i]);lastV[i]=v[i]}const dm=pantryStep(dt);moving=mv>2e-4||dm||RING.material.opacity>0;if(moving)accN=Math.min(accN,mv>9?0:dm?5:9);
 FAN.children.length&&(FAN.rotation.y-=dt*4.2,FAN.updateMatrixWorld(true));
 // keep it smooth: smaller picture on slow graphics
 if(document.visibilityState==='visible'&&raw<500&&!Q.has('scale')){if(raw>30)slow++;else slow=Math.max(0,slow-.5);if(slow>36&&ratio>.6){ratio=Math.max(.6,ratio*.82);slow=0;resize()}}
 if(ms-pt>90&&$('map').open){pt=ms;drawPlan()}
 draw();if(!Q.has('still'))requestAnimationFrame(frame)}
// ---------- one bar for both pictures: this lit walk, and the house drawn live from the 2D plan ----------
// The live house gives the dollhouse, editing, the upper floors and the model file. It loads the first time it is needed.
const H={on:false,base:'./',mode:'walk'},cl=window.claude;
async function house(){if(H.api)return H.api;return H.job??=(async()=>{const h=document.createElement('div');h.id='house';document.body.insertBefore(h,$('fade'));H.host=h;H.on=true;const m=await import('./house.js');await m.default(h,H);H.on=false;H.root.querySelector('#hour').value=$('hour').value;return H.api})().catch(e=>{H.job=null;H.on=false;H.host?.remove();throw e})}
const hb=q=>H.root.querySelector(q);
async function show(m,f){ // walk | doll | edit | model (walking in the live house)
 const was=H.mode;if(m==='walk'){if(!world)return;H.mode=m;say('');if(H.on){const q=H.api.pl;if(H.edit){hb('#editBtn').click();H.edit=false}H.on=false;H.host.hidden=true;if(was!=='doll'&&near(q.x,q.z,q.feet)&&!block.off){Object.assign(pl,{x:q.x,z:q.z,feet:q.feet,yaw:q.yaw,pitch:q.pitch});ex=EXP[zoneAt(pl.x,pl.z,pl.feet)];block()}accN=0;last=performance.now();if(H.sleep){H.sleep=0;requestAnimationFrame(frame)}}return barUI()}
 if(H.busy)return;H.busy=1;H.mode=m;barUI();const first=!H.api;if(first)say('Building the house from your plan…',60);
 try{await house()}catch(e){console.error(e);H.busy=0;H.mode=was;say('The house didn’t load. Reload the page to try again.',8);return barUI()}
 H.busy=0;if(first)say('');const on=H.on;H.on=true;H.host.hidden=false;
 if((m==='edit')!==!!H.edit){hb('#editBtn').click();H.edit=m==='edit'}
 hb(`#modes [data-m=${m==='doll'?'doll':'walk'}]`).click();
 if(f!=null){hb(`#floors [data-f="${f}"]`).click();}else if(!on&&m!=='doll')Object.assign(H.api.pl,{x:pl.x,z:pl.z,feet:pl.feet,yaw:pl.yaw,pitch:pl.pitch,vy:0});
 sun();softly();H.wake?.();H.wake=null;barUI()}
function barUI(){const w=H.mode==='walk';document.documentElement.classList.toggle('live',!w);for(const b of document.querySelectorAll('#modes button'))b.setAttribute('aria-pressed',b.dataset.m===H.mode||(b.dataset.m==='walk'&&H.mode==='model'));if(coarse&&innerWidth<900&&!w)$('tools').classList.remove('open')}
let sayT;function say(t,s=6){const n=$('say');n.textContent=t;n.hidden=!t;clearTimeout(sayT);if(t)sayT=setTimeout(()=>{n.hidden=true},s*1e3)}
document.querySelectorAll('#modes button').forEach(b=>b.onclick=()=>show(b.dataset.m==='edit'&&H.mode==='edit'?'walk':b.dataset.m));
const SPOT={'-1':'Front of the house',0:'Entrance',1:'Upstairs'};
document.querySelectorAll('#floors button').forEach(b=>b.onclick=()=>{const f=+b.dataset.f;if(H.mode==='doll'||H.mode==='edit')return show(H.mode,f);
 if(f<2&&world){const k=VIEWS.findIndex(v=>v[0]===SPOT[f]);show('walk');go(k)}else{show('model',f)}});
// the sun's path. At 8:30 it stands exactly where the stored light was calculated; other hours tint and dim that light
let hour=8.5,sunQ=0,DUSK=1,FRONT=1;const clk=h=>Math.floor(h)+':'+String(Math.round(h%1*60)).padStart(2,'0'),sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function setHour(h){hour=h;const a=(h-6)/12*Math.PI,se=.668*Math.sin(a),d=sst(-.04,.2,se),warm=1-sst(.1,.4067,se),el=Math.asin(Math.max(.06,se)),x=-Math.sin(a)*.808,z=Math.cos(a),l=Math.hypot(x,z)||1;
 SUN.set(x/l*Math.cos(el),Math.sin(el),z/l*Math.cos(el));const hi=sst(.4067,.6,se);SUNC.set(1,.8-.34*warm+.12*hi,.56-.4*warm+.24*hi).multiplyScalar(14*sst(0,.12,se));
 const same=Math.abs(h-8.5)<.01,k=same?1:.2+.8*d;U.uMax.value.set(1,same?1:.8+.2*d,same?1:.58+.42*d).multiplyScalar(MAXV*k);U.uSky.value.set(.012+.988*d,.018+.982*d*(1-.25*warm),.04+.96*d*(1-.4*warm));DUSK=1+.55*(1-d);
 FRONT=1+1.6*(1-sst(-.15,.3,SUN.z))*(.35+.65*d);   // the front faces the morning sun: once the sun has gone behind the house, eyes open up in its shade
 shadows();accN=0}
function sun(){$('hourv').textContent=clk(+$('hour').value);if(H.on&&H.root){const e=hb('#hour');e.value=$('hour').value;e.dispatchEvent(new Event('input'))}}
$('hour').oninput=()=>{sun();if(!world||sunQ)return;sunQ=requestAnimationFrame(()=>{sunQ=0;setHour(+$('hour').value)})};
$('hour').onchange=()=>{if(!world)return;setHour(+$('hour').value);probes();probes();accN=0};
let soft=true;function softly(){$('hq').textContent='Soft shadows '+(soft?'on':'off');$('hq').setAttribute('aria-pressed',soft);U.uSoft.value=soft?1:0;accN=0;if(H.on&&H.root){const b=hb('#hq');if(/on$/.test(b.textContent)!==soft&&!coarse)b.click()}}
$('hq').onclick=()=>{soft=!soft;softly()};
$('dl').onclick=async()=>{const b=$('dl');b.disabled=true;say('Preparing the model file…',60);try{const keep=H.on;await house();if(!keep)H.host.hidden=true;hb('#dl').click();await new Promise(r=>{const t=setInterval(()=>{if(!hb('#dl').disabled){clearInterval(t);r()}},300)});say(hb('#note').textContent)}catch(e){console.error(e);say('Couldn’t make the file. Try again.')}b.disabled=false;if(!H.on&&H.sleep){H.sleep=0;last=performance.now();requestAnimationFrame(frame)}};
$('act').onclick=()=>{pantry(!DO.open);hide()};addEventListener('keydown',e=>{if(e.code==='KeyE'&&!H.on&&!e.repeat&&atPantry())pantry(!DO.open)});
$('tbtn').onclick=()=>$('tools').classList.toggle('open');
(async()=>{const dev=Q.has('dev');try{const[db,u,dl]=await Promise.all(['db','user','downloads'].map(n=>cl?.use?.(n)));if(dl||dev)$('dl').hidden=false;if(dev||(db&&u&&await u.isOwner()))document.querySelector('#modes [data-m=edit]').hidden=false}catch{}})();
boot().then(()=>{$('tools').hidden=false}).catch(async e=>{console.error(e);
 // the detailed room can't load here: show the live house instead
 try{await show('model',0);$('load').remove();$('tools').hidden=$('plan').hidden=false;document.querySelector('#modes [data-m=walk]').onclick=()=>show('model');return}catch{}
$('msg').textContent='The room didn’t load ('+e.message+'). Reload the page to try again.'});
