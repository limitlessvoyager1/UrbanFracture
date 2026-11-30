/* Isolated developer duels use the production factories, controller and combat loop. */
(function(root){'use strict';const N=root.NeonCombat;
const native=new Set(Object.keys(N.ENEMY_NAMES));
const labels={aidan:'Aidan',aidanTavern:'Aidan (tavern)',colt:'Colt Dawson',guard:'Prison Guard',
 flintUnarmed:'Flint (unarmed)',dockWorker:'Regular Dock Worker',heavyDockWorker:'Heavy Dock Worker',
 casinoSecurity:'Casino Security',torranceBaylor:'Torrence Baylor'};
function adapters(){
 const entries={
  boss:['Jackal','Boss',(g,x,y)=>Object.assign(g.spawnFinancialEnemy('boss',y,x),{weapon:'knife'})],
  dorian:['Dorian','Boss',(g,x,y)=>N.actor('dorian',x,y)],
  ethan:['Ethan','Enemy',(g,x,y)=>N.actor('ethan',x,y)],
  nora:['Nora','Enemy',(g,x,y)=>N.actor('nora',x,y)],
  dirk:['Dirk','Boss',(g,x,y)=>root.Government182.configureDirk(g.spawnFinancialEnemy('robber',y,x))],
  sterling:['Arthur Sterling','Boss',(g,x,y)=>Object.assign(N.Yacht195.boss(g,x,y),{dormant:false})],
  ophelia:['Ophelia','Boss',(g,x,y)=>N.PoolBoss193.create('ophelia',x,y)],
  jameson:['Jameson','Boss',(g,x,y)=>N.PoolBoss193.create('jameson',x,y)],
  brandonBasher:[N.WrestlingArena.champion,'Boss',(g,x,y)=>N.WrestlingArena.createChampion(g,x,y)],
  facilityGuard:['Facility Guard','Enemy',(g,x,y)=>N.ValorFacility.createGuard(g,x,y)],
  tao:['Tao (unarmed)','Enemy',(g,x,y)=>N.Chinatown235.createTao(g,x,y,false)],
  taoSword:['Tao (sword)','Enemy',(g,x,y)=>N.Chinatown235.createTao(g,x,y,true)],
  lockwarden:[N.Vigilante.name,'Boss',(g,x,y)=>N.Vigilante.create(g,x,y,-1)],
  aidan:['Aidan','Enemy',(g,x,y)=>N.Slums204.aidan(g,x,y,N.Slums204.config.aidanHp)],
  aidanTavern:['Aidan (tavern)','Boss',(g,x,y)=>N.Slums204.aidan(g,x,y,75)],
  colt:['Colt Dawson','Boss',(g,x,y)=>N.Slums204.colt(g,x,y)],
  torranceBaylor:['Torrence Baylor','Boss',(g,x,y)=>N.Baylor237.spawn(g,x,y)]
 };
 for(const [module,kind] of [[N.Defectors543,'Boss'],[N.RivalBlades,'Enemy'],[N.Bulkheads,'Enemy'],[N.Wanderers,'Enemy']]){
  for(const [id,d] of Object.entries(module?.profiles??{})){
   entries[id]=[d.name,kind,(g,x,y)=>module.spawn(g,id,x,y)];
  }
 }
 if(N.Hitch)entries.hitch=[N.Hitch.name,'Boss',N.Hitch.spawnPractice];
 const civilians=N.SyndicateCivilians538;
 for(const [id,profile] of Object.entries(civilians?.practiceRoster??{})){
  entries[id]=[profile.name,'Enemy',(g,x,y)=>civilians.spawnPractice(g,id,x,y)];
 }
 return entries;
}
const standard=new Set(['gus','casinoSecurity','guard','flintUnarmed','dockWorker','heavyDockWorker']);
function supported(id){
 return !!N.HeroBosses?.practiceId(id)||!!N.PCBI316?.isId(id)||native.has(id)||standard.has(id)||Object.hasOwn(adapters(),id);
}
function options(g){
 const roster=adapters(),rows=new Map(N.Stats266.registry(g)
  .filter(q=>!['Hero','Companion','Live variant'].includes(q.kind))
  .map(q=>[q.id,{...q,name:labels[q.id]||q.name,available:supported(q.id)&&q.metadata?.implemented!==false,
   reason:q.metadata?.implemented===false?'Not implemented in this build':'No isolated practice adapter yet'}]));
 for(const [id,[name,kind]] of Object.entries(roster))rows.set(id,{...rows.get(id),id,name,kind,available:true});
 for(const q of N.HeroBosses.practiceOptions())rows.set(q.id,q);
 return [...rows.values()];
}
function spawn(g,id){
 const x=570,y=470,roster=adapters(),adapter=Object.hasOwn(roster,id)?roster[id]:null;
 let e;
 if(N.HeroBosses?.practiceId(id))e=N.HeroBosses.spawnPractice(g,id,x,y);
 else if(N.PCBI316?.isId(id))e=N.PCBI316.spawn(g,N.PCBI316.resolve(id),y,x,{practice:true});
 else if(adapter)e=adapter[2](g,x,y);
 else if(id==='guard'||id==='flintUnarmed')e=N.Prison224.spawnEnemy(g,id,y,x);
 else if(id==='dockWorker'||id==='heavyDockWorker'){
  g.workerDeveloper233=true;
  e=N.Workers233.spawn(g,id,y,x);
 }else if(supported(id))e=N.Adaptive222.spawnEnemy(g,id,y,x);
 if(!e)throw Error('Enemy factory declined the practice opponent.');
 return Object.assign(e,{x,prevX:x,y,prevY:y,dir:-1,activeAt:g.time+.75,cd:.75,entry:null,entering:false,dormant:false,inv:0});
}
function setup(g,id){g.practice278={id};g.encounters222Enabled=false;g.encounter222=g.lockedBattle=g.encounterConfigCache222=null;g.enemies=[];g.pending=[];g.props=[];g.items=[];g.civilians=[];g.patrons=[];g.effects=[];g.projectiles=[];g.bossStage=0;N.Hitch?.clear(g);g.bulkheadNext=g.time+.75;g.wandererTurnAt=0;g.vigilanteProjectiles=[];g.zoneClear=false;g.zone=0;g.camera=0;g.transition=g.finScene=g.alleyIntro=g.bossEnding=g.levelClear=null;g.won=false;g.playing=true;g.workerDeveloper233=true;
 for(const[k,v]of Object.entries({zoneDefinition:{...N.ZONES[0],id:'developer-practice278',start:0,end:960,name:'DEVELOPER PRACTICE'},bounds:{min:35,max:925},cameraBounds:{min:0,max:0}}))Object.defineProperty(g,k,{configurable:true,get:()=>v});
 g.reinforce=g.reinforceFinancial=g.beginDoorTransition=g.startFinancialTransition=()=>{};g.enterEnvironmentLevel162?.(g.zoneDefinition);Object.assign(g.player,{x:350,prevX:350,y:470,prevY:470,dir:1,inv:0});const e=spawn(g,id);g.practice278.enemy=e.id;return e;}
function mount(host,g){let el=host.querySelector('[data-practice278]');if(!el){el=document.createElement('details');el.dataset.practice278='';el.open=true;el.innerHTML='<summary>Enemy practice</summary><p>Opens a separate practice tab with your current hero. Your level stays here. Production attacks, controls and grab rules apply.</p><label>Opponent <select aria-label="Practice opponent" data-enemy278></select></label> <a data-start278 target="_blank" rel="noopener">Start practice</a><p data-note278></p>';host.prepend(el);const sel=el.querySelector('select');sel.onchange=()=>refresh(el,g);el.querySelector('a').onclick=()=>{root.NeonPracticeBridge278?.pause();};}const sel=el.querySelector('select'),selected=sel.value,rows=options(g);if(sel.dataset.ids!==rows.map(q=>q.id+q.available).join('|')){sel.replaceChildren();for(const q of rows){const o=document.createElement('option');o.value=q.id;o.disabled=!q.available;o.textContent=q.name+(q.available?'':' — '+q.reason);sel.append(o);}sel.value=rows.some(q=>q.id===selected&&q.available)?selected:rows.find(q=>q.available)?.id;sel.dataset.ids=rows.map(q=>q.id+q.available).join('|');}refresh(el,g);}
function refresh(el,g){const id=el.querySelector('select').value,url=new URL(root.location.href);url.search='';url.hash='';url.searchParams.set('practice278',id);url.searchParams.set('hero278',g.player.type);el.querySelector('a').href=url.href;el.querySelector('[data-note278]').textContent='F9 / L3 + Options opens this menu. In practice, Restart duel resets both fighters; close the practice tab to return.';}
root.PracticeUI278={mount};N.Practice278={options,supported,spawn,setup};
})(globalThis);
