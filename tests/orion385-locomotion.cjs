'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync('dist/orion384.js','utf8');
function unit(){const sb={NeonCombat:{Orion205:{},Forest125:{scale:()=>1},Brawler:class{tick(dt){this.time+=dt;this.player.x+=this.dx||0;this.player.y+=this.dy||0;}}}};vm.createContext(sb);vm.runInContext(source,sb);const g=new sb.NeonCombat.Brawler();g.time=10;g.player={type:'orion',hp:130,x:0,y:475,dir:1,walk:1,act:null};return{g,p:g.player,pose:()=>sb.NeonCombat.Orion384.pose(g.player,g.time)};}
test('blocked movement returns idle rather than a frozen half stride',()=>{const {g,pose}=unit();g.dx=10;g.tick(1/60);g.dx=0;g.tick(1/60);A.equal(pose().state,'idle');});
test('teleport is not counted as a walking stride',()=>{const {g,p,pose}=unit();g.dx=1000;g.tick(1/60);A.equal(p.visualGait384||0,0);A.equal(pose().state,'idle');});
for(const dir of[-1,1])test('walk entry and reversal begin with the first complete pose dir '+dir,()=>{const {g,p,pose}=unit();p.dir=dir;g.dx=dir*2.3;g.tick(1/60);A.equal(pose().index,dir<0?8:0);const seen=[];for(let i=0;i<40;i++){seen.push(pose().index);g.tick(1/60);}A.deepEqual([...new Set(seen)],Array.from({length:8},(_,i)=>i+(dir<0?8:0)));p.dir=-dir;g.dx=-dir*11.5;g.tick(1/60);A.equal(pose().index,dir<0?0:8);});
test('booster loop enters at its first pose and braking rises before standing',()=>{const {g,p,pose}=unit();g.dx=12;g.tick(1/60);p.boost205='travel';p.boostV205=70;g.tick(1/60);A.equal(pose().state,'boost-start');p.boostV205=120;g.tick(1/60);A.equal(pose().index,8);p.boost205='brake';p.boostV205=60;g.tick(1/60);A.equal(pose().index,21);A.equal(pose().state,'boost-stop');p.boost205=null;p.walk=0;g.dx=0;g.tick(1/60);A.equal(pose().state,'idle');});
for(const [dir,frames] of [[1,[8,9,10,14,13,12]],[-1,[35,33,34,38,37,39]]])test('booster travel uses the forward sequence and keeps its phase on braking dir '+dir,()=>{
 const {g,p,pose}=unit();
 p.dir=dir;
 g.dx=dir*6;
 p.boost205='travel';
 p.boostV205=285;
 const samples=[];
 for(let f=0;f<23;f++){g.tick(1/60);samples.push(pose().index);}
 A.deepEqual([...new Set(samples)],frames);
 const phase=p.visualGait384;
 p.boost205='brake';
 p.boostV205=210;
 g.tick(1/60);
 A.ok(p.visualGait384!==0&&p.visualGait384!==phase);
 A.equal(pose().family,'motion');
 A.ok(frames.includes(pose().index));
 p.boostV205=110;
 g.tick(1/60);
 A.equal(pose().index,11,'hand plant used for braking');
});
test('a held attack during an ordinary combo draws neither repair sparks nor a charge ring',()=>{
 const {N,sb}=require('../tools/qa242/runtime.cjs').load(402,{publishedDowntown:true});
 sb.window=sb;
 sb.Image=class{};
 sb.NeonTornado130Data={src:'stub'};
 sb.PolishedSprites={ready:Promise.resolve(),draw:()=>true};
 for(const file of ['charge-view130.js','orion384-data.js','orion-view384.js']){
  vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb);
 }
 const g=new N.Brawler();
 g.selectHero('orion');g.playing=true;
 const p=g.player;
 p.cd=0;p.catchUntil=-1;
 g.attackInput(true,{attack:true});
 A.equal(p.act?.kind205,'combo');
 A.equal(p.charge130.state,'Charging');
 let strokes=0;
 const ignore=()=>{};
 const c=new Proxy({stroke:()=>strokes++},{get:(target,key)=>target[key]??ignore});
 for(let stage=1;stage<=4;stage++){
  p.act.stage205=stage;
  sb.OrionView384.effects(c,g);
  sb.NeonChargeView130.effects(c,g);
 }
 A.equal(strokes,0);
 p.act={name:'chargeHold130'};
 sb.OrionView384.effects(c,g);
 sb.NeonChargeView130.effects(c,g);
 A.ok(strokes>0,'System Repair still shows its cues when channeling');
});
test('actions, holds, air and recoil outrank locomotion',()=>{const {g,p,pose}=unit();g.dx=10;g.tick(1/60);p.stun=.1;A.equal(pose().state,'recoil');p.stun=0;p.hold={};A.equal(pose().state,'hold');p.hold=null;p.jump=.4;A.equal(pose().state,'jump');});
test('presentation patch preserves native simulation at30/60/120Hz',()=>{
 const root=process.cwd(),load=require(path.join(root,'tools/qa242/runtime.cjs')).load,baseline=fs.readFileSync('source-archive/orion384-before385.js','utf8');
 function setup(code){const r=load(385);vm.runInContext(fs.readFileSync('dist/orion384-data.js','utf8'),r.sb);vm.runInContext(code,r.sb);const g=new r.N.Brawler();g.selectHero('orion');g.startUptown(3);g.playing=true;g.ai=g.reinforce=g.reinforceFinancial=()=>{};g.enemies=[];g.pending=[];g.props=[];g.items=[];g.encounters222Enabled=false;Object.assign(g.player,{x:g.camera+450,y:475,dir:1,cd:0});return{g,N:r.N};}
 const snapshot=g=>JSON.parse(JSON.stringify(g.player,(k,v)=>k.startsWith('visual')?undefined:v));
 for(const hz of[30,60,120]){const a=setup(baseline),b=setup(source);A.deepEqual(JSON.parse(JSON.stringify(a.N.Orion205.config)),JSON.parse(JSON.stringify(b.N.Orion205.config)));for(let i=0;i<hz*9;i++){const t=i/hz,input=t<1?{}:t<3?{right:true}:t<5?{right:true,run:true}:t<6?{}:t<8?{left:true}:{left:true,run:true};a.g.tick(1/hz,input);b.g.tick(1/hz,input);A.deepEqual(snapshot(a.g),snapshot(b.g),'Native player state at'+hz+'Hz frame'+i);A.equal(a.g.time,b.g.time);}}
});
