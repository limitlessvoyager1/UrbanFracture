'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../tools/qa242/runtime.cjs');
const {requireCanvas}=require('../tools/fighter-render/prerequisites.cjs');
const {N,sb}=load(422);
const H=N.Feds316;

function game(hero='reina'){
  const g=new N.Brawler();
  g.selectHero(hero);
  g.downtown345=g.uptownReview=true;
  return g;
}

function start(key){
  const g=game();
  assert(sb.NeonScenes71.start(g,H.levels[H.index(key)].id));
  assert.equal(H.definition(g).key,key);
  return g;
}

function until(g,done,input=()=>({}),limit=1700){
  for(let i=0;i<limit;i++){
    if(done())return;
    g.tick(1/60,input());
  }
  assert.fail('Feds route stalled at '+H.definition(g)?.key+' · '+H.status(g)+' · pending '+g.pending.length);
}

function position(g,x,y){
  g.player.x=g.player.prevX=x;
  g.player.y=g.player.prevY=y;
  g.camera=Math.max(0,Math.min(g.zoneDefinition.end-960,x-350));
}

function defeat(g,e){
  e.inv=e.wakeInv=0;
  g.damage(e,99999,1,true,{attacker:g.player,force:true,special:true});
}

function clearPatrol(g){
  until(g,()=>g.zoneClear&&g.settledDefeats()&&!g.pending.length,()=>{
    g.player.inv=10;
    for(const e of g.enemies){
      if(e.hp>0&&!e.entry&&!e.dormant)defeat(g,e);
    }
    const q=g.pending[0];
    if(q&&g.feds316.progress<q.at&&g.enemies.every(e=>e.hp<=0))position(g,q.at+10,505);
    return {};
  });
}

function go(g,k){
  assert(!H.travel(g,k),'a living patrol blocks the route');
  clearPatrol(g);
  useDoor(g,k);
}

function useDoor(g,k){
  until(g,()=>H.ready(g));
  const q=H.portals(g).find(q=>q.to===k);
  assert(q,'found native portal to '+k);
  position(g,q.x,457);
  g.tick(1/60,{});
  g.tick(1/60,{up:true});
  assert(g.transition?.feds316);
  until(g,()=>H.definition(g).key===k&&!g.transition,undefined,100);
}

function progression(){
  for(const d of H.levels)start(d.key);
  const g=game('nightshade');
  assert(sb.NeonScenes71.start(g,'bank-rooftop'));
  g.rooftop201.phase='choice';
  g.player.hp=72;
  g.player.defense=64;
  const player=g.player,world=g.environment156;
  assert(sb.Rooftop201.choose(g,'fbi-office'));
  assert(H.active(g)&&g.feds316.landing);
  until(g,()=>H.definition(g).key==='lobby'&&!g.feds316.landing,undefined,380);
  assert.equal(g.player.hp,72);
  assert.equal(g.player.defense,64);
  assert.equal(g.player,player);
  assert.equal(g.environment156,world);
  for(const k of ['squad','interrogation','evidence','armory'])go(g,k);
  clearPatrol(g);
  const energy=g.player.defense;
  useDoor(g,'evidence');
  assert(g.zoneClear);
  assert.equal(g.player.x,2260);
  assert.equal(g.player.defense,energy);
  useDoor(g,'lab');
  go(g,'command');
  clearPatrol(g);
  position(g,g.zoneDefinition.end-720,480);
  until(g,()=>g.feds316.story?.kind==='intro');
  const talon=g.enemies.find(e=>e.id===g.feds316.talonId);
  assert(talon?.dormant&&talon.hp===160);
  assert.equal(g.feds316.story.lines.length,8);
  while(g.feds316.story)g.command('jump');
  assert(!talon.dormant);
  defeat(g,talon);
  until(g,()=>g.feds316.story?.kind==='outro');
  while(g.feds316.story)g.command('jump');
  assert(g.won&&g.feds316.completed);
  assert(g.events.some(e=>e.type==='fedsStory316'&&e.kind==='outro'));
  console.log('PASS Feds all eight playtest starts, bank landing, live patrol route, optional armory return, Nightshade dialogue, 160 HP Talon and office completion');
}

