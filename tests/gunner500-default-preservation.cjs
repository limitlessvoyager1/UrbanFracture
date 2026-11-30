'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const published=require('../tools/forest499/published-runtime.cjs');
const rows=[];
function stable(value){const seen=new Map();function visit(v){if(typeof v==='number'&&!Number.isFinite(v))return String(v);if(v===null||typeof v!=='object')return typeof v==='function'?'[function]':v;if(seen.has(v))return{$ref:seen.get(v)};seen.set(v,seen.size);if(v instanceof Set||Object.prototype.toString.call(v)==='[object Set]')return{$set:[...v].map(visit)};if(v instanceof Map||Object.prototype.toString.call(v)==='[object Map]')return{$map:[...v].map(([a,b])=>[visit(a),visit(b)])};if(Array.isArray(v))return v.map(visit);return Object.fromEntries(Object.keys(v).sort().map(k=>[k,visit(v[k])]));}return JSON.stringify(visit(value));}
function setup(r,mode,dir){const N=r.N,g=new N.Brawler();A(g.selectHero('forest'));Object.assign(g,{playing:true,downtown345:true,enemies:[],pending:[],items:[],props:[],encounters222Enabled:false,encounter222:null,zoneClear:false});g.ai=g.reinforce=g.reinforceFinancial=()=>{};Object.assign(g.player,{x:500,y:480,dir,inv:0,wakeInv:0,defense:37});const v=g.deployEnemy({type:'thug',x:500+dir*180,y:480});Object.assign(v,{hp:300,maxHp:300,dir:-dir,activeAt:0,inv:0,wakeInv:0,recovering:0,standingLock:0});g.enemies=[v];N.Forest125.makeDog(g);Object.assign(g.gunner125,{x:500-dir*50,y:480,z:0});N.GunnerTactics173.setMode(g,mode);const s=N.GunnerTactics173.init(g);Object.assign(s,{attackAt:0,sharedAt:0,modeAt:0,protectAt:999,retrieveAt:999,searchAt239:999});return{g,v,s};}
for(const hz of[30,60,120])for(const mode of['balanced','offensive','defensive','tactical'])for(const dir of[1,-1]){
 const current=published.load(500),control=published.load(500,{}, {withoutGunner499ForRolloutControl:true});
 A.equal(current.N.Gunner499.rollout.enabled,false);A.equal(control.N.Gunner499,undefined);A.deepEqual(control.publishedMetadata.rolloutControlOmissions,['gunner499.js']);
 const left=setup(current,mode,dir),right=setup(control,mode,dir);let contacts=0;
 const digest=crypto.createHash('sha256');
 for(let frame=0;frame<hz*6;frame++){
  left.g.tick(1/hz,{});right.g.tick(1/hz,{});
  const snap=q=>stable({time:q.g.time,player:q.g.player,victim:q.v,dog:q.g.gunner125,companion:q.s,events:q.g.events,score:q.g.score,items:q.g.items});
  const a=snap(left),b=snap(right);A.equal(a,b,`original173 state preserved ${hz}/${mode}/${dir}/frame${frame}`);A.equal(current.randomState(),control.randomState());A(!left.s.task?.auto499,'gated source must not admit provisional499');digest.update(a);contacts+=left.g.events.filter(e=>e.type==='gunnerLegBite499').length;
 }
 A.equal(contacts,0);rows.push({hz,mode,dir,frames:hz*6,sha256:digest.digest('hex'),nativeStatesAndRngEqual:true});
}
if(process.env.GUNNER500_REPORT){const out=path.resolve(process.env.GUNNER500_REPORT);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({scope:'Actual published Native controllers; current default-OFF499 compared frame-by-frame with only499 omitted. No enabled-artwork or physical-controller claim.',rows},null,2)+'\n');}
console.log('PASS default Gunner original173 preservation',rows.length,'rate/profile/direction trajectories');
