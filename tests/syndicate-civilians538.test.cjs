'use strict';
const {test}=require('node:test'),A=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {N,context}=require('./defense496-runtime.cjs')();
for(const name of ['syndicate-base.js','conquer-city.js','syndicate-civilians.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',name),'utf8'),context,{filename:name});
}
const K=N.ConquerCity,C=N.SyndicateCivilians538,B=N.SyndicateBase;
const tick=(g,n,held={})=>{for(let i=0;i<n;i++)g.tick(1/60,held);};
function field(key='civicRetail'){
 const g=new N.Brawler();A.ok(K.start(g));A.ok(K.deploy(g,key));
 return g;
}
test('Only the Syndicate outings spawn district street encounters, even though the districts are shared',()=>{
 const h=new N.Brawler();A.ok(K.start(h));tick(h,60);
 A.equal(h.enemies.length,0);A.equal(h.pending.length,0);
 A.ok(!C.spawnWave(h,{civilianWave538:[{}]}));
 for(const [key,stage]of Object.entries(B.fieldRooms)){
  A.ok(context.NeonScenes71.scenes.some(s=>s.id===stage.scene));
  const save=new N.Brawler();
  A.ok(!B.start(save,key));
  context.NeonScenes71.start(save,stage.scene);tick(save,80);
  A.ok(!C.active(save));A.ok(!save.enemies.some(e=>e.civilian538));
  const g=field(key);A.equal(K.context(g).district,stage.scene);A.ok(C.active(g));A.equal(g.pending.length,2);
  tick(g,28);
  A.ok(g.enemies.every(e=>N.Wanderers.get(e)));
  A.ok(g.enemies.length>0);
  const entrants=g.enemies.slice();
  tick(g,240);
  A.ok(entrants.every(e=>!e.entry),'street crew entrances reach the arena');
  A.ok(K.returnHQ(g));A.ok(K.safe(g));tick(g,120);
  A.equal(g.enemies.length,0);A.equal(g.pending.length,0);
 }
});
test('Fixed names, area pools, HP distribution, armed and unarmed groups',()=>{
 const names=new Set(),seen=new Set(),coverage=new Map();
 A.equal(C.roster.length,11);
 for(const row of C.roster){A.ok(!names.has(row.name));names.add(row.name);coverage.set(row.name,new Set());}
 let s=538;const rng=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 for(const [key,stage]of Object.entries(B.fieldRooms)){
  const g=field(key);
  for(let n=0;n<1200;n++){
   const [first,second]=C.waves(g,key,rng);
   A.ok(first.civilianWave538.length>=1&&first.civilianWave538.length<=3);
   A.ok(second.civilianWave538.length>=2&&second.civilianWave538.length<=4);
   for(const {contact,hp,weapon}of [...first.civilianWave538,...second.civilianWave538]){
    A.equal(C.roster[contact.pose],contact);A.ok(stage.tags.includes(contact.role));
    A.ok(contact.sex==='male'?hp>=71&&hp<=80:hp>=60&&hp<=70);
    seen.add(contact.name);coverage.get(contact.name).add(weapon);
   }
  }
 }
 A.equal(seen.size,11);
 for(const got of coverage.values())for(const weapon of [null,...C.weapons])A.ok(got.has(weapon));
});
test('Native combat moves damage enemies and civilian actions pass the native threat admission',()=>{
 const g=field(),p=g.player;g.pending=[];g.enemies=[];p.x=390;p.y=470;p.dir=1;
 const contact=C.roster[0];
 C.spawnWave(g,{civilianWave538:[{contact,hp:80,weapon:null}]});
 const e=g.enemies[0];Object.assign(e,{x:440,y:470,entry:null,cd:999,activeAt:0});
 const hp=e.hp;
 g.command('attack',{});tick(g,12);
 A.ok(e.hp<hp);A.equal(e.name,contact.name);
 tick(g,85);e.x=p.x+47;e.y=p.y;e.cd=e.stun=e.inv=0;
 let sample;
 for(let i=0;i<150&&!sample;i++){tick(g,1);sample=e.act?.civilianAttack538?e.act:null;}
 A.ok(sample);
 A.ok(['hook','frontKick'].includes(sample.name));A.ok(!sample.armor&&!sample.cinematic);
});
test('Each civilian equipment slot resolves to a valid native attack family',()=>{
 const g=field(),c=C.roster[0];g.enemies=[];g.pending=[];
 for(const weapon of C.weapons){
  C.spawnWave(g,{civilianWave538:[{contact:c,hp:77,weapon}]});
  const e=g.enemies.pop(),a=C.loadout(e);
  A.ok(a.reach>0&&a.damage>0&&a.time>0,weapon);
  A.equal(e.weapon,weapon);
 }
});
test('An armed civilian spends ammunition through the native projectile path',()=>{
 const g=field(),c=C.roster[0],p=g.player;
 g.pending=[];g.enemies=[];p.x=465;p.y=480;p.inv=0;
 C.spawnWave(g,{civilianWave538:[{contact:c,hp:75,weapon:'pistol'}]});
 const e=g.enemies[0];
 Object.assign(e,{x:265,y:480,entry:null,activeAt:0,cd:0});
 let fired=false;
 for(let i=0;i<200&&!fired;i++){
  tick(g,1);
  fired=g.projectiles.some(b=>b.owner===e&&b.jesseBullet);
 }
 A.ok(fired);A.equal(e.ammo,2);
});
