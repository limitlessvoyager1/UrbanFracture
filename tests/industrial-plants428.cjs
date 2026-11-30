'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../tools/qa242/runtime.cjs');
const {requireCanvas}=require('../tools/fighter-render/prerequisites.cjs');
const {N,sb}=load(428);
const H=N.Industrial317,D=sb.IndustrialPlants428Data,M=N.IndustrialPlants428;

function importFile(file){
 vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
}
function fresh(key,hero='orion'){
 const g=new N.Brawler();
 g.selectHero(hero);
 g.downtown345=g.uptownReview=true;
 const scene=sb.NeonScenes71.scenes.find(s=>s.id==='industrial-'+key);
 assert(N.Downtown345.playtestScene(scene));
 assert(sb.NeonScenes71.start(g,scene.id));
 return g;
}
function clear(g){
 Object.assign(g,{enemies:[],pending:[],zoneClear:true,encounter222:null,lockedBattle:null});
 g.player.stun=g.player.cd=0;
}
function sit(f,x,y){
 Object.assign(f,{x,prevX:x,y,prevY:y});
}
function stand(g,x,y){
 sit(g.player,x,y);
 g.camera=N.clamp(x-350,0,g.zoneDefinition.end-960);
}
function moveThrough(g,to,hz=60){
 const q=H.portals(g).find(p=>p.to===to);
 assert(q,'expected portal to '+to+' from '+H.definition(g).key+' '+JSON.stringify({clear:g.zoneClear,enemies:g.enemiesRemaining,settled:g.settledDefeats(),locked:!!g.lockedBattle,stun:g.player.stun,defeated:g.player.hp,flight:!!g.player.flight,down:g.player.down,action:g.player.act}));
 g.tick(1/hz,{});
 stand(g,q.x,q.y);
 const hero=g.player,environment=g.environment156;
 g.tick(1/hz,{[q.direction]:true});
 assert(g.transition?.industrial317,'native direction takes '+to);
 const phases=[];
 for(let i=0;g.transition&&i<hz*5;i++){
  if(phases.at(-1)!==g.transition.phase)phases.push(g.transition.phase);
  g.tick(1/hz,{});
 }
 assert.equal(H.definition(g).key,to);
 assert.equal(g.player,hero);
 assert.equal(g.environment156,environment);
 assert.equal(g.won,false);
 assert.equal(g.transition,null);
 return phases;
}

function routes(){
 for(const [plant,gate] of Object.entries(D.entrances)){
  const g=fresh(gate);
  const main=plant+'-main',upper=plant+'-catwalk',lower=plant+'-lower',far=plant+'-far';
  g.player.hp=83;
  moveThrough(g,main);
  assert.equal(g.player.hp,83);
  assert.equal(H.portals(g).length,0,'authored encounters gate forward progress');
  clear(g);
  const item=g.items[0];
  item.gone=true;
  moveThrough(g,upper,30);
  clear(g);
  moveThrough(g,far,60);
  clear(g);
  assert.deepEqual(moveThrough(g,lower,120),['out','plantLift','in']);
  clear(g);
  assert.deepEqual(moveThrough(g,main),['out','plantLift','in']);
  assert(!g.items.some(q=>q.id===item.id&&!q.gone),'returning to a cleared floor keeps item receipts');
  moveThrough(g,far);
  moveThrough(g,main);
  moveThrough(g,gate);
 }
 for(const [key,floor] of Object.entries(D.floors)){
  const g=fresh(key);
  assert.deepEqual(Array.from(g.pending,e=>e.type),Array.from(floor.enemies));
  assert.equal(g.zoneDefinition.outdoor,false);
  assert(g.pending.every(q=>!['boss','bouncer','gangster'].includes(q.type)));
  for(const item of g.items)for(const hazard of [...floor.pits??[],...floor.spills??[],...floor.presses??[]]){
   assert(Math.abs(item.x-hazard.x)>hazard.w/2||Math.abs(item.y-hazard.y)>hazard.h/2,'supplies stay reachable');
  }
 }
}

