'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../tools/qa242/runtime.cjs');
const {requireCanvas}=require('../tools/fighter-render/prerequisites.cjs');
const {N,sb}=load(424);
const H=N.Highway234;

function importFile(file){
 vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
}

function game(hero='orion'){
 const g=new N.Brawler();
 g.selectHero(hero);
 g.downtown345=g.uptownReview=true;
 return g;
}

function until(g,condition,input=()=>({}),limit=1800){
 for(let i=0;i<limit;i++){
  if(condition())return;
  g.tick(1/60,input());
 }
 assert.fail(g.zoneDefinition.id+' stalled with '+g.pending.length+' pending and '+g.enemiesRemaining+' enemies');
}

function position(g,x,y){
 g.player.x=g.player.prevX=x;
 g.player.y=g.player.prevY=y;
 g.camera=Math.max(0,Math.min(g.zoneDefinition.end-960,x-350));
}

function clearPatrol(g){
 until(g,()=>H.routeReady(g)&&g.zoneClear,()=>{
  g.player.inv=10;
  for(const e of g.enemies){
   if(e.hp<=0||e.entry||e.dormant)continue;
   e.inv=e.wakeInv=0;
   g.damage(e,99999,1,true,{attacker:g.player,force:true,special:true});
  }
  const q=g.pending[0];
  if(q&&q.at>g.highway234.progress&&g.enemies.every(e=>e.hp<=0))position(g,q.at+20,490);
  return {};
 });
}

function choose(g,to){
 const q=H.portals(g).find(p=>p.to===to);
 assert(q,'a cleared encounter offers its actual route');
 position(g,q.x,460);
 g.tick(1/60,{[q.direction]:true});
 assert.equal(g.transition?.to,to);
 until(g,()=>!g.transition,undefined,110);
}

function progression(){
 const preview=game();
 for(const d of H.levels){
  assert(N.Downtown345.playtestScene(sb.NeonScenes71.scenes.find(s=>s.id===d.id)));
  assert(sb.NeonScenes71.start(preview,d.id));
  if(d.key==='airport')assert(N.Airport309.active(preview),'Exit 18 uses the active Airport');
  else assert.equal(preview.zoneDefinition.id,d.id);
 }

 const g=game();
 assert(sb.NeonScenes71.start(g,'prison-warden'));
 until(g,()=>N.Prison224.portals(g).some(q=>q.highway234),undefined,1200);
 position(g,1150,480);
 until(g,()=>H.active(g)&&!g.transition,()=>({right:true}),160);
 assert.equal(H.section(g),0);
 const hero=g.player,environment=g.environment156;
 assert.equal(H.portals(g).length,0);
 clearPatrol(g);
 const first={enemies:g.enemies,props:g.props,pending:g.pending,encounter222:g.encounter222};
 const supplies=[...g.items];
 choose(g,2);
 assert.equal(H.section(g),2);
 assert.equal(g.zoneDefinition.outdoor,false);
 assert.equal(H.portals(g).length,0);
 clearPatrol(g);
 assert.equal(g.items.filter(q=>q.highwayReward234==='trailer').length,2);
 choose(g,0);
 for(const key of Object.keys(first))assert.equal(g[key],first[key]);
 assert(supplies.every(item=>g.items.includes(item)),'the original roadside supplies are restored');
 assert(!H.portals(g).some(q=>q.to===2),'the cleared trailer remains cleared');
 choose(g,1);
 assert.equal(H.section(g),1);
 clearPatrol(g);
 const roadwork=g.props;
 choose(g,4);
 assert.equal(H.section(g),4,'Exit 19 displays its rebuilt arrival in the private build');
 choose(g,1);
 assert.equal(g.props,roadwork);
 assert.equal(g.environment156,environment);
 assert.equal(g.player,hero);
 g.player.hp=91;
 g.player.defense=67;
 choose(g,3);
 assert(N.Airport309.active(g)&&N.Airport309.section(g)===0);
 assert.equal(g.player,hero);
 assert.equal(g.player.hp,91);
 assert.equal(g.player.defense,67);
 assert.equal(g.environment156,environment);
 const source=game();
 source.uptownReview=false;
 H.start(source,1);
 clearPatrol(source);
 choose(source,4);
 assert(N.Hydro243.active(source),'the full source campaign keeps the original Power Station handoff');
 console.log('PASS Highway Scene Select, Prison handoff, trailer encounter and state restore, Airport handoff and both Exit 19 presentations');
}

