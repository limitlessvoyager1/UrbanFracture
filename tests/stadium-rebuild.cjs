'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../tools/qa242/runtime.cjs');
const {requireCanvas}=require('../tools/fighter-render/prerequisites.cjs');
const {N,sb}=load(426);
const S=N.Stadium237,B=N.Baylor237;

function include(file){
 vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
}
function game(){
 const g=new N.Brawler();
 g.selectHero('orion');
 g.downtown345=g.uptownReview=true;
 return g;
}
function until(g,done,input=()=>({}),limit=2400){
 for(let i=0;i<limit;i++){
  if(done())return;
  g.tick(1/60,input());
 }
 assert.fail(g.zoneDefinition.id+' stalled · '+S.status(g)+' · '+g.pending.length+' pending');
}
function position(g,x,y){
 g.player.x=g.player.prevX=x;
 g.player.y=g.player.prevY=y;
 g.camera=Math.max(0,Math.min(g.zoneDefinition.end-960,x-(g.zoneDefinition.reverse?610:350)));
}
function defeat(g,e){
 e.inv=e.wakeInv=0;
 g.damage(e,99999,1,true,{attacker:g.player,force:true,special:true});
}
function clear(g,ready){
 until(g,()=>ready(g),()=>{
  g.player.inv=10;
  for(const e of g.enemies)if(e.hp>0&&!e.entry&&!e.dormant&&!B.is(e))defeat(g,e);
  const q=g.pending[0],s=g.stadium237||g.highway234;
  if(q&&q.at>s.progress&&g.enemies.every(e=>e.hp<=0||B.is(e))){
   position(g,g.zoneDefinition.reverse?g.zoneDefinition.end-q.at-30:q.at+30,485);
  }
  return {};
 });
}
function takeDoor(g,to){
 assert(!S.travel(g,to),'patrol guards the exit');
 clear(g,S.routeReady);
 const q=S.portals(g).find(row=>row.to===to);
 assert(q);
 position(g,q.x,463);
 g.tick(1/60,{up:true});
 assert.equal(g.transition?.to,to);
 until(g,()=>!g.transition,undefined,220);
 assert.equal(S.section(g),to);
}
function route(){
 for(const [k,d] of S.levels.entries()){
  const g=game();
  assert(N.Downtown345.playtestScene(sb.NeonScenes71.scenes.find(row=>row.id===d.id)));
  assert(sb.NeonScenes71.start(g,d.id));
  assert.equal(S.section(g),k);
 }
 for(const to of [4,5]){
  const g=game();
  assert(sb.NeonScenes71.start(g,'highway-roadworks'));
  clear(g,stage=>stage.zoneClear&&N.Highway234.routeReady(stage));
  const q=N.Highway234.portals(g).find(row=>row.stadium237);
  assert.equal(q.x,2370);
  const player=g.player,env=g.environment156;
  player.hp=93;player.defense=68;
  position(g,q.x+66,470);
  g.tick(1/60,{up:true});
  assert(g.transition?.stadiumCampaign237);
  until(g,()=>S.active(g)&&!g.transition,undefined,140);
  assert.equal(S.section(g),0);
  assert.equal(g.player,player);
  assert.equal(g.environment156,env);
  assert.equal(g.player.hp,93);
  assert.equal(g.player.defense,68);

  for(const next of [1,2,3])takeDoor(g,next);
  assert(S.cabin240(g));
  g.tick(1/60,{});
  g.tick(1/60,{[to===4?'up':'down']:true});
  assert.equal(g.stadium237.elevator240.selected,to);
  assert(g.attackInput(true,{}));
  const phases=[];
  until(g,()=>!g.transition,()=>{
   if(g.transition.phase!==phases.at(-1))phases.push(g.transition.phase);
   return {};
  },290);
  assert.deepEqual(phases,['closing','ride','arrival','out','in']);
  assert.equal(S.section(g),to);
  if(to===5)takeDoor(g,6);
  takeDoor(g,7);
  assert.equal(g.zoneDefinition.end,6600);
  assert.equal(g.pending.length,12);
  const boss=g.stadium237.boss;
  assert(boss.dormant&&boss.hp===450);
  clear(g,()=>!g.pending.length&&g.enemies.every(e=>e.hp<=0||e===boss)&&g.settledDefeats()&&!N.LockedBattles222.active(g));
  position(g,6150,480);
  until(g,()=>g.stadium237.phase==='boss',undefined,150);
  assert.equal(S.section(g),7);
  assert(!boss.dormant);
  assert.equal(g.enemies.filter(e=>e.hp>0).length,1);
  until(g,()=>g.time>=boss.activeAt);
  defeat(g,boss);
  until(g,()=>g.stadium237.phase==='complete'&&g.levelClear,undefined,360);
  assert.equal(g.events.filter(e=>e.type==='stadiumComplete237').length,1);
  assert.equal(g.player,player);
  assert.equal(g.environment156,env);
 }
 console.log('PASS Rhinos Stadium nine scene starts, Highway Exit 18B, both elevator branches, one continuous field and the 450 HP Baylor finale');
}

function renderer(){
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
 sb.PolishedSprites={ready:Promise.resolve(),draw(){}};
 for(const file of ['stage-panels.js','scenery230.js','environment-view156.js','baylor-data237.js','baylor-view237.js',
  'stadium313-data.js','fans-data237.js','fans332-data.js','stadium-art-view.js','stadium-view237.js','enemy313-data.js','enemy-view313.js'])include(file);
 return {createCanvas,assets};
}

