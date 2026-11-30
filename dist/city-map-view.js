(function(root){
'use strict';
const C=root.CityMap,folder='assets/city-map/';
const colors={playable:'#ff8066',transit:'#75e1f5',road:'#e9e1cb'};
const types={playable:'Playable route',transit:'Story transit',road:'Mapped road'};
let manifestTask;
const images=new Map();
function manifest(){
 manifestTask??=fetch(folder+'manifest.json').then(response=>{
  if(!response.ok)throw Error('Map manifest unavailable');
  return response.json();
 }).catch(error=>{manifestTask=null;throw error;});
 return manifestTask;
}
function imgFor(src){
 if(!images.has(src)){
  const image=new Image();
  const resource={image,state:'loading'};
  images.set(src,resource);
  image.onload=async()=>{
   try{await image.decode?.();resource.state='ready';}
   catch{resource.state=image.naturalWidth?'ready':'error';}
  };
  image.onerror=()=>{resource.state='error';};
  image.src=src;
 }
 return images.get(src);
}
const el=(tag,className,text)=>{
 const n=document.createElement(tag);
 if(className)n.className=className;
 if(text!==undefined)n.textContent=text;
 return n;
};
function button(parent,text,onclick,label){
 const b=el('button','regional-control',text);
 b.type='button';b.onclick=onclick;
 if(label)b.setAttribute('aria-label',label);
 parent.append(b);
 return b;
}
function arrow(ctx,x,y,a,color,scale){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 ctx.beginPath();ctx.moveTo(5*scale,0);ctx.lineTo(-5*scale,-4.5*scale);ctx.lineTo(-2.5*scale,0);ctx.lineTo(-5*scale,4.5*scale);ctx.closePath();
 ctx.fillStyle=color;ctx.strokeStyle='#101822';ctx.lineWidth=1.5*scale;ctx.stroke();ctx.fill();ctx.restore();
}
function drawRoutes(canvas,data,labels,locations){
 const ctx=canvas.getContext('2d');
 const sx=canvas.width,sy=canvas.height;
 ctx.clearRect(0,0,sx,sy);
 const style={playable:[],transit:[12,8],road:[3,8]};
 for(const route of data.routes){
  const points=[locations.get(route.source).position,...route.via,locations.get(route.target).position];
  const path=points.map(([u,v])=>[u*sx,v*sy]);
  ctx.beginPath();path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash([]);
  ctx.lineWidth=labels?10:12;ctx.strokeStyle='#16212be8';ctx.stroke();
  ctx.setLineDash(style[route.type]);ctx.lineWidth=labels?5:6;
  const color=colors[route.type];ctx.strokeStyle=color;ctx.stroke();
  if(route.direction==='none')continue;
  ctx.setLineDash([]);
  const segments=path.slice(1).map((q,index)=>[path[index],q,Math.hypot(q[0]-path[index][0],q[1]-path[index][1])]);
  const total=segments.reduce((s,q)=>s+q[2],0);
  for(const fraction of route.direction==='both'?[.28,.72]:[.52]){
   let target=total*fraction;
   const seg=segments.find(q=>{if(target<=q[2])return true;target-=q[2];return false;});
   if(!seg||!seg[2])continue;
   const [[x,y],[nx,ny],len]=seg,t=target/len;
   arrow(ctx,x+(nx-x)*t,y+(ny-y)*t,Math.atan2(ny-y,nx-x)+(fraction===.28?Math.PI:0),color,labels?1.75:2);
  }
 }
}
function mount(host,{game:g,preview=false}){
 const panel=el('section','regional-map');
 panel.setAttribute('aria-label','Prime City and Obsidian Ridge');
 const head=el('div','regional-head');
 head.append(el('strong','','Prime City & Obsidian Ridge'));
 const clock=el('span','regional-clock');head.append(clock);
 const viewport=el('div','regional-viewport');
 viewport.tabIndex=0;viewport.setAttribute('role','region');
 viewport.setAttribute('aria-label','Regional map. Use arrow keys to pan and plus or minus to zoom.');
 const world=el('div','regional-world');
 for(const [name,x,y]of [['Prime City',18,4],['Prime Harbor',62,83],['Obsidian Ridge',87,89]]){
  const caption=el('span','regional-caption',name);
  caption.style.left=x+'%';caption.style.top=y+'%';
  caption.setAttribute('aria-hidden','true');world.append(caption);
 }
 const bottom=el('img','regional-art'),top=el('img','regional-art');
 const overlay=el('canvas','regional-overlay'),pins=el('div','regional-pins');
 overlay.width=2240;overlay.height=1024;
 for(const layer of [bottom,top]){
  layer.alt='';layer.draggable=false;layer.hidden=true;layer.setAttribute('aria-hidden','true');
 }
 overlay.setAttribute('aria-hidden','true');
 world.append(bottom,top,overlay,pins);viewport.append(world);
 const status=el('span','regional-loading','Loading map…');status.setAttribute('role','status');viewport.append(status);
 const tools=el('div','regional-tools');
 const legend=el('div','regional-legend');
 for(const [type,label]of Object.entries(types)){const k=el('span',type,label);legend.append(k);}
 const detail=el('section','regional-detail');
 detail.setAttribute('aria-live','polite');
 const finder=el('label','regional-finder','Find a landmark');
 const search=el('input');search.type='search';search.placeholder='Search all 37 landmarks';finder.append(search);
 const results=el('div','regional-results');results.setAttribute('aria-label','Landmarks');
 const cacheList=el('div','regional-caches');
 const aside=el('div','regional-aside');aside.append(detail,finder,results,cacheList);
 const main=el('div','regional-main');main.append(viewport,tools,legend);
 const body=el('div','regional-body');body.append(main,aside);panel.append(head,body);
 host.replaceChildren(panel);
 let data,locations,current,selected,caches=[];
 let view={zoom:1,u:.5,v:.5},frame,labels,rendered='',lastClock='',neighborTimer,zoomTimer;
 const nodes=new Map(),pointers=new Map();
 let drag,skipClick=false;
 const moveFocus=()=>viewport.focus({preventScroll:true});
 const controls={
  out:button(tools,'−',()=>zoomAt(view.zoom/1.4),'Zoom out'),
  in:button(tools,'+',()=>zoomAt(view.zoom*1.4),'Zoom in'),
  fit:button(tools,'Fit',()=>go(.5,.5,1),'Fit entire region'),
  here:button(tools,'My location',()=>{if(current)pick(current.landmark.id,true);},'Center on current location')
 };
 const close=()=>{
  clearTimeout(neighborTimer?.id);clearTimeout(zoomTimer);resize.disconnect();
  if(frame)cancelAnimationFrame(frame);
 };
 function updateLayout(){
  frame=0;
  if(!data||!viewport.clientWidth||!viewport.clientHeight)return;
  const box=C.layout(viewport.clientWidth,viewport.clientHeight,view.zoom,view.u,view.v,4480/2048);
  view={...view,...box};
  world.style.width=box.w+'px';world.style.height=box.h+'px';world.style.transform='translate('+box.x+'px,'+box.y+'px)';
  const next=box.w>1080;
  if(labels!==next){labels=next;world.classList.toggle('regional-names',next);drawRoutes(overlay,data,labels,locations);}
  controls.out.disabled=view.zoom<=1;
  controls.in.disabled=view.zoom>=4;
 }
 function go(u,v,zoom){
  view={...view,u,v,zoom:C.clamp(zoom,1,4)};updateLayout();moveFocus();
 }
 function zoomAt(zoom,point){
  if(!view.w)return;
  zoom=C.clamp(zoom,1,4);
  const x=point?.x??viewport.clientWidth/2,y=point?.y??viewport.clientHeight/2;
  const ratio=zoom/view.zoom;
  const u=(x-view.x)/view.w+(viewport.clientWidth/2-x)/(view.w*ratio);
  const v=(y-view.y)/view.h+(viewport.clientHeight/2-y)/(view.h*ratio);
  view={...view,zoom,u,v};updateLayout();
  clearTimeout(zoomTimer);zoomTimer=setTimeout(tick,100);
 }
 function pan(dx,dy){
  if(!view.w)return;
  view.u-=dx/view.w;view.v-=dy/view.h;updateLayout();
 }
 function pick(id,center=false){
  selected=id;
  const l=locations.get(id),cache=caches.find(q=>q.id===id);
  const chosen=l||cache?.anchor;
  for(const [id,b]of nodes)b.setAttribute('aria-pressed',String(id===selected));
  if(!chosen)return;
  detail.replaceChildren(el('h3','',l?l.name:cache.name),el('p','',data.regions[chosen.region]+(l?'':' · '+chosen.name)));
  if(cache){
   const item=root.NeonCombat?.MasterItems319?.registry?.[cache.kind]?.name;
   detail.append(el('p','',(cache.collected?'Collected':'Reported · uncollected')+(item?' · '+item:'')));
  }
  if(current?.landmark?.id===l?.id&&current.detail)detail.append(el('p','regional-current','Current location · '+current.detail));
  if(l?.id==='reinas-home')detail.append(el('p','','HQ visits follow the existing home entry after completed levels.'));
  if(l){
   const related=data.routes.filter(r=>r.source===id||r.target===id);
   for(const route of related){
    const outgoing=route.source===id,other=locations.get(outgoing?route.target:route.source);
    const direction=route.direction==='both'?'↔':route.direction==='none'?'·':outgoing?'→':'←';
    detail.append(el('p','regional-route-note',types[route.type]+' '+direction+' '+other.name+' · '+route.note));
   }
  }
  if(center)go(...(cache?.position||chosen.position),Math.max(view.zoom,2.2));
 }
 function marker(id,number,name,position,kind,region){
  const b=button(pins,number,()=>{if(!skipClick)pick(id);},name);
  b.className='regional-pin '+kind;
  b.tabIndex=-1;b.title=name;b.dataset.id=id;
  if(region)b.dataset.region=region;
  b.style.left=position[0]*100+'%';b.style.top=position[1]*100+'%';
  b.append(el('span','regional-pin-label',name));nodes.set(id,b);
 }
 function filter(){
  const q=search.value.trim().toLocaleLowerCase();
  const rows=data.landmarks.filter(l=>(l.name+' '+l.number+' '+data.regions[l.region]).toLowerCase().includes(q));
  results.replaceChildren();
  for(const l of rows)button(results,String(l.number).padStart(2,'0')+' · '+l.name,()=>pick(l.id,true));
  if(!rows.length)results.append(el('p','','No landmarks match.'));
 }
 search.addEventListener('input',()=>{if(data)filter();});
 search.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus();}
  if(e.key==='Escape'&&search.value){e.stopPropagation();search.value='';filter();}
 });
 viewport.addEventListener('wheel',event=>{
  if(!data)return;
  event.preventDefault();const r=viewport.getBoundingClientRect();
  zoomAt(view.zoom*Math.exp(-event.deltaY*.0018),{x:event.clientX-r.left,y:event.clientY-r.top});
 },{passive:false});
 function gesture(){
  const pts=[...pointers.values()];
  const a=pts[0],b=pts[1];
  if(!a)return null;
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(b.x-a.x,b.y-a.y)}:{...a,span:0};
 }
 viewport.addEventListener('pointerdown',e=>{
  if(!data||(e.pointerType==='mouse'&&e.button!==0))return;
  if(!pointers.size)skipClick=false;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=gesture();
 });
 viewport.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const now=gesture(),dx=now.x-drag.x,dy=now.y-drag.y;
  if(!skipClick&&!now.span&&Math.abs(dx)+Math.abs(dy)<4)return;
  skipClick=true;viewport.setPointerCapture?.(e.pointerId);
  if(now.span&&drag.span){
   const r=viewport.getBoundingClientRect();
   zoomAt(view.zoom*now.span/drag.span,{x:now.x-r.left,y:now.y-r.top});
  }
  pan(dx,dy);drag=now;
 });
 const release=e=>{pointers.delete(e.pointerId);drag=gesture();};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(event,release);
 function key(e){
  if(e.target===search)return !['escape','tab'].includes(e.key.toLowerCase());
  if(!data||document.activeElement!==viewport)return false;
  const moves={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,55],ArrowDown:[0,-55]};
  if(moves[e.key]){e.preventDefault();pan(...moves[e.key]);return true;}
  if(['+','=','-','0'].includes(e.key)){
   e.preventDefault();
   if(e.key==='0')go(.5,.5,1);else zoomAt(view.zoom*(e.key==='-'?1/1.4:1.4));
   return true;
  }
  if(['Enter',' '].includes(e.key)){
   e.preventDefault();
   const selectedButton=results.querySelector('button');
   selectedButton?.focus();return true;
  }
  return false;
 }
 function tick(){
  if(!data)return;
  const light=C.lighting(g.environment156?.effective?.()?.hour);
  const label=light.hour===null?'Day · clock unavailable':(root.Environment217?.clock(light.hour)??'')+' · '+(light.mix>0?light.lower+' to '+light.upper:light.lower);
  if(label!==lastClock){
   lastClock=label;clock.textContent=label;
   const phoneClock=host.closest('.p323-phone')?.querySelector('[data-clock]');
   if(phoneClock)phoneClock.textContent=light.hour===null?'PRIME CITY':root.Environment217?.clock(light.hour)||'';
  }
  const size=view.zoom>=1.8?'detail':'fit';
  const get=(name,tier)=>imgFor(data.artwork[name][tier].path);
  const pair=[...new Set([light.lower,light.upper])];
  for(const name of pair)get(name,'fit');
  if(size==='detail')for(const name of pair)get(name,'detail');
  const key=pair.join(':');
  if(neighborTimer?.key!==key){
   clearTimeout(neighborTimer?.id);
   const id=setTimeout(()=>{
    for(const n of pair){
     const i=C.PLATES.indexOf(n);
     for(const d of [-1,1])get(C.PLATES[(i+d+4)%4],'fit');
    }
   },400);
   neighborTimer={id,key};
  }
  function available(n){
   const fit=images.get(data.artwork[n].fit.path);
   const detail=size==='detail'||fit?.state==='error'?get(n,'detail'):images.get(data.artwork[n].detail.path);
   if(detail?.state==='ready'&&(size==='detail'||fit?.state!=='ready'))return detail;
   return fit?.state==='ready'?fit:null;
  }
  const ready=n=>!!available(n);
  let low=pair.includes(light.lower)&&ready(light.lower)?light.lower:null;
  let high=pair.includes(light.upper)&&ready(light.upper)?light.upper:null;
  if(!low&&!high){
   const decoded=n=>Object.values(data.artwork[n]).some(q=>images.get(q.path)?.state==='ready');
   const preferred=light.mix>=.5?light.upper:light.lower;
   low=C.nearestPlate(preferred,decoded);
  }
  if(!low&&!high){
   const missing=pair.every(n=>get(n,'fit').state==='error'&&get(n,'detail').state==='error');
   status.hidden=false;status.textContent=missing?'Map artwork unavailable':'Loading map…';
   if(missing){const day=get('day','fit');if(day.state==='error')get('day','detail');}
   return;
  }
  status.hidden=true;
  const blend=low&&high&&low!==high?light.mix:0;
  const a=available(low||high).image,b=blend>0?available(high).image:null;
  const tag=[a.src,b?.src,blend].join(':');
  if(rendered===tag)return;
  rendered=tag;
  if(bottom.src!==a.src)bottom.src=a.src;
  bottom.hidden=false;
  if(b&&top.src!==b.src)top.src=b.src;
  top.hidden=!b;top.style.opacity=String(blend);
  viewport.dataset.plate=low||high;viewport.dataset.blend=String(blend);
 }
 const resize=new ResizeObserver(()=>{if(!frame)frame=requestAnimationFrame(updateLayout);});
 resize.observe(viewport);
 const timer=setInterval(tick,100);
 manifest().then(m=>{
  if(!panel.isConnected)return;
  data=m;locations=new Map(m.landmarks.map(l=>[l.id,l]));
  current=C.location(m,g,preview);
  controls.here.disabled=!current?.landmark;
  for(const l of m.landmarks){
   marker(l.id,String(l.number).padStart(2,'0'),l.name,l.position,l.region==='obsidian-ridge'?'ridge':'prime',l.region);
   if(current?.landmark?.id===l.id)nodes.get(l.id).setAttribute('aria-current','location');
  }
  const rows=preview?[]:root.NeonCombat?.Messages335?.markers(g)||[];
  const offsets=new Map();
  for(const row of rows){
   const anchor=C.landmarkFor(m,row.scene,row.district);
   if(!anchor)continue;
   const i=offsets.get(anchor.id)||0;offsets.set(anchor.id,i+1);
   const position=[C.clamp(anchor.position[0]+.017+(i%3)*.014,.014,.986),C.clamp(anchor.position[1]+.020+Math.floor(i/3)*.028,.020,.982)];
   caches.push({...row,position,anchor});
   marker(row.id,row.collected?'✓':'◆',row.name,position,row.collected?'cache collected':'cache');
  }
  cacheList.append(el('h3','','Reported supply caches'));
  for(const row of caches)button(cacheList,row.name+' · '+(row.collected?'Collected':'Reported'),()=>pick(row.id,true));
  if(!caches.length)cacheList.append(el('p','','No reported caches.'));
  filter();
  if(current?.landmark)pick(current.landmark.id);
  else detail.append(el('p','','Select a landmark to inspect its routes.'));
  updateLayout();tick();
 }).catch(()=>{status.textContent='Map data could not be loaded. Close and reopen the app to retry.';});
 return {
  key,
  focusables(){
   const header=host.closest('.p323-phone')?.querySelector('header');
   const list=[...(header?.querySelectorAll('button')||[]),viewport,...tools.querySelectorAll('button'),search,...results.querySelectorAll('button'),...cacheList.querySelectorAll('button')];
   return list.filter(n=>!n.hidden&&!n.disabled);
  },
  pad(state){
   if(!data)return false;
   if(state.pressed.includes('special')){zoomAt(view.zoom*1.4);return true;}
   if(state.pressed.includes('block')){zoomAt(view.zoom/1.4);return true;}
   return false;
  },
  close(){clearInterval(timer);close();}
 };
}
root.CityMapView={mount,drawRoutes};
})(globalThis);
