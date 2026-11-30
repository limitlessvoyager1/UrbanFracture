const fs=require('fs'),A=require('assert/strict'),r=require('../publish516/published-runtime.cjs').load(560),rows=[];
for(const hz of[30,60,120])for(const dir of[-1,1]){
 const g=new r.N.Brawler();g.selectHero('forest');Object.assign(g,{playing:true,downtown345:true,enemies:[],pending:[],props:[],items:[],encounters222Enabled:false,encounter222:null});g.ai=g.reinforce=g.reinforceFinancial=g.tryGrab=()=>{};
 const p=g.player,v=r.N.actor('thug',500+dir*110,475);Object.assign(p,{x:500,y:475,dir,cd:0,inv:9999});Object.assign(v,{activeAt:0,hp:1000,maxHp:1000,inv:0,wakeInv:0,cd:999});g.enemies=[v];r.N.Forest125.makeDog(g);
 let observed;const event=g.event;g.event=function(name,...args){if(name==='crossbowFire125'){const b=this.forestBolts125.at(-1);observed={offsetX:(b.prevX-p.x)*dir,z:b.z,damage:b.damage,push:b.push,speed:b.speed,maxRange:b.maxRange};}return event.call(this,name,...args);};
 for(let stage=1;stage<=6;stage++){
  for(let n=0;p.cd>0&&n<hz*2;n++)g.tick(1/hz,{});g.command('attack',{});const a=p.act;A.equal(a?.stage125,stage,'native stage');let bolt;
  observed=undefined;for(let n=0;p.act===a&&n<hz*2;n++)g.tick(1/hz,{});bolt=observed;
  A.notEqual(p.act,a,'action resolves');if(stage>=4){A(bolt,'native bolt generated');A.equal(bolt.offsetX,110);A.equal(bolt.z,130);A.equal(bolt.damage,[6,7,9][stage-4]);A.equal(bolt.push,[18,30,58][stage-4]);rows.push({hz,dir,stage,bolt});}
 }
}
fs.mkdirSync('reports560/audit',{recursive:true});fs.writeFileSync('reports560/audit/native-crossbow.json',JSON.stringify({status:'pass',rows,source:r.publishedMetadata,scope:'Native six-stage commands, unchanged projectile origin/damage/push at30/60/120Hz both facings. No visual acceptance.',fullCertification:false},null,2)+'\n');console.log('PASS560 eighteen native crossbow stages after successful knife confirmation');
