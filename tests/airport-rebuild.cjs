'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../tools/qa242/runtime.cjs');
const {requireCanvas}=require('../tools/fighter-render/prerequisites.cjs');
const {N,sb}=load(423);
const H=N.Airport309;

function importFile(file){
 vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
}
const game=()=>{
 const g=new N.Brawler();
 g.downtown345=g.uptownReview=true;
 return g;
};

function playtestStarts(){
 // The view-only practice gate is the last wrapper in Downtown345.
 const g=game();
 for(const [i,d] of H.levels.entries()){
  assert(N.Downtown345.playtestScene(sb.NeonScenes71.scenes.find(s=>s.id===d.id)));
  assert(sb.NeonScenes71.start(g,d.id));
  assert.equal(H.section(g),i);
  assert.equal(g.zoneDefinition.id,d.id);
  assert.equal(H.portals(g).length,0,'doors unlock only after the encounter');
  assert.equal(g.pending.length,H.plans[i].length);
  assert.equal(g.groundBounds.max,514);
 }
 assert(sb.NeonScenes71.start(g,'restaurant'));
 assert(!H.active(g),'returning to Downtown clears the airport state');
 const entry=fs.readFileSync('dist/downtown360.html','utf8'),ui=fs.readFileSync('dist/game360.js','utf8');
 assert(entry.includes('airport-art-view.js'));
 assert(ui.includes('game.airport309?Airport309.sceneId(game)'));
 assert(ui.includes('game.airport309?begin(game.zone,Airport309.sceneId(game)'));
 const highway=game();
 N.Highway234.start(highway,1);
 highway.player.hp=72;
 highway.player.defense=63;
 const player=highway.player,environment=highway.environment156;
 Object.assign(highway,{zoneClear:true,enemies:[],pending:[]});
 assert(N.Highway234.travel(highway,3),'the native Exit 18 route starts');
 for(let i=0;i<120&&highway.transition;i++)highway.tick(1/60,{});
 assert(H.active(highway)&&H.section(highway)===0&&!highway.transition,'Exit 18 reaches the rebuilt terminals');
 assert.equal(highway.player,player);
 assert.equal(highway.player.hp,72);
 assert.equal(highway.player.defense,63);
 assert.equal(highway.environment156,environment);
 console.log('PASS Airport',H.levels.length,'playtest starts, scene restart and native Highway Exit 18 handoff');
}

function jetHandoff(){
 assert.equal(H.levels[H.jet].name,'AIRPORT / PRIVATE JET');
 const g=game();
 H.start(g,8);
 const distinct=[g.player,g.environment156];
 Object.assign(g.player,{hp:74,defense:53});
 assert.equal(H.portals(g).length,0);
 const boarding=H.exits(8)[0];
 Object.assign(g.player,{x:boarding.x,prevX:boarding.x,y:455,prevY:455});
 g.camera=g.zoneDefinition.end-960;
 g.input={up:true};
 g.finishFinancialTick(1/60);
 assert.equal(g.transition,null,'boarding is blocked before the apron is cleared');
 Object.assign(g,{zoneClear:true,enemies:[],pending:[],encounter222:null,lockedBattle:null});
 g.finishFinancialTick(1/60);
 assert.equal(g.transition.to,H.jet);
 for(let i=0;i<180&&g.transition;i++)g.tick(1/60,{});
 assert.equal(g.transition,null);
 assert.equal(H.section(g),H.jet);
 assert.deepEqual([g.player,g.environment156],distinct);
 assert.deepEqual([g.player.hp,g.player.defense],[74,53]);
 assert.equal(g.airport309.route,'airside');
 assert(g.pending.length>=3);
 Object.assign(g.player,{x:H.cockpitX,prevX:H.cockpitX});
 g.finishFinancialTick(1/60);
 assert.equal(g.airport309.phase,'combat','the cockpit waits for the cabin encounters');
 Object.assign(g,{zoneClear:true,enemies:[],pending:[],encounter222:null,lockedBattle:null});
 Object.assign(g.player,{x:H.cockpitX-160,prevX:H.cockpitX-160});
 g.finishFinancialTick(1/60);
 assert(!g.events.some(event=>event.type==='airportCockpit429'));
 Object.assign(g.player,{x:H.cockpitX,prevX:H.cockpitX});
 g.finishFinancialTick(1/60);
 g.finishFinancialTick(1/60);
 assert.equal(g.events.filter(event=>event.type==='airportCockpit429').length,1);
 assert.equal(g.airport309.phase,'cockpit-pending');
 assert(!g.won);
 console.log('PASS native jet boarding, travel continuity, gated cockpit and the pending final opponent');
}

