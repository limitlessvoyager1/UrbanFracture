const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const entry=fs.readFileSync('dist/downtown360.html','utf8');
const files=[...entry.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
const {N,context:sb}=require(process.cwd()+'/tests/enemy-rework-runtime.cjs')();
const M=N.Martial212;
const extraNightshade=new Set(['nightshade-drone351.js','nightshade-finish350.js','nightshade-combat349.js','nightshade-art349.js','nightshade-blitz352-data.js','nightshade-repair353.js']);
for(const file of files.filter(f=>extraNightshade.has(f)))vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
function setup(hero,type='sato',distance=65){
 const g=new N.Brawler();g.selectHero(hero);
 const p=g.player,e=N.actor(type,450,470);
 Object.assign(g,{playing:true,difficulty:'normal',time:4,camera:0,props:[],pending:[],enemies:[e]});
 Object.assign(p,{x:e.x+distance,y:e.y,dir:-1,inv:0,wakeInv:0,cd:0,stun:0});
 Object.assign(e,{id:4242,dir:1,activeAt:0,cd:0});
 g.reinforce=()=>{};
 g.downtown345=true;g.nightshade348=true;
 return {g,p,e};
}
const tick=(g,n=1,input={})=>{for(let i=0;i<n;i++)g.tick(1/60,input);};
function attack(g,p,kind){
 if(kind==='thrown weapon'){
  p.heldWeapon248={kind:'pipe',charges:5,maxCharges:5,id:'saito-audit-pipe',owner:p.id};
  N.Weapons248.begin(g,'throw');
 }
 else if(kind==='combo finisher')N.Nightshade348.begin(g,'melee',3);
 else if(kind==='beam')g.command('special',{left:true});
 else if(kind==='air'){g.command('jump',{});tick(g,5);g.command('attack',{});}
 else g.command('attack',{});
 return p.act;
}
function withRandom(seed){
 vm.runInContext('Math.random=(()=>{let seed='+seed+';return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)})()',sb);
}
const heroes=['reina','broxton','orion','nova','forest','niko','nightshade'];
const rows=[];
for(const hero of heroes)for(const kind of ['ground','air',...(hero==='orion'?['beam','thrown weapon']:hero==='nightshade'?['combo finisher']:[])]){
 const {g,p,e}=setup(hero,'sato',kind==='combo finisher'?145:65);
 g.ai=()=>{};
 const a=attack(g,p,kind);
 const observations=[],contact=[];
 let previous;
 const damage=g.damage;
 g.damage=function(target,amount,dir,knock,options){
  if(target===e&&options?.attacker===p)contact.push({frame:Math.round((p.act?.t||0)*60),kind:M.classify(p.act),projectile:options.projectile102??null});
  return damage.call(this,target,amount,dir,knock,options);
 };
 for(let frame=0;frame<90&&a&&p.act===a;frame++){
  const tag={family:M.classify(a),contactFrame:Number.isFinite(N.Plane304?.contactTime(a))&&N.Plane304.contactTime(a)<a.total?Math.round(N.Plane304.contactTime(a)*60):null};
  if(JSON.stringify(tag)!==previous){observations.push({frame,...tag});previous=JSON.stringify(tag);}
  tick(g);
 }
 rows.push({hero,kind,action:a?.name??null,move:a?.weapon248??a?.move348??a?.kind257??a?.kind205??null,observations,contact});
}
const bench=[];
for(const type of ['sato','akari'])for(const [hero,expected,kind] of [['broxton','punch','ground'],['reina','kick','ground'],['nightshade','kick','combo finisher']]){
 const totals={type,hero,expected,kind,trials:120,classified:0,observed:0,prepared:0,captured:0,guarded:0,contact:0,denials:0,preparationsWithoutCapture:0};
 for(let i=0;i<totals.trials;i++){
  withRandom(8101+i*6971);
  const {g,p,e}=setup(hero,type,kind==='combo finisher'?145:55),s=M.state(e);
  const damage=g.damage;
  let hit=false,contactClock=null;
  g.damage=function(target,amount,dir,knock,opts){
   if(target===e&&opts?.attacker===p){
    hit=true;
    contactClock??={threatFrame:Math.round((p.act?.t||0)*60),readyFrames:e.act?.kind212==='ready'?Math.round(e.act.t*60):null,nominalContactFrame:Math.round((N.Plane304?.contactTime(p.act)??NaN)*60)};
   }
   return damage.call(this,target,amount,dir,knock,opts);
  };
  let prepared=false,guarded=false,captured=false;
  g.ai=()=>{if(!e.act)M.defensive(g,e);};
  const action=attack(g,p,kind);
  if(M.classify(action)===expected)totals.classified++;
  for(let frame=0;frame<60;frame++){
   tick(g);
   prepared ||= e.act?.kind212==='ready';
   guarded ||= e.act?.kind212==='guard';
   captured ||= !!e.act?.counterSuccess212;
  }
  if(hit)totals.contact++;
  if(s.lastThreat)totals.observed++;
  if(prepared)totals.prepared++;
  if(guarded)totals.guarded++;
  if(captured)totals.captured++;
  if(prepared&&!captured){
   totals.preparationsWithoutCapture++;
   if(i<48&&contactClock)totals.preparedFailureExample??=contactClock;
  }
  if(e.denied135)totals.denials++;
 }
 bench.push(totals);
}
const tactics=[];
for(const type of ['sato','akari']){
 const n=100,starts={},speed=[];
 for(let i=0;i<n;i++){
  const seed=241+i*6971;
  const attempt=(distance,dt)=>{
   withRandom(seed);
   const {g,e}=setup('reina',type,distance),before=e.x;
   const result=M.ai(g,e,dt);
   return {result,name:e.act?.name??'no commitment',delta:e.x-before};
  };
  const far=attempt(380,1/60),near=attempt(100,1/60);
  starts[near.name]=(starts[near.name]||0)+1;
  speed.push(far.delta*60);
 }
 tactics.push({type,trials:n,starts,averageApproachSpeed:speed.reduce((a,b)=>a+b,0)/n});
}
// Prove the native capture can succeed when preparation precedes a real contact.
const {g:controlGame,p:controlHero,e:controlEnemy}=setup('reina','sato',55);
controlGame.ai=()=>{};
const controlStrike=attack(controlGame,controlHero,'ground');
controlGame.enemyAct(controlEnemy,'martialReady212',1,.2,{threat212:controlStrike,category212:'kick'});
tick(controlGame,12);
const prearmed={response:controlEnemy.act?.name,held:controlHero.heldBy===controlEnemy};
tick(controlGame,45);
prearmed.released=!controlHero.heldBy;
prearmed.knockedDown=controlHero.down>0;
assert.deepEqual(prearmed,{response:'martialKickCounter212',held:true,released:true,knockedDown:true});

const encounters=[];
for(const type of ['sato','akari']){
 const moves={},policyCounts={idle:0,pressure:0};
 for(let i=0;i<12;i++)for(const policy of ['idle','pressure']){
  withRandom(2231+i*6971);
  const {g,p,e}=setup('reina',type,160);
  p.hp=p.maxHp=e.hp=e.maxHp=10000;
  policyCounts[policy]++;
  const seen=new Set();
  for(let f=0;f<960;f++){
   if(policy==='pressure'&&f%42===0&&!p.act)g.command('attack',{});
   tick(g,1,policy==='pressure'&&Math.abs(p.x-e.x)>88?{[p.x>e.x?'left':'right']:true}:{});
   if(e.act&&!seen.has(e.act)){
    seen.add(e.act);
    const key=e.act.name;
    moves[key]=(moves[key]||0)+1;
   }
  }
 }
 encounters.push({type,policyCounts,moves});
}
assert.equal(M.definition({type:'sato'},'combo').times.length,3);
assert.equal(setup('reina').e.hp,90);
assert(rows.filter(r=>['beam','thrown weapon'].includes(r.kind)).every(r=>r.contact.length&&r.contact.every(hit=>hit.kind===null)));
assert(bench.every(r=>r.contact>0));
console.log(JSON.stringify({entryScripts:files.length,rows,bench,prearmed,tactics,encounters},null,2));