function hazards(){
 const g=game();
 H.start(g,0);
 const q=H.holes[0][0];
 Object.assign(g.player,{x:q.x+20,prevX:q.x-100,y:q.y,inv:0});
 const hp=g.player.hp;
 H.hazards(g,0);
 assert(g.player.pitFall202);
 for(let i=0;i<39;i++)H.hazards(g,1/60);
 assert(!g.player.pitFall202);
 assert.equal(g.player.hp,hp-12);
 assert.equal(g.player.inv,1);
 assert(Math.abs(g.player.x-q.x)>q.w/2||Math.abs(g.player.y-q.y)>q.h/2);
 const car=g.props[0];
 car.hp=0;
 g.revealFurniture(car);
 g.revealFurniture(car);
 assert.equal(g.items.filter(item=>item.highwayReward234==='vehicle').length,1);
 assert(!car.solid);
 console.log('PASS Highway pit collision, 12 HP fall, one-second protection and one reward per vehicle');
}

async function coverage(){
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
 for(const file of ['stage-panels.js','scenery230.js','environment-view156.js','highway-vehicles234-data.js','highway-art-view.js','highway-view234.js'])importFile(file);
 const art=sb.HighwayRebuild,view=sb.HighwayView234,weather=sb.UrbanEnvironmentView156;
 await view.ready;
 assert.equal(assets.size,7,'six rebuilt plates and the original vehicle atlas');
 assert(assets.has('assets/highway/vehicles234.webp'));
 const c=createCanvas(960,540).getContext('2d');
 function draw(g,useWeather=false,withProps=true){
  c.clearRect(0,0,960,540);
  const layer=()=>assert.equal(view.scene(c,g),true,g.zoneDefinition.id+' is an active render path');
  if(useWeather){weather.background(c,g,layer);weather.foreground(c,g,true);}
  else layer();
  if(withProps)for(const p of g.props)view.prop(c,g,p);
  return c.getImageData(0,0,960,540).data;
 }
 let positions=0,frames=0;
 for(const [i,d] of H.levels.entries()){
  const g=game();
  H.start(g,i);
  const plan=art.layout(i),max=d.end-960;
  for(const tile of plan){
   const image=assets.get('assets/highway-rebuild/'+tile.name+'-highway.avif');
   assert(image.naturalWidth>=tile.width&&image.naturalHeight>=540);
  }
  for(let x=0;x<=max;x++){
   let edge=x;
   for(const tile of plan){
    if(edge<tile.x-.0001)break;
    edge=Math.max(edge,tile.x+tile.visibleWidth);
   }
   assert(edge>=x+960-.0001,d.key+' full viewport coverage at '+x);
   positions++;
  }
  for(const camera of new Set([0,max,Math.round(max/2),...plan.slice(1).map(tile=>Math.round(tile.x-420))])){
   g.camera=camera;
   const pixels=draw(g),top=new Set(),ground=new Set();
   for(let p=0;p<pixels.length;p+=4){
    if(pixels[p+3]!==255)assert.fail(d.key+' transparent background at camera '+camera);
    const color=pixels[p]*65536+pixels[p+1]*256+pixels[p+2];
    if(p<960*30*4)top.add(color);
    if(p>960*480*4)ground.add(color);
   }
   assert(top.size>130&&ground.size>130,d.key+' has textured edges');
   frames++;
  }
 }
 const road=game();
 H.start(road,0);
 const q=H.holes[0][0];
 road.camera=460;
 let offset=(q.y*960+q.x-road.camera)*4;
 const open=draw(road);
 c.clearRect(0,0,960,540);
 assert(art.draw(c,road));
 assert.notDeepEqual(open.slice(offset,offset+4),c.getImageData(0,0,960,540).data.slice(offset,offset+4),'painted gap coincides with the native pit');
 road.camera=100;
 const intact=draw(road);
 road.props[0].hp=0;
 assert.notDeepEqual(draw(road),intact,'destroying a vehicle visibly changes its sprite');
 road.environment156.setOverride({hour:12,weather:'clear',temperatureF:65});
 const dry=draw(road,true);
 road.environment156.setOverride({hour:23,weather:'heavySnow',temperatureF:18,windMph:30});
 road.environment156.advance(90);
 assert(road.environment156.effective().snowCover>0);
 assert.notDeepEqual(draw(road,true),dry);
 const trailer=game();
 H.start(trailer,2);
 trailer.environment156.setOverride({hour:12,weather:'clear',temperatureF:65});
 const sheltered=draw(trailer,true);
 trailer.environment156.setOverride({hour:23,weather:'heavyRain',temperatureF:50,windMph:35});
 trailer.environment156.advance(60);
 assert.deepEqual(draw(trailer,true),sheltered,'the trailer remains sheltered');
 console.log('PASS Highway',positions,'camera positions,',frames,'renders, aligned hazards, vehicle state, outdoor rain/snow and sheltered trailer');
}

(async()=>{
 sb.NeonCombat.Practice278??={options:()=>[]};
 importFile('downtown345.js');
 progression();
 hazards();
 if(!process.argv.includes('--routes-only'))await coverage();
})().catch(e=>{console.error(e);process.exitCode=1;});
