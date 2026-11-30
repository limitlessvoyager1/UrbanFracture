'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../tools/qa242/runtime.cjs');
const {requireCanvas}=require('../tools/fighter-render/prerequisites.cjs');
const {N,sb}=load(425);
const H=N.Hydro243;

function importFile(file){
 vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
}

function game(){
 const g=new N.Brawler();
 g.selectHero('orion');
 g.downtown345=g.uptownReview=true;
 return g;
}

function until(g,condition,input=()=>({}),limit=2100){
 for(let i=0;i<limit;i++){
  if(condition())return;
  g.tick(1/60,input());
 }
 assert.fail(g.zoneDefinition.id+' stalled · '+H.status(g)+' · '+g.pending.length+' pending');
}

function position(g,x,y){
 g.player.x=g.player.prevX=x;
 g.player.y=g.player.prevY=y;
 g.camera=Math.max(0,Math.min(g.zoneDefinition.end-960,x-350));
}

function clearPatrol(g,active){
 until(g,()=>g.zoneClear&&active(g),()=>{
  g.player.inv=10;
  for(const e of g.enemies){
   if(e.hp<=0||e.entry||e.dormant)continue;
   e.inv=e.wakeInv=0;
   g.damage(e,99999,1,true,{attacker:g.player,force:true,special:true});
  }
  const q=g.pending[0],s=g.hydro243||g.highway234;
  if(q&&q.at>s.progress&&g.enemies.every(e=>e.hp<=0))position(g,q.at+20,490);
  return {};
 });
}

function route(){
 for(const [k,d] of H.levels.entries()){
  const g=game();
  assert(N.Downtown345.playtestScene(sb.NeonScenes71.scenes.find(s=>s.id===d.id)));
  assert(sb.NeonScenes71.start(g,d.id));
  assert.equal(H.section(g),k);
  assert.equal(g.zoneDefinition.id,d.id);
  assert.equal(H.portals(g).length,0);
 }

 const g=game();
 assert(sb.NeonScenes71.start(g,'highway-roadworks'));
 clearPatrol(g,N.Highway234.routeReady);
 g.player.hp=91;
 g.player.defense=67;
 const player=g.player,environment=g.environment156;
 const junction=N.Highway234.portals(g).find(q=>q.to===4);
 assert.equal(junction.x,3610);
 position(g,junction.x,460);
 g.tick(1/60,{up:true});
 assert.equal(g.transition?.to,4);
 until(g,()=>H.active(g)&&!g.transition,undefined,130);
 assert.equal(H.section(g),0);
 assert.equal(g.player,player);
 assert.equal(g.environment156,environment);
 assert.equal(g.player.hp,91);
 assert.equal(g.player.defense,67);

 const lift=[];
 for(const [k,d] of H.levels.entries()){
  assert.equal(g.zoneDefinition.id,d.id);
  assert.equal(H.portals(g).length,0,'fresh patrol gates the exit');
  clearPatrol(g,H.ready);
  if(k===3)break;
  const q=H.portals(g)[0];
  assert.deepEqual([q.x,q.y],[H.door(g).x,455]);
  position(g,q.x-40,469);
  g.tick(1/60,{up:true});
  assert.equal(g.transition?.to,k+1);
  assert.equal(g.transition.phase,k===2?'boarding':'out');
  until(g,()=>!g.transition,()=>{
   if(k===2&&g.transition.phase!==lift.at(-1))lift.push(g.transition.phase);
   return {};
  },380);
 }
 assert.deepEqual(lift,['boarding','closing','ride','arrival','in']);
 assert.equal(g.hydro243.phase,'district-exit');
 assert.equal(g.won,false);
 const exit=H.portals(g)[0];
 assert.equal(exit.to,'industrial317');
 assert.equal(exit.x,H.levels[3].end-130);
 position(g,exit.x,460);
 g.tick(1/60,{up:true});
 assert(g.transition?.industrialArrival317);
 until(g,()=>N.Industrial317.active(g)&&!g.transition,undefined,130);
 assert.equal(N.Industrial317.definition(g).key,'outskirts');
 assert.equal(g.player,player);
 assert.equal(g.environment156,environment);
 assert(sb.NeonScenes71.start(g,'highway-hydro'));
 assert(H.active(g)&&H.section(g)===0);
 console.log('PASS Power Station scene selection, Highway Exit 19, shared actor/world, clear-gated doors, native lift phases and dam crest exit into Rust Lane');
}