async function rendering(){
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
 sb.PolishedSprites={ready:Promise.resolve(),draw(){}};
 for(const file of ['stage-panels.js','scenery230.js','environment-view156.js','style310-data.js','airport332-data.js','private-jet429-view.js','airport-art-view.js'])importFile(file);
 await sb.PolishedSprites.ready;
 const art=sb.AirportRebuild,weather=sb.UrbanEnvironmentView156;
 assert.equal([...assets.keys()].filter(k=>k.startsWith('assets/airport-rebuild/')).length,16);
 assert.equal([...assets.keys()].filter(k=>k.startsWith('assets/style310/')).length,2);
 const c=createCanvas(960,540).getContext('2d');
 function draw(g,useWeather=false){
  c.clearRect(0,0,960,540);
  const layer=()=>assert.equal(g.zoneDefinition.environment.drawScenery(c,g),true);
  if(useWeather){weather.background(c,g,layer);weather.foreground(c,g,true);}
  else layer();
  return c.getImageData(0,0,960,540).data;
 }
 let positions=0,frames=0;
 for(const [i,d] of H.levels.entries()){
  const g=game();
  H.start(g,i);
  const plan=art.layout(i),max=d.end-960;
  for(const tile of plan){
   const path=i===H.jet?'assets/private-jet/'+tile.name+'.avif':'assets/airport-rebuild/'+tile.name+'-airport.avif';
   const im=assets.get(path);
   assert(im.naturalWidth>=tile.width&&im.naturalHeight>=540);
  }
  for(let x=0;x<=max;x++){
   let edge=x;
   for(const tile of plan){
    if(edge<tile.x-.0001)break;
    edge=Math.max(edge,tile.x+tile.visibleWidth);
   }
   assert(edge>=x+960-.0001,d.key+' must cover the viewport at '+x);
   positions++;
  }
  for(const camera of new Set([0,max,Math.round(max/2),...plan.slice(1).map(t=>Math.round(t.x-420))])){
   g.camera=camera;
   const data=draw(g),top=new Set(),floor=new Set();
   for(let p=0;p<data.length;p+=4){
    if(data[p+3]!==255)assert.fail(d.key+' has missing art at camera '+camera);
    const rgb=data[p]*65536+data[p+1]*256+data[p+2];
    if(p<960*30*4)top.add(rgb);
    if(p>960*475*4)floor.add(rgb);
   }
   assert(top.size>130&&floor.size>130,d.key+' must have full textured artwork');
   frames++;
  }
 }
 const jet=game();
 H.start(jet,H.jet);
 const panes=sb.PrivateJetView429.panes.filter(({x,rx})=>x-rx<960);
 assert(panes.length>=2);
 const firstJet=draw(jet);
 jet.time+=3;
 const secondJet=draw(jet);
 let differences=0;
 for(let y=0;y<540;y++)for(let x=0;x<960;x++){
  const at=(y*960+x)*4;
  if(firstJet[at]===secondJet[at]&&firstJet[at+1]===secondJet[at+1]&&firstJet[at+2]===secondJet[at+2])continue;
  assert(panes.some(p=>((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<1.15),'cloud motion stays within the jet glazing');
  differences++;
 }
 assert(differences>2000,'clouds drift past the jet windows');

 const roads=game();
 H.start(roads,0);
 const a=draw(roads);
 roads.time+=4;
 assert.notDeepEqual(draw(roads),a,'live curb traffic crosses the foreground');
 roads.environment156.setOverride({hour:12,weather:'clear',temperatureF:64});
 const dry=draw(roads,true);
 roads.environment156.setOverride({hour:23,weather:'heavySnow',temperatureF:14,windMph:30});
 roads.environment156.advance(90);
 assert(roads.environment156.effective().snowCover>0);
 assert.notDeepEqual(draw(roads,true),dry,'curb absorbs outdoor light, snow and wind');

 const bus=game();
 H.start(bus,4);
 const busWindow=art.windows(bus).panes.find(([x,,w])=>x>=0&&x+w<960);
 assert(busWindow,'the bus has visible, registered glazing');
 const [x,y,w,h]=busWindow;
 const px=(Math.round(y+h/2)*960+Math.round(x+w/2))*4;
 const cabin=(480*960+500)*4;
 const first=draw(bus,true);
 bus.time+=8;
 const second=draw(bus,true);
 assert.notDeepEqual(first.slice(px,px+4),second.slice(px,px+4),'the moving apron is visible through bus windows');
 assert.deepEqual(first.slice(cabin,cabin+4),second.slice(cabin,cabin+4),'the bus deck stays fixed');
 bus.airport309.arrivalAt=bus.time;
 bus.time+=2;
 const stopped=art.busTravel(bus);
 bus.time+=2;
 assert.equal(art.busTravel(bus),stopped,'parallax settles when shuttle brakes');
 const fork=game();
 H.start(fork,2);
 fork.camera=fork.zoneDefinition.end-960;
 const locked=draw(fork);
 Object.assign(fork,{zoneClear:true,enemies:[],pending:[]});
 const opened=draw(fork),portals=H.portals(fork);
 assert.equal(portals.length,2);
 for(const q of portals){
  const center=q.x-fork.camera;
  let differing=0;
  for(let y=378;y<406;y++)for(let x=center-43;x<center+43;x++){
   const index=(y*960+x)*4;
   if(opened[index]!==locked[index]||opened[index+1]!==locked[index+1])differing++;
  }
  assert(differing>50,'each branch shows its own go marker at the native trigger');
 }
 console.log('PASS Airport',positions,'camera positions,',frames,'render samples, curb traffic, outdoor precipitation and sheltered moving bus windows');
}

(async()=>{
 sb.NeonCombat.Practice278??={options:()=>[]};
 importFile('downtown345.js');
 playtestStarts();
 jetHandoff();
 if(!process.argv.includes('--routes-only'))await rendering();
})().catch(error=>{console.error(error);process.exitCode=1;});