async function rendering(){
  const {createCanvas,Image}=requireCanvas();
  const assets=new Map();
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
  for(const file of ['stage-panels.js','scenery230.js','environment-view156.js','rooftop201-data.js','rooftop-view201.js',
    'hospital314-materials.js','feds316-data.js','feds-art-view.js','feds-view316.js','pcbi-view316.js']){
    vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
  }
  await sb.PolishedSprites.ready;
  const art=sb.FedsRebuild,view=sb.FedsView316,weather=sb.UrbanEnvironmentView156;
  assert.equal([...assets.keys()].filter(k=>k.includes('assets/feds-rebuild/')).length,10);
  assert(!assets.has('assets/hospital314/floors.webp'));
  const c=createCanvas(960,540).getContext('2d');
  function frame(g,useWeather=false){
    c.clearRect(0,0,960,540);
    const draw=()=>view.scene(c,g);
    if(useWeather){
      weather.background(c,g,draw);
      weather.foreground(c,g,true);
    }else draw();
    return c.getImageData(0,0,960,540).data;
  }

  let positions=0,frames=0;
  for(const [i,d] of H.levels.entries()){
    const g=start(d.key),plan=art.layout(i),max=d.end-960;
    for(const tile of plan){
      const im=assets.get('assets/feds-rebuild/'+tile.name+'-feds.avif');
      assert(im.naturalWidth>=tile.width&&im.naturalHeight>=540);
    }
    for(let x=0;x<=max;x++){
      let edge=x;
      for(const tile of plan){
        if(edge<tile.x-0.0001)break;
        edge=Math.max(edge,tile.x+tile.visibleWidth);
      }
      assert(edge>=x+960-0.0001,d.key+' has full coverage at camera '+x);
      positions++;
    }
    for(const camera of new Set([0,max,Math.round(max/2),Math.round(plan[1].x-420)])){
      g.camera=camera;
      const data=frame(g),top=new Set(),floor=new Set();
      for(let p=0;p<data.length;p+=4){
        if(data[p+3]!==255)assert.fail(d.key+' incomplete scene at camera '+camera);
        const rgb=data[p]*65536+data[p+1]*256+data[p+2];
        if(p<960*40*4)top.add(rgb);
        if(p>960*470*4)floor.add(rgb);
      }
      assert(top.size>130&&floor.size>130,d.key+' has textured edges');
      frames++;
    }
  }
  const field=start('field');
  const inAir=frame(field);
  field.feds316.landing.t=1.8;
  assert.notDeepEqual(frame(field),inAir,'helicopter visibly lands');
  for(let i=0;i<197;i++)field.tick(1/60,{});
  assert.equal(field.player.x,1310,'the actor reaches the authored entrance before the lobby fade');
  field.environment156.setOverride({hour:12,weather:'clear',temperatureF:63});
  const dry=frame(field,true);
  field.environment156.setOverride({hour:23,weather:'heavySnow',temperatureF:13,windMph:27});
  field.environment156.advance(90);
  assert(field.environment156.effective().snowCover>0);
  assert.notDeepEqual(frame(field,true),dry);

  const command=start('command');
  command.camera=command.zoneDefinition.end-960;
  assert(art.windows(command).panes.length>=2);
  command.environment156.setOverride({hour:12,weather:'clear',temperatureF:63});
  const day=frame(command,true);
  const commandLight=(126*960+command.zoneDefinition.end-550-command.camera+125)*4;
  command.feds316.bossStarted=true;
  const engaged=frame(command,true);
  assert.notDeepEqual(engaged.slice(commandLight,commandLight+4),day.slice(commandLight,commandLight+4),'command annunciator follows the Talon encounter');
  command.environment156.setOverride({hour:23,weather:'heavyRain',temperatureF:46});
  command.environment156.advance(10);
  const night=frame(command,true),ground=(485*960+480)*4;
  assert.notDeepEqual(night,engaged);
  assert.deepEqual(night.slice(ground,ground+4),day.slice(ground,ground+4),'command floor remains sheltered');

  const evidence=start('evidence');
  const door=H.portals(evidence,true).find(q=>q.to==='armory');
  assert.equal(door.x,2260);
  evidence.camera=evidence.zoneDefinition.end-960;
  const anchored=frame(evidence);
  c.clearRect(0,0,960,540);
  art.draw(c,evidence);
  const hinge=(291*960+door.x-evidence.camera)*4;
  assert.notDeepEqual(c.getImageData(0,0,960,540).data.slice(hinge,hinge+4),anchored.slice(hinge,hinge+4));
  for(const id of ['jaguar','talon']){
    const actor=N.PCBI316.spawn(command,id,480,550,{boss:id==='talon'});
    c.clearRect(0,0,960,540);
    c.save();c.translate(400,480);
    assert(sb.PCBI316View.draw(c,actor,command.time));
    c.restore();
    const pixels=c.getImageData(270,260,265,220).data;
    let bodyPixels=0;
    for(let p=3;p<pixels.length;p+=4)if(pixels[p]>=128)bodyPixels++;
    assert(bodyPixels>1400,'native '+id+' sprite is visible ('+bodyPixels+' body pixels)');
  }
  console.log('PASS Feds',positions,'camera positions,',frames,'render samples, authored armory doorway, enclosed command windows and outdoor landing weather');
}

(async()=>{
  progression();
  if(!process.argv.includes('--routes-only'))await rendering();
})().catch(e=>{console.error(e);process.exitCode=1;});