function coverage({createCanvas,assets}){
 const art=sb.StadiumRebuild,view=sb.StadiumView237,weather=sb.UrbanEnvironmentView156;
 assert.equal([...assets].filter(([p])=>p.startsWith('assets/stadium-rebuild/')).length,13);
 assert.equal([...assets].filter(([p])=>/assets\/stadium\/(?:fans|baylor)/.test(p)).length,21);
 const c=createCanvas(960,540).getContext('2d');
 function draw(g,{climate=false,people=false}={}){
  c.clearRect(0,0,960,540);
  const layer=()=>assert.equal(view.scene(c,g),true);
  if(climate){weather.background(c,g,layer);weather.foreground(c,g,true);}
  else layer();
  if(people)view.people(c,g);
  return c.getImageData(0,0,960,540).data;
 }
 let positions=0,frames=0;
 for(const [k,d] of S.levels.entries()){
  const g=game();
  S.start(g,k);
  const plan=art.layout(k),max=d.end-960,offset=k===8?art.fieldOffset:0;
  for(const tile of plan){
   const image=assets.get('assets/stadium-rebuild/'+tile.name+'-rhinos.avif');
   assert(image.naturalWidth>=tile.width&&image.naturalHeight>=540);
  }
  for(let x=offset;x<=max+offset;x++){
   let edge=x;
   for(const tile of plan){
    if(edge<tile.x-0.0001)break;
    edge=Math.max(edge,tile.x+tile.visibleWidth);
   }
   assert(edge>=x+960-0.0001,d.key+' full viewport coverage at '+x);
   positions++;
  }
  const samples=new Set([0,max,Math.round(max/2),...plan.slice(1).map(tile=>Math.round(tile.x-420-offset))]);
  for(const camera of samples){
   if(camera<0||camera>max)continue;
   g.camera=camera;
   const pixels=draw(g),top=new Set(),ground=new Set();
   for(let p=0;p<pixels.length;p+=4){
    if(pixels[p+3]!==255)assert.fail(d.key+' transparent background at '+camera);
    const rgb=pixels[p]*65536+pixels[p+1]*256+pixels[p+2];
    if(p<960*30*4)top.add(rgb);
    if(p>960*480*4)ground.add(rgb);
   }
   assert(top.size>130&&ground.size>130,d.key+' has textured artwork at both edges');
   frames++;
  }
 }
 const field=game(),east=game();
 S.start(field,7);
 S.start(east,8);
 field.camera=5100;east.camera=1100;
 assert.deepEqual(draw(field),draw(east),'end zone practice shows exactly the same field and markings');

 const crowd=game();
 S.start(crowd,0);
 const empty=draw(crowd),withCrowd=draw(crowd,{people:true});
 assert.notDeepEqual(withCrowd,empty);
 const actors=N.StadiumCivil313.state(crowd).rows;
 assert(actors.some(q=>q.render313));
 assert(actors.every(q=>q.y===432&&q.height===193));

 const lift=game();
 S.start(lift,3);
 const vip=draw(lift);
 assert(S.choose240(lift,5));
 assert.notDeepEqual(draw(lift),vip);
 assert(S.confirm240(lift));
 assert.notDeepEqual(draw(lift),vip);

 const boss=east.stadium237.boss;
 for(const walk of [0,1]){
  boss.walk=walk;
  boss.dormant=false;
  c.clearRect(0,0,960,540);
  c.save();c.translate(400,480);
  assert(sb.PolishedSprites.draw(c,boss,east.time));
  c.restore();
  const pixels=c.getImageData(280,245,240,250).data;
  let opaque=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>128)opaque++;
  assert(opaque>1200,'Baylor renders in both guard and gait');
 }

 const suite=game();
 S.start(suite,4);
 assert(art.windows(suite).panes.length);
 suite.environment156.setOverride({hour:12,weather:'clear',temperatureF:60});
 const dry=draw(suite,{climate:true}),floor=(489*960+440)*4;
 suite.environment156.setOverride({hour:23,weather:'heavyRain',temperatureF:53});
 suite.environment156.advance(75);
 const storm=draw(suite,{climate:true});
 assert.notDeepEqual(storm,dry);
 assert.deepEqual(storm.slice(floor,floor+4),dry.slice(floor,floor+4),'suites stay dry');

 field.environment156.setOverride({hour:12,weather:'clear',temperatureF:64});
 const summer=draw(field,{climate:true});
 field.environment156.setOverride({hour:23,weather:'heavySnow',temperatureF:15,windMph:29});
 field.environment156.advance(90);
 assert(field.environment156.effective().snowCover>0);
 assert.notDeepEqual(draw(field,{climate:true}),summer);
 console.log('PASS Rhinos Stadium',positions,'camera positions,',frames,'renders, shared field, live crowd and Baylor sprites, weather and lift selection');
}

(async()=>{
 sb.NeonCombat.Practice278??={options:()=>[]};
 include('downtown345.js');
 route();
 if(process.argv.includes('--routes-only'))return;
 const fixture=renderer();
 await sb.PolishedSprites.ready;
 await sb.StadiumView237.ready;
 coverage(fixture);
})().catch(error=>{console.error(error);process.exitCode=1;});
