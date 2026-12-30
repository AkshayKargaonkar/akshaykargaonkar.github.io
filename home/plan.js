// The house plan with every default filled in. Works in a browser (window.HousePlan) and in node (require).
// Inputs: base.json (array), spec.json (object), and the documents of the editor's "items" collection as [{id, ...data}].
(function(root,make){const m=make();if(typeof module==='object'&&module.exports)module.exports=m;else root.HousePlan=m})(typeof self!=='undefined'?self:this,function(){
const has=v=>v!=null&&v!=='',r4=v=>Math.round(v*1e4)/1e4;
// value of field k on item o: its own, else the original plan's, else the default in spec
function eff(o,k,c){
 if(has(o[k]))return o[k];const S=c.spec,b=c.base.get(o.id);if(b&&has(b[k])&&!(k==='h'&&b.t!==o.t))return b[k];
 if(o.k==='op'){if(k==='h')return o.t==='win'?(o.w<=2.1?S.smallWinH:S.winH):S.doorH;if(k==='sill')return o.t==='win'?Math.max(0,S.headH-eff(o,'h',c)):0;if(k==='gl')return o.t==='win'?S.winStyle:'';if(k==='grill')return o.t==='win'?(eff(o,'gl',c)==='vents'?'none':S.grill):'';if(k==='fin')return o.t==='win'?S.win:o.t==='gap'?'':S.door}
 if(o.k==='wall'){if(k==='h')return o.st==='rail'?S.railH:/^Boundary/.test(b&&b.name||'')?S.boundaryH:r4(eff(c.item('house')||c.base.get('house'),'fh'+o.f,c)-S.house.slab);if(k==='fin')return S.wall[o.st||'']||''}
 if(o.k==='obj'){const d=S.obj[o.t]||[];if(k==='h')return d[0]??null;if(k==='fin')return d[1]||'';if(k==='ff')return S.area[o.t]||''}
 if(o.k==='room')return k==='drop'?0:S.room[k]||'';
 if(o.k==='house')return S.house[k];
 return null}
const FIELDS={op:['h','sill','fin','gl','grill'],wall:['h','fin'],obj:['h','fin','ff'],room:['ff','wf','drop'],house:['pl','fh0','fh1','fh2','plaster','trav','stone','slat','frame']};
function resolve(baseList,spec,docs){
 const base=new Map(baseList.map(o=>[o.id,o])),items=new Map(base);
 for(const d of docs||[])d.del?items.delete(d.id):items.set(d.id,{...d});
 const c={base,spec,item:id=>items.get(id)||null};
 if(!items.has('house'))items.set('house',base.get('house'));
 const out={house:null,levels:[],walls:[],openings:[],objects:[],rooms:[]};
 const fill=o=>{const n={...o};for(const k of FIELDS[o.k]||[])n[k]=eff(o,k,c);return n};
 out.house={...fill(items.get('house')),slab:spec.house.slab};
 const H=out.house;out.levels=[H.pl,H.pl+H.fh0,H.pl+H.fh0+H.fh1,H.pl+H.fh0+H.fh1+H.fh2].map(r4);
 for(const o of items.values()){
  if(o.k==='wall')out.walls.push(fill(o));
  else if(o.k==='obj')out.objects.push(fill(o));
  else if(o.k==='room')out.rooms.push(fill(o));
  else if(o.k==='op'){const w=items.get(o.wall);if(!w)continue; // an opening whose wall was deleted is not drawn
   const l=Math.hypot(w.x2-w.x1,w.y2-w.y1)||.001,u=(w.x2-w.x1)/l,v=(w.y2-w.y1)/l,n=fill(o);
   out.openings.push({...n,assumedH:!(o.h||base.get(o.id)?.h),x:r4(w.x1+u*o.s),y:r4(w.y1+v*o.s),dx:r4(u),dy:r4(v)})}}
 return out}
// how a window is divided. x runs from -w/2 to w/2, heights are above the floor.
// panels: [{a,b,open,lites}] side by side; bars: heights of the cross bars; transom: the bar that carries the fixed (or vent) top row, null if none.
// The cross bars hang down from the head every 1'-6", so windows with the same head height line up on every floor.
function winGrid(o){
 const W=+o.w,H=+o.h||4,sill=+o.sill||0,head=sill+H,n=Math.round(+o.panes||0),P=[];
 const even=(k,l,open)=>{for(let i=0;i<k;i++)P.push({a:-W/2+W*i/k,b:-W/2+W*(i+1)/k,open:!!open(i),lites:l})};
 if(o.gl==='plain')return null;
 if(o.gl==='vents'){even(n||Math.max(2,Math.round(W/2)),2,()=>0);const tr=head-Math.min(2,H*.25),lo=tr-sill,m=Math.max(1,Math.round(lo/2.5)),bars=[tr];for(let i=1;i<m;i++)bars.push(tr-lo*i/m);return{panels:P,bars,transom:tr,vents:true}}
 if(n)even(n,W/n>=2?2:1,i=>n<3||i===0||i===n-1);
 else if(W<=2.6)even(1,1,()=>1);
 else if(W<3.4)even(2,1,()=>1);
 else{const c=Math.max(3,Math.round(W/1.45)),q=W/c;P.push({a:-W/2,b:-W/2+q,open:true,lites:1},{a:-W/2+q,b:W/2-q,open:false,lites:c-2},{a:W/2-q,b:W/2,open:true,lites:1})}
 const bars=[];for(let y=head-1.5;y-sill>=1.25;y-=1.5)bars.push(y);
 return{panels:P,bars,transom:H>=3.9?bars[0]:null,vents:false}}
return{eff,resolve,winGrid}});
