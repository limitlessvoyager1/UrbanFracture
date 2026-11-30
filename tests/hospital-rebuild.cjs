'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(421);
const H = N.Hospital314, M = N.HospitalMission315;

function start(key) {
  const g = new N.Brawler();
  g.selectHero('orion');
  g.downtown345 = g.uptownReview = true;
  assert(sb.NeonScenes71.start(g,H.levels[H.index(key)].id));
  assert.equal(H.definition(g).key,key);
  return g;
}

function progression() {
  for (const d of H.levels) {
    const g = start(d.key);
    assert.equal(!!M.state(g),d.key==='helipad');
    assert.equal(g.environmentLevel162.geometry.floor,430);
  }

  const g = start('lobby-3'), hero = g.player, clock = g.environment156;
  hero.hp = 57;
  function transition(to,kind) {
    assert(H.travel(g,to,kind));
    for(let i=0;i<260&&g.transition;i++)g.tick(1/60,{});
    assert(!g.transition && H.definition(g).key===to);
    assert.equal(g.player,hero);
    assert.equal(g.environment156,clock);
    assert.equal(hero.hp,57);
  }
  transition('skybridge','wing');
  transition('garage','bridge');
  assert(!H.travel(g,'loading-dock','stairs'),'the garage patrol gates the service stairs');
  for(const e of g.enemies)g.unlink(e);
  Object.assign(g,{enemies:[],pending:[],zoneClear:true,encounter222:null,lockedBattle:null});
  transition('loading-dock','stairs');

  const bank=new N.Brawler();
  bank.selectHero('reina');
  bank.downtown345=bank.uptownReview=true;
  const clockFromBank=bank.environment156;
  assert(sb.NeonScenes71.start(bank,'bank-rooftop'),'the campaign build exposes the bank approach');
  assert(bank.rooftop201);
  bank.rooftop201.phase='choice';
  assert(sb.Rooftop201.choose(bank,'hospital'));
  assert(H.active(bank)&&M.state(bank)&&bank.hospital314.arrival);
  assert.equal(bank.environment156,clockFromBank);
  for(let i=0;i<180;i++)bank.tick(1/60,{});
  assert(!bank.hospital314.arrival&&!bank.player.hospitalInside314);
  assert.equal(H.definition(bank).key,'helipad');
  console.log('PASS Hospital all 26 Scene Select starts, isolated practice wings, bridge and garage service stairs, native bank arrival and session continuity');
}

async function rendering() {
  const { createCanvas, Image }=requireCanvas();
  const assets=new Map();
  sb.window=sb;
  sb.Image=class LocalImage extends Image {
    set src(path) {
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
    'hospital314-data.js','hospital314-materials.js','hospital-art-view.js','hospital-view314.js','hospital315-witness-data.js','hospital-mission-view315.js']){
    vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
  }
  await sb.PolishedSprites.ready;
  const art=sb.HospitalRebuild,view=sb.HospitalView314,weather=sb.UrbanEnvironmentView156;
  assert.equal([...assets.keys()].filter(path=>path.includes('/hospital-rebuild/')).length,19);
  assert(assets.get('assets/helicopter-pilot201.avif').naturalWidth>0);
  const canvas=createCanvas(960,540),c=canvas.getContext('2d');
  function frame(g,useWeather=false){
    c.clearRect(0,0,960,540);
    const scene=()=>view.scene(c,g);
    if(useWeather){
      weather.background(c,g,scene);
      weather.foreground(c,g,true);
    }else scene();
    return c.getImageData(0,0,960,540).data;
  }

  let positions=0,frames=0;
  for(const [k,d] of H.levels.entries()){
    const g=start(d.key),plan=art.layout(k),max=d.end-960;
    for(const tile of plan){
      const image=assets.get('assets/hospital-rebuild/'+tile.name+'-hospital.avif');
      assert(image.naturalWidth>=tile.width&&image.naturalHeight>=540);
    }
    for(let x=0;x<=max;x++){
      let edge=x;
      for(const tile of plan){
        if(edge<tile.x-0.0001)break;
        edge=Math.max(edge,tile.x+tile.visibleWidth);
      }
      assert(edge>=x+960-0.0001,d.key+' camera '+x);
      positions++;
    }
    for(const camera of new Set([0,max,Math.round(max/2),...plan.slice(1).map(tile=>Math.round(tile.x-420))])){
      g.camera=camera;
      const data=frame(g),top=new Set(),floor=new Set();
      for(let i=0;i<data.length;i+=4){
        if(data[i+3]!==255)assert.fail(d.key+' camera '+camera+' missing coverage at '+(i/4%960)+','+Math.floor(i/3840));
        const rgb=data[i]*65536+data[i+1]*256+data[i+2];
        if(i<960*40*4)top.add(rgb);
        if(i>960*469*4)floor.add(rgb);
      }
      assert(top.size>135&&floor.size>135,d.key+' has quality texture at both edges');
      frames++;
    }
  }

  const roof=start('helipad');
  roof.hospital314.arrival={t:.1,total:2.8};
  const elevated=frame(roof);
  roof.hospital314.arrival.t=1.8;
  assert.notDeepEqual(frame(roof),elevated,'helicopter visibly lands');
  roof.hospital314.arrival=null;
  roof.environment156.setOverride({hour:12,weather:'clear',temperatureF:57});
  const dry=frame(roof,true);
  roof.environment156.setOverride({hour:23,weather:'heavySnow',temperatureF:15,windMph:23});
  roof.environment156.advance(90);
  assert(roof.environment156.effective().snowCover>0);
  assert.notDeepEqual(frame(roof,true),dry);
  const bridge=start('skybridge'),panes=art.windows(bridge).panes;
  assert(panes.length>=3);
  bridge.environment156.setOverride({hour:12,weather:'clear',temperatureF:57});
  const normal=frame(bridge,true);
  bridge.environment156.setOverride({hour:23,weather:'heavyRain',temperatureF:46});
  bridge.environment156.advance(10);
  const storm=frame(bridge,true);
  const [x,y,w,h]=panes.find(q=>q[0]>460&&q[0]<520&&q[2]>80);
  const sample=(Math.floor(y+h*.5)*960+Math.floor(x+w*.5))*4, floor=(494*960+480)*4;
  assert.notDeepEqual(storm.slice(sample,sample+4),normal.slice(sample,sample+4),'window view responds to weather');
  assert.deepEqual(storm.slice(floor,floor+4),normal.slice(floor,floor+4),'skybridge combat floor remains sheltered');

  const lobby=start('lobby-3');
  const portal=H.portals(lobby,true).find(q=>q.to==='skybridge');
  lobby.camera=portal.x-480;
  const pixels=frame(lobby);
  c.clearRect(0,0,960,540);
  art.draw(c,lobby);
  const sign=(202*960+450)*4;
  assert.notDeepEqual(c.getImageData(0,0,960,540).data.slice(sign,sign+4),pixels.slice(sign,sign+4),'sign and doorway align with the live portal');
  console.log('PASS Hospital',positions,'camera positions,',frames,'scene samples, real doorway anchor, enclosed windows, rooftop weather and helicopter');
}

(async()=>{
  progression();
  if(!process.argv.includes('--routes-only'))await rendering();
})().catch(e=>{console.error(e);process.exitCode=1;});
