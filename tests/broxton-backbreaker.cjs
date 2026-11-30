'use strict';
const assert=require('node:assert/strict'), {test}=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {N,context}=require('./broxton497-runtime.cjs')();
const file='broxton-backbreaker179-data.js';
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context,{filename:file});

test('Backbreaker holds overhead, cries once, impacts on the knee, then throws behind',()=>{
 for(const dir of [-1,1])for(const costume of ['default','burgundy-hood']){
  const g=new N.Brawler();
  g.selectHero('broxton');
  Object.assign(g,{playing:true,enemies:[],pending:[],props:[],items:[],encounters222Enabled:false});
  g.ai=g.reinforce=()=>{};
  const p=g.player;
  Object.assign(p,{x:860,y:480,dir,cd:0,inv:0,broxtonCostume:costume});
  const victim=N.actor('thug',p.x+dir*45,p.y);
  Object.assign(victim,{hp:145,maxHp:145,inv:0,entry:null,entering:false,activeAt:0});
  g.enemies.push(victim);
  assert.ok(g.acquireGrab(victim,true,false,true));
  assert.ok(g.command('attack',dir===1?{left:true}:{right:true}));
  const a=p.act;
  assert.equal(a.move179,'back');
  let cry=0, hold, flight, apex=Infinity;
  const poses=new Set();
  for(let i=0;i<170;i++){
   g.tick(1/60,{});
   cry+=g.drainEvents().filter(e=>e.type==='broxHoller179').length;
   const f=a.t*60;
   if(p.act===a&&f<N.Broxton179.config.moves.back.mandatory)poses.add(N.Broxton179.backbreakerFrame(f));
   if(f>=27&&f<47){
    hold??={x:victim.x,y:victim.pairVisual.cy};
    assert.equal(victim.hp,145);
    assert.ok(victim.pairVisual.cy<p.y-180);
    assert.equal(victim.x,hold.x);
    assert.equal(victim.pairVisual.cy,hold.y);
   }
   if(f>=60&&f<64){
    const k=N.Broxton179.kneeContact(g,p,a);
    assert.ok(victim.pairVisual.kneeContact);
    assert.ok(Math.abs(victim.x-k.x)<1e-6);
    assert.equal(victim.hp,109);
   }
   if(victim.flight){
    flight??=victim.flight;
    apex=Math.min(apex,victim.pairVisual.cy);
   }
  }
  assert.equal(cry,1);
  assert.ok(hold);
  assert.deepEqual([...poses],[0,1,2,3,4,5]);
  assert.ok(flight?.pairRelease);
  assert.ok((flight.to-p.x)*dir<0,'ends behind the attacker');
  assert.ok(apex<flight.pairRelease.cy-20,'arc rises after release');
  assert.equal(victim.hp,85);
  assert.equal(victim.heldBy,null);
  assert.equal(victim.pairVisual,null);
 }
});