function hazards(){
 for(const key of ['chemical-main','smelter-main']){
  const g=fresh(key,'broxton'),p=g.player,pit=D.floors[key].pits[0];
  clear(g);g.testingUnlimited=false;g.lives=3;
  stand(g,pit.x,pit.y);
  p.inv=p.wakeInv=3;
  g.tick(1/60,{});
  assert.equal(p.hp,0,'native tick kills full-health hero at contact');
  assert.equal(p.pitFall202.industrial428,true);
  for(let i=0;i<75;i++)g.tick(1/60,{});
  assert.equal(g.lives,2);
  assert.equal(p.hp,p.maxHp);
  assert(!p.pitFall202);
  assert(Math.abs(p.y-pit.y)>pit.h/2,'native respawn is safely outside the opening');
  const foe=N.actor('thug',pit.x-115,pit.y);
  stand(g,pit.x-180,pit.y);
  g.enemies=[foe];
  assert(g.launch(foe,1,8,0,'backThrow'),'native throw commits');
  assert(foe.flight);
  for(let i=0;i<50;i++)g.tick(1/60,{});
  assert.equal(foe.hp,0,'enemy falls at end of actual throw trajectory');
  assert(foe.pitGone202);
  const mobile=N.actor('thug',pit.x-pit.w/2+6,pit.y);
  mobile.prevX=pit.x-pit.w/2-3;
  g.enemies=[mobile];
  M.tick(g,1/60);
  assert.equal(mobile.hp,mobile.maxHp,'uncommitted enemy avoids the ledge');
  Object.assign(p,{jump:.36,jumpTotal:.68,jumpVx:0,jumpVy:0});
  stand(g,pit.x,pit.y);
  M.tick(g,1/60);
  assert.equal(p.hp,p.maxHp,'the open surface can be cleared airborne');
 }
 const doomed=fresh('smelter-main'),pit=D.floors['smelter-main'].pits[0];
 clear(doomed);doomed.testingUnlimited=false;doomed.lives=1;
 stand(doomed,pit.x,pit.y);
 for(let i=0;i<75;i++)doomed.tick(1/60,{});
 assert.equal(doomed.lives,0);
 assert.equal(doomed.playing,false);

 const chemical=fresh('chemical-main'),spill=D.floors['chemical-main'].spills[0];
 clear(chemical);
 const e=N.actor('thug',spill.x,spill.y),p=chemical.player;
 chemical.enemies=[e];
 sit(p,spill.x,spill.y);
 M.tick(chemical,1/60);
 assert.equal(p.hp,p.maxHp-3);
 assert.equal(e.hp,e.maxHp-3);
 chemical.time+=.4;
 M.tick(chemical,1/60);
 assert.equal(p.hp,p.maxHp-3,'spill has an .8 second interval');
 chemical.time+=.5;
 M.tick(chemical,1/60);
 assert.equal(p.hp,p.maxHp-6);
 assert.equal(e.hp,e.maxHp-6);

 const assembly=fresh('assembly-main'),hero=assembly.player,layout=D.floors['assembly-main'];
 clear(assembly);
 const [east,west]=layout.belts;
 const actor=N.actor('dockWorker',west.x,west.y);
 assembly.enemies=[actor];
 sit(hero,east.x,east.y);
 assembly.time=3;
 M.tick(assembly,1/30);
 assert(hero.x>east.x&&actor.x<west.x,'opposing belts move actors in both directions');
 const press=layout.presses[0];
 sit(hero,press.x,press.y);sit(actor,press.x,press.y);
 assembly.time=.2-press.phase+4.8;
 M.tick(assembly,1/60);
 assert.equal(hero.hp,hero.maxHp,'warning does not damage');
 assembly.time=1.2-press.phase+4.8;
 M.tick(assembly,1/60);
 const loss=Math.round(hero.maxHp*.44);
 assert.equal(hero.hp,hero.maxHp-loss);
 assert.equal(actor.hp,actor.maxHp-Math.round(actor.maxHp*.44));
 M.tick(assembly,1/60);
 assert.equal(hero.hp,hero.maxHp-loss,'one strike per press cycle');
 assembly.time+=4.8;hero.hp=9;
 sit(hero,press.x,press.y);
 M.tick(assembly,1/60);
 assert.equal(hero.hp,1,'the press inflicts major damage and leaves one HP');
}

async function artwork(){
 const {createCanvas,Image}=requireCanvas(),assets=new Map();
 sb.window=sb;
 sb.Image=class LocalImage extends Image{
  set src(path){
   this.path=path;
   super.src=fs.readFileSync('dist/'+path.split('?')[0]);
   assets.set(path,this);
  }
  get src(){return this.path;}
 };
 sb.document={createElement:()=>createCanvas(1,1)};
 sb.matchMedia=()=>({matches:false});
 sb.PolishedSprites={ready:Promise.resolve()};
 for(const file of ['stage-panels.js','industrial317-data.js','industrial-art-view.js','industrial-plants428-view.js','industrial-view317.js'])importFile(file);
 const view=sb.IndustrialView317,plantView=sb.IndustrialPlantsView428;
 await view.ready;
 const c=createCanvas(960,540).getContext('2d');
 assert.equal([...assets.keys()].filter(k=>k.includes('assets/industrial-plants/')).length,6);
 function frame(g){
  c.clearRect(0,0,960,540);
  assert(view.scene(c,g));
  return c.getImageData(0,0,960,540).data;
 }
 let positions=0,renders=0;
 for(const [key,floor] of Object.entries(D.floors)){
  const g=fresh(key),max=floor.width-960,plan=plantView.layout(key);
  for(let x=0;x<=max;x++){
   let edge=x;
   for(const tile of plan){
    if(tile.x>edge+.00001)break;
    edge=Math.max(edge,tile.x+tile.visibleWidth);
   }
   assert(edge>=x+960-.00001,key+' coverage at '+x);
   positions++;
  }
  for(const camera of [0,Math.round(max/2),max]){
   g.camera=camera;
   const pixels=frame(g),top=new Set(),bottom=new Set();
   for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+3]!==255)assert.fail(key+' has unpainted scenery at '+camera);
    const rgb=pixels[i]*65536+pixels[i+1]*256+pixels[i+2];
    if(i<960*32*4)top.add(rgb);
    if(i>960*490*4)bottom.add(rgb);
   }
   assert(top.size>90&&bottom.size>120,key+' needs full-height art');
   renders++;
  }
  if(floor.art.endsWith('upper')||floor.art==='smelter-lower'||floor.art==='assembly-lower'){
   g.camera=0;g.time=1.35;
   const before=frame(g).slice(160*960*4,410*960*4);
   g.time+=1.7;
   assert.notDeepEqual(frame(g).slice(160*960*4,410*960*4),before,key+' background machinery moves');
  }
  g.transition={industrial317:true,phase:'plantLift',t:1.1,lift:-1};
  c.clearRect(0,0,960,540);plantView.ride(c,g);
  assert.equal(c.getImageData(5,5,1,1).data[3],255);
 }
 console.log('PASS plants artwork',positions,'camera positions,',renders,'frames and animated machinery');
}

(async()=>{
 N.Practice278??={options:()=>[]};
 importFile('downtown345.js');
 routes();
 hazards();
 await artwork();
 console.log('PASS plants routes, bidirectional lifts, native throws, lethal falls, life/respawn, timed shared corrosion, opposed belts, and nonlethal presses');
})().catch(e=>{console.error(e);process.exitCode=1;});
