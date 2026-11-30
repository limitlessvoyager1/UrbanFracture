'use strict';
const fs=require('fs'),{fixture}=require('../repair548/actors.cjs'),{save}=require('./matrix.cjs');
const r=require('../publish573/published-runtime.cjs').load(570),N=r.N,rows=[];
for(const row of N.Practice278.options(new N.Brawler()).filter(x=>x.available))for(const distance of[60,170,380])for(const behavior of['idle','block','pressure'])for(const seed of[570,1570]){
 let g,p,v;try{g=new N.Brawler();g.selectHero('reina');g.downtown345=true;g.nightshade348=true;g.uptownReview=true;N.Practice282.setup(g,{id:row.id});v=g.enemies[0];p=g.player;g.pending=[];g.props=[];g.items=[];g.reinforce=g.reinforceFinancial=()=>{};
  Object.assign(p,{x:500,prevX:500,y:480,prevY:480,dir:1,inv:0,cd:0});Object.assign(v,{x:500+distance,prevX:500+distance,y:480,prevY:480,dir:-1,inv:0,cd:0,activeAt:0});
  // Test-only inexhaustible health allows observation without altering immunity,
  // enemy admission, timing, action selection or defenses.
  N.PlayerResources340?.set(g,'health',true);let random=seed>>>0;r.sb.Math.random=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296);
  const actions=[],seen=new WeakSet(),reactions=new Set();let threats=0,commitments=0,violations=0,stalls=0;
  for(let f=0;f<720;f++){
   const input=behavior==='block'?{block:true}:{};
   if(behavior==='block'&&g.isFree(p))g.command('block',input);
   if(behavior==='pressure'&&f%50===0&&g.isFree(p))g.command('attack',{});
   if(behavior==='pressure'&&f%180===90&&g.isFree(p))g.command('dodge',{});
   g.tick(1/60,input);
   for(const e of g.enemies){if(e.act&&!seen.has(e.act)){seen.add(e.act);actions.push({frame:f,id:e.id,type:e.type,name:e.act.name,dx:e.x-p.x,dy:e.y-p.y,heroDown:!!p.down,heroStun:!!p.stun,target:e.act.target?.id||e.act.targetId||null});}if(e.guarding)reactions.add('guard');if(e.stun)reactions.add('hitstun');if(e.down)reactions.add('knockdown');if(e.flight)reactions.add('airborne');}
   const d=N.Director148.debug(g);threats=Math.max(threats,d.reserved);commitments=Math.max(commitments,d.reservations.length);if(d.reserved>3.00001||d.reservations.length>2)violations++;
   if(v.hp>0&&!v.act&&!v.walk&&Math.abs(v.x-p.x)<120&&v.stun<=0&&v.down<=0&&v.cd<=0)stalls++;
   if(v.hp<=0)break;
  }
  rows.push({enemy:row.id,distance,behavior,seed,actions,reactions:[...reactions],maxThreat:threats,maxCommitments:commitments,violations,stalls,heroHP:p.hp,enemyHP:v.hp,simulationSeconds:g.time,failures:violations?['Director limit exceeded']:[],scope:'Natural enemy decisions against native Reina idle/block/pressure. Test health refill; no forced enemy move or boss-protection override.'});
 }catch(error){rows.push({enemy:row.id,distance,behavior,seed,error:error.stack,failures:['runtime/fixture error']});}
}
save({rows,source:r.publishedMetadata,scope:'72 actual Practice factories,3starting ranges,3Reina behaviors,2fixed seeds. Observation does not prove every assigned attack was naturally reached. Full-game loop/hardware not covered.',counts:{trials:rows.length,failed:rows.filter(x=>x.failures.length).length,withAttacks:rows.filter(x=>x.actions?.length).length},fullCertification:false},'reports573/ai-final.json');console.log(JSON.stringify({trials:rows.length,failed:rows.filter(x=>x.failures.length).length,errors:rows.filter(x=>x.error).slice(0,2)}));
