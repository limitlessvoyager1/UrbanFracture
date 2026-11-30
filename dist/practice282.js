/* Isolated groups and refillable health reuse native factories, hit reactions and the Director. */
(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,legacy=N.Practice278.setup,spawn=N.Practice278.spawn,MAX=8;
function normalize(g,input={}){const rows=N.Practice278.options(g),available=new Map(rows.filter(q=>q.available).map(q=>[q.id,q])),raw=input.group282||[{id:input.id,count:1}],group=[];if(!Array.isArray(raw)||!raw.length||raw.length>MAX)throw Error('Choose one to eight enemy types.');for(const row of raw){const count=Number(row.count);if(!available.has(row.id))throw Error('Opponent is unavailable in this build.');if(!Number.isInteger(count)||count<1||count>MAX)throw Error('Each enemy count must be a whole number from 1 to 8.');const found=group.find(q=>q.id===row.id);if(found)found.count+=count;else group.push({id:row.id,count});}const total=group.reduce((n,q)=>n+q.count,0);if(total>MAX)throw Error('Practice supports up to 8 opponents at once.');const regular=group.find(q=>q.id==='dockWorker')?.count||0,heavy=group.find(q=>q.id==='heavyDockWorker')?.count||0;if(regular+heavy>5||heavy>(regular?1:2))throw Error('Worker crews allow 5 total, 2 heavies alone, or 1 heavy mixed with regular workers.');if(group.reduce((n,q)=>n+(/boss/i.test(available.get(q.id).kind)?q.count:0),0)>1)throw Error('Choose at most one scripted boss per practice group.');const speed=Number(input.speed282??1);if(!N.Playback265.SPEEDS.includes(speed))throw Error('Choose an available simulation speed.');const scene284=input.scene284||'restaurant';if(!root.NeonScenes71.scenes.some(s=>s.id===scene284))throw Error('Choose a registered level section.');return{scene284,id:group[0].id,group282:group,unlimited282:input.unlimited282===true,speed282:speed,total282:total};}
function config(g){const s=g.practice278;return normalize(g,s?{scene284:s.scene284,id:s.id,group282:s.group282||[{id:s.id,count:1}],unlimited282:!!s.unlimited282,speed282:root.PrecisionLab265?.state?.speed??s.speed282??1}:{id:'thug'});}
function setup(g,input){const retainedPlayer=g.player,cfg=normalize(g,input),ids=cfg.group282.flatMap(q=>Array(q.count).fill(q.id));for(const key of ['zoneDefinition','bounds','cameraBounds','reinforce','reinforceFinancial','beginDoorTransition','startFinancialTransition','finishFinancialTick'])delete g[key];g.practice278=null;if(!root.NeonScenes71.start(g,cfg.scene284))throw Error('Section could not be initialized.');Object.assign(retainedPlayer,g.player);g.player=retainedPlayer;const sceneZone=g.zone,sceneDefinition={...g.zoneDefinition,id:g.zoneDefinition.id||cfg.scene284},camera=g.camera,ground={...g.groundBounds},first=legacy(g,ids[0]);g.zone=sceneZone;g.camera=camera;for(const[key,value]of Object.entries({zoneDefinition:sceneDefinition,bounds:{min:camera+35,max:camera+925},cameraBounds:{min:camera,max:camera}}))Object.defineProperty(g,key,{configurable:true,get:()=>value});g.finishFinancialTick=()=>{};g.enterEnvironmentLevel162?.(sceneDefinition);const plane=Math.max(ground.min+8,Math.min(ground.max-8,470));Object.assign(g.player,{x:camera+350,prevX:camera+350,y:plane,prevY:plane});g.practice278={...cfg,enemy:first.id,refills282:0};const slots=[[620,470],[790,450],[800,505],[570,508],[165,453],[165,508],[450,450],[450,510]];for(let i=0;i<ids.length;i++){const e=i?spawn(g,ids[i]):first,[sx,sy]=ids.length===1?[570,470]:slots[i],x=camera+sx,y=Math.max(ground.min+4,Math.min(ground.max-4,plane+sy-470));if(!g.enemies.includes(e))g.enemies.push(e);Object.assign(e,{x,prevX:x,y,prevY:y,dir:x>g.player.x?-1:1,practiceTarget282:true,practiceHealth282:{damage:0,refills:0,lastDamage:0}});}return first;}
function afterApplied(g,e,hpBefore){if(!g.practice278||!e.practiceTarget282||e===g.player)return;const d=e.practiceHealth282??={damage:0,refills:0,lastDamage:0};d.lastDamage=Math.max(0,hpBefore-e.hp);d.damage+=d.lastDamage;if(e.hp<=0&&g.practice278.unlimited282){d.pending=true;d.emptyUntil=g.time+.12;e.hp=Number.EPSILON;}}
function finishRefills(g){if(!g.practice278)return;for(const e of g.enemies){const d=e.practiceHealth282;if(!d?.pending)continue;d.pending=false;if(!g.practice278.unlimited282)continue;e.hp=e.maxHp;d.refills++;g.practice278.refills282++;g.event('practiceRefill282',{enemy:e.id,count:d.refills});}}
function displayHp(g,e){return g.practice278&&e.practiceHealth282?.emptyUntil>g.time?0:e.hp;}
const tick=P.tick;P.tick=function(dt,i={}){const r=tick.call(this,dt,i);finishRefills(this);return r;};
N.Practice278.setup=function(g,id,options={}){return setup(g,{id,...options});};
function fromQuery(g,q,id){let group;if(q.get('group282')){try{group=JSON.parse(q.get('group282'));}catch{throw Error('Practice group could not be read.');}}return normalize(g,{scene284:q.get('scene284'),id,group282:group,unlimited282:q.get('unlimited282')==='1',speed282:q.get('speed282')||1});}
function shareURL(url){
 url.hash=url.searchParams.has('practice278')?'practice?'+url.searchParams.toString():'';
 return url.href;
}
const practiceSessionKey='urban-fracture-isolated-practice282';
function launchParams(location){
 const query=new URLSearchParams(location.search);
 if(query.has('practice278'))return query;
 const fragment=location.hash||'';
 if(fragment.startsWith('#practice?'))return new URLSearchParams(fragment.slice(10));
 try{
  const saved=JSON.parse(root.sessionStorage.getItem(practiceSessionKey)||'null');
  if(saved?.path===location.pathname)return new URLSearchParams(saved.settings);
 }catch{}
 return query;
}
function urlFor(g,cfg,hero=g.player.type){
 const url=new URL(root.location.href);
 url.search='';
 url.searchParams.set('practice278',cfg.id);
 url.searchParams.set('scene284',cfg.scene284);
 url.searchParams.set('hero278',hero);
 url.searchParams.set('group282',JSON.stringify(cfg.group282));
 url.searchParams.set('unlimited282',cfg.unlimited282?'1':'0');
 url.searchParams.set('speed282',String(cfg.speed282));
 if(g.jackProtocolChoice)url.searchParams.set('jackProtocol278',g.jackProtocolChoice);
 return shareURL(url);
}
function openPractice(event,g){
 const link=event.currentTarget;
 if(!link.hasAttribute('href')){event.preventDefault();return;}
 const url=new URL(link.href);
 const options=N.PlayerResources340?.info(g);
 if(options&&link.hasAttribute('data-start282')){
  if(options.health)url.searchParams.set('playerHealth340','1');
  else url.searchParams.delete('playerHealth340');
  if(options.energy)url.searchParams.set('playerEnergy340','1');
  else url.searchParams.delete('playerEnergy340');
 }
 link.href=shareURL(url);
 const bridge=root.NeonPracticeBridge278;
 if(bridge?.start){
  event.preventDefault();
  const note=link.closest('[data-practice282]')?.querySelector('[data-note282]');
  bridge.start(url.searchParams,message=>{if(note)note.textContent=message;});
  return;
 }
 root.NeonPracticeBridge278?.pause();
}
function mount(host,g){let el=host.querySelector('[data-practice282]');if(el)return;host.querySelector('[data-practice278]')?.remove();el=document.createElement('section');el.dataset.practice282='';el.innerHTML='<h3>Enemy practice</h3><p>Choose a hero, location, and up to 8 opponents. Starting practice replaces the current run in this tab.</p><p><label>Hero <select aria-label="Practice hero" data-hero282></select></label></p><p><label>Practice level / section <select aria-label="Practice level / section" data-scene284></select></label></p><div data-rows282></div><button type="button" data-add282>Add enemy type</button><div class="practice-settings" data-practice-settings><label><input type="checkbox" data-infinite282> Unlimited enemy health · empty bars refill</label><label>Battle speed <select aria-label="Practice battle speed" data-speed282></select></label></div><a data-start282 target="_blank" rel="noopener">Start practice</a><p data-note282></p>';host.prepend(el);el.querySelector('[data-infinite282]').checked=!!g.practice278?.unlimited282;const area=el.querySelector('[data-rows282]'),speed=el.querySelector('[data-speed282]');for(const v of N.Playback265.SPEEDS){const o=document.createElement('option');o.value=v;o.textContent=v+'×';speed.append(o);}speed.value='1';const hero=el.querySelector('[data-hero282]');if(hero){
 for(const id of root.NeonPracticeBridge278?.heroes||Object.keys(N.HEROES)){
  const option=document.createElement('option');
  option.value=id;
  option.textContent=N.HEROES[id].name||id;
  hero.append(option);
 }
 hero.value=g.player.type;
}
const scene=el.querySelector('[data-scene284]');for(const q of root.NeonScenes71.scenes){const o=document.createElement('option');o.value=q.id;o.textContent=q.name;scene.append(o);}scene.value=g.practice278?.scene284||g.sceneSelection||'restaurant';const update=()=>{try{const cfg=normalize(g,{scene284:scene.value,group282:[...area.children].map(row=>({id:row.querySelector('select').value,count:Number(row.querySelector('input').value)})),unlimited282:el.querySelector('[data-infinite282]').checked,speed282:speed.value});if(g.practice278)g.practice278.unlimited282=cfg.unlimited282;const a=el.querySelector('a');a.href=urlFor(g,cfg,hero?.value||g.player.type);a.removeAttribute('aria-disabled');el.querySelector('[data-note282]').textContent=(g.practice278?'Unlimited health applies to this duel immediately. ':'')+cfg.total282+' opponent'+(cfg.total282>1?'s':'')+' · In practice: Pause simulation, then +1 frame / +5 frames / +10 frames. All gameplay uses the selected speed.';}catch(e){el.querySelector('a').removeAttribute('href');el.querySelector('a').setAttribute('aria-disabled','true');el.querySelector('[data-note282]').textContent=e.message;}};function add(){if(area.children.length>=MAX)return;const row=document.createElement('p'),label=document.createElement('label'),sel=document.createElement('select'),count=document.createElement('input'),remove=document.createElement('button');label.textContent='Enemy type ';sel.setAttribute('aria-label',area.children.length?'Practice opponent '+(area.children.length+1):'Practice opponent');const opponents=N.Practice278.options(g).filter(q=>q.available).sort((a,b)=>a.name.localeCompare(b.name));for(const q of opponents){const o=document.createElement('option');o.value=q.id;o.textContent=q.name;sel.append(o);}sel.value=opponents.some(q=>q.id==='thug')?'thug':opponents[0].id;count.type='number';count.min=1;count.max=MAX;count.value=1;count.setAttribute('aria-label','Enemy count '+(area.children.length+1));count.style.width='4em';remove.type='button';remove.textContent='Remove';remove.onclick=()=>{if(area.children.length>1){row.remove();update();}};label.append(sel);row.append(label,' Count ',count,' ',remove);sel.onchange=count.oninput=update;area.append(row);update();}el.querySelector('[data-add282]').onclick=add;el.querySelector('[data-infinite282]').onchange=speed.onchange=scene.onchange=update;if(hero)hero.onchange=update;el.querySelector('a').onclick=e=>openPractice(e,g);add();}
function mountLive(bar,g){const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=!!g.practice278.unlimited282;check.onchange=()=>{g.practice278.unlimited282=check.checked;};label.append(check,' Unlimited enemy health');bar.append(label);const metrics=document.createElement('span');bar.append(metrics);function refresh(){if(!bar.isConnected)return;check.checked=!!g.practice278.unlimited282;metrics.textContent=' · '+g.enemies.filter(e=>e.hp>0).length+' opponents · '+g.practice278.refills282+' refills';setTimeout(refresh,250);}refresh();root.PrecisionLab265?.enablePractice282(g.practice278.speed282);}
root.PracticeUI278.mount=mount;N.Practice282={MAX,normalize,config,setup,afterApplied,finishRefills,displayHp,fromQuery,urlFor,launchParams,shareURL,openPractice,clearLaunch(){try{root.sessionStorage.removeItem(practiceSessionKey)}catch{}},mountLive};})(globalThis);
/* Isolated throw review preset; never runs in an ordinary campaign. */
(function(r){const N=r.NeonCombat,setup=N.Practice282.setup,mount=r.PracticeUI278.mount;
N.Practice282.setup=function(g,cfg){const e=setup(g,cfg);if((cfg?.throw329??(r.location&&N.Practice282.launchParams(r.location).get('throw329')==='1'))&&g.player.type==='nightshade'){const p=g.player;Object.assign(e,{x:p.x+35,prevX:p.x+35,y:p.y,dir:p.dir,cd:0,activeAt:0,entry:null,inv:0,wakeInv:0});p.cd=0;g.acquireGrab(e,true);g.throwPreset329=true;}return e;};
r.PracticeUI278.mount=function(host,g){mount(host,g);const el=host.querySelector('[data-practice282]');if(!el||el.querySelector('[data-throw329]'))return;const a=document.createElement('a');a.dataset.throw329='';a.textContent='Nightshade — Rear Grab Forward Throw';a.target='_blank';a.rel='noopener';const url=new URL(r.location.href);url.search='';url.hash='';for(const[k,v]of Object.entries({practice278:'thug',hero278:'nightshade',throw329:'1',group282:JSON.stringify([{id:'thug',count:1},{id:'knifeThug',count:3}]),speed282:'.25'}))url.searchParams.set(k,v);a.href=N.Practice282.shareURL(url);a.onclick=e=>N.Practice282.openPractice(e,g);const presets=document.createElement('details');presets.innerHTML='<summary>Practice presets</summary>';presets.append(a);el.append(presets);};
const report=N.Audit135.report;N.Audit135.report=function(g){const a=g.player.act,f=g.enemies.find(e=>e.flight?.nightshade329)?.flight;return{...report(g),throw329:a?.move258==='leap'||f?{id:(f?.action||a).id257,frame:a?.t*60,release:(f?.action||a).release329||null,velocity:f?{x:f.vx,y:f.vy}:null,elevation:f?.z,contacts:f?.contacts,targets:f?[...f.hits]:[],state:f?'independent flight':a?.released257?'recovery':'attached'}:null};};
})(globalThis);
