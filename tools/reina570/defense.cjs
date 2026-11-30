'use strict';
const {save}=require('./matrix.cjs'),r=require('../publish570/published-runtime.cjs').load(570),N=r.N,rows=[];
for(const option of N.Practice278.options(new N.Brawler()).filter(x=>x.available))for(const defense of['block','counter-neutral','counter-forward','dodge'])for(const dir of[-1,1]){
 const g=new N.Brawler();g.selectHero('reina');N.Practice282.setup(g,{id:option.id});g.props=[];g.pending=[];g.reinforce=g.reinforceFinancial=()=>{};const p=g.player,e=g.enemies[0];
 Object.assign(p,{x:500,prevX:500,y:480,prevY:480,dir,inv:0,cd:0});Object.assign(e,{x:500+dir*75,prevX:500+dir*75,y:480,prevY:480,dir:-dir,inv:0,cd:0,activeAt:0});
 if(process.argv.includes('--low-health'))e.hp=Math.max(1,Math.floor(e.maxHp*.20));N.PlayerResources340?.set(g,'health',true);N.PlayerResources340?.set(g,'energy',true);const seen=new WeakSet(),trace=[],moves=new Set();let maxThreat=0,maxCommitments=0,violations=0;
 for(let f=0;f<600;f++){
  const a=e.act,input=defense==='block'?{block:true}:{};
  if(a)moves.add(a.name);
  if(defense==='block'&&g.isFree(p))g.command('block',input);
  if(a&&!seen.has(a)&&a.hitAt-a.t<=.12&&a.hitAt>a.t&&g.isFree(p)){
   seen.add(a);const before=p.defense,kind=N.Counter248.kind(e,a);let accepted;
   if(defense.startsWith('counter'))accepted=g.command('counter',defense.endsWith('forward')?(dir>0?{right:true}:{left:true}):{});
   if(defense==='dodge')accepted=g.command('dodge',{});
   trace.push({frame:f,enemyMove:a.name,kind,remainingStartup:a.hitAt-a.t,requested:defense,accepted:!!accepted,costAtRequest:before-p.defense});
  }
  const before=p.defense,hp=p.hp;g.tick(1/60,input);
  if(p.act?.counter248||p.hold?.reinaCounter248||p.counterHeld||p.counter248?.captured)trace.push({frame:f,event:'counter-state',action:p.act?.name,style:p.act?.counterStyle,move:p.act?.move248?.label,held:!!p.hold});
  if(p.defense<before||p.hp<hp)trace.push({frame:f,event:'contact',healthChange:p.hp-hp,energyChange:p.defense-before,stun:p.stun,block:!!p.blocking,blockBroken:!!p.blockBroken496,action:p.act?.name});
  const d=N.Director148.debug(g);maxThreat=Math.max(maxThreat,d.reserved);maxCommitments=Math.max(maxCommitments,d.reservations.length);if(d.reserved>3.00001||d.reservations.length>2)violations++;
  if(e.hp<=0)break;
 }
 rows.push({enemy:option.id,defense,dir,naturalEnemyMoves:[...moves],trace,maxThreat,maxCommitments,violations,remainingPair:!!e.pairVisual||!!e.heldBy,heroHP:p.hp,enemyHP:e.hp,failures:violations?['Director limit exceeded']:[],scope:'Natural Native AI decisions and real defense input requests, test-only native infinite-health/energy switches; resource economics verified separately. Not every assigned attack is naturally reached in ten seconds.'});
}
save({source:r.publishedMetadata,rows,counts:{cases:rows.length,limitViolations:rows.filter(x=>x.violations).length,counterStates:rows.filter(x=>x.trace.some(x=>x.event==='counter-state')).length},fullCertification:false},process.argv.includes('--low-health')?'reports570/defense-low-health.json':'reports570/defense-initial.json');console.log(JSON.stringify({cases:rows.length,limitViolations:rows.filter(x=>x.violations).length,counterStates:rows.filter(x=>x.trace.some(x=>x.event==='counter-state')).length}));