function installRenderer(){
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
 sb.document={createElement:()=>createCanvas(1,1),documentElement:{hasAttribute:name=>name==='data-bundled-scenery'}};
 sb.matchMedia=()=>({matches:false});
 sb.NeonRoute167={paint(){}};
 for(const file of ['stage-panels.js','scenery230.js','environment-view156.js','hydro-art-view.js','hydro-view243.js'])importFile(file);
 return {createCanvas,assets};
}

function coverage({createCanvas,assets}){
 const art=sb.HydroRebuild,view=sb.HydroView243,weather=sb.UrbanEnvironmentView156;
 assert.equal(assets.size,8);
 assert([...assets.keys()].every(p=>p.startsWith('assets/hydro-rebuild/')));
 const c=createCanvas(960,540).getContext('2d');
 function draw(g,useWeather=false){
  c.clearRect(0,0,960,540);
  const layer=()=>assert(view.scene(c,g));
  if(useWeather){weather.background(c,g,layer);weather.foreground(c,g,true);}
  else layer();
  return c.getImageData(0,0,960,540).data;
 }
 let positions=0,frames=0;
 for(const [k,d] of H.levels.entries()){
  const g=game();
  H.start(g,k);
  const plan=art.layout(k),max=d.end-960;
  for(const tile of plan){
   const image=assets.get('assets/hydro-rebuild/'+tile.name+'-hydro.avif');
   assert(image.naturalWidth>=tile.width&&image.naturalHeight>=540);
  }
  for(let x=0;x<=max;x++){
   let edge=x;
   for(const tile of plan){
    if(edge<tile.x-0.0001)break;
    edge=Math.max(edge,tile.x+tile.visibleWidth);
   }
   assert(edge>=x+960-0.0001,d.key+' full viewport coverage at '+x);
   positions++;
  }
  for(const camera of new Set([0,max,Math.round(max/2),Math.round(plan[1].x-420)])){
   g.camera=camera;
   const pixels=draw(g),top=new Set(),ground=new Set();
   for(let p=0;p<pixels.length;p+=4){
    if(pixels[p+3]!==255)assert.fail(d.key+' transparent background at camera '+camera);
    const rgb=pixels[p]*65536+pixels[p+1]*256+pixels[p+2];
    if(p<960*30*4)top.add(rgb);
    if(p>960*480*4)ground.add(rgb);
   }
   assert(top.size>130&&ground.size>130,d.key+' requires textured edges');
   frames++;
  }
  if(k<3){
   assert(Math.abs(art.paintedDoorX(k)-H.door(g).x)<15,'the painted doorway aligns with the native input socket');
   g.camera=max;
   const x=Math.round(H.door(g).x-g.camera),before=draw(g);
   Object.assign(g,{zoneClear:true,enemies:[],pending:[]});
   const after=draw(g);
   assert(H.portals(g).length===1);
   const led=(399*960+x+72)*4;
   assert.notDeepEqual(after.slice(led,led+4),before.slice(led,led+4),'door indicator follows native clear state');
  }
 }

 for(const k of [0,1,2,3]){
  const g=game();
  H.start(g,k);
  g.environment156.setOverride({hour:12,weather:'clear',temperatureF:65});
  const dry=draw(g,true),floor=(503*960+500)*4;
  g.environment156.setOverride({hour:23,weather:k===3?'heavySnow':'heavyRain',temperatureF:k===3?16:46,windMph:28});
  g.environment156.advance(90);
  const storm=draw(g,true);
  if(k<2){
   assert(art.windows(g).panes.length>0);
   assert.notDeepEqual(storm,dry);
   assert.deepEqual(storm.slice(floor,floor+4),dry.slice(floor,floor+4),'the windowed rooms stay dry');
  }else if(k===2)assert.deepEqual(storm,dry,'the sealed pressure gallery stays dry');
  else{
   assert(g.environment156.effective().snowCover>0);
   assert.notDeepEqual(storm,dry,'the dam receives dynamic outdoor weather');
  }
 }
 const lift=game();
 H.start(lift,2);
 for(const phase of ['closing','ride','arrival']){
  c.clearRect(0,0,960,540);
  lift.transition={hydro243:true,phase};
  lift.hydro243.elevator={phase,progress:.75};
  assert(view.ride(c,lift));
  const frame=c.getImageData(0,0,960,540).data;
  assert(frame.every((value,i)=>i%4!==3||value===255),'full lift scene during '+phase);
 }
 console.log('PASS Power Station',positions,'camera positions,',frames,'renders, native door indicators, sheltered glass and gallery, weather on the dam and full lift presentation');
}

(async()=>{
 sb.NeonCombat.Practice278??={options:()=>[]};
 importFile('downtown345.js');
 const fixture=installRenderer();
 await sb.HydroView243.ready;
 route();
 coverage(fixture);
})().catch(error=>{console.error(error);process.exitCode=1;});
