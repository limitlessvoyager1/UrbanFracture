'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {N} = require('./broxton497-runtime.cjs')();
const {Reader} = require('../dist/gamepad.js');

test('Broxton holds, slams, drags and launches through multiple enemies', () => {
  for (const dir of [-1,1]) {
    for (const hz of [30,60,120]) {
      const g=new N.Brawler();
      g.selectHero('broxton');
      Object.assign(g,{playing:true,enemies:[],pending:[],props:[],items:[],encounters222Enabled:false});
      g.ai=g.reinforce=()=>{};
      const p=g.player;
      Object.assign(p,{x:860,y:480,dir,cd:0,inv:0});
      const mob=(x,y=480)=>{
        const e=N.actor('thug',x,y);
        Object.assign(e,{dir:-dir,hp:500,maxHp:500,inv:0,wakeInv:0,entry:null,entering:false,activeAt:0});
        g.enemies.push(e);
        return e;
      };
      const primary=mob(p.x+40*dir);
      g.command('grab',{});
      for(let i=0;i<Math.ceil(hz*.23);i++)g.tick(1/hz,{});
      assert.equal(p.hold?.victim,primary,'normal Grab input acquires the target');
      assert.equal(p.hold.rear,false);
      assert.equal(g.command('special',{}),true);
      const act=p.act;
      assert.equal(act.move179,'choke');
      const start=p.x;
      let flight;
      for(let i=0;i<hz*4;i++){
        g.tick(1/hz,{});
        const frame=act.t*60;
        if(frame>19&&frame<31){
          assert.equal(primary.hp,500);
          assert.equal(p.x,start);
          assert.ok(primary.pairVisual.cy<p.y,'victim is off the ground during the pause');
        }
        if(frame>44&&frame<100){
          assert.equal(primary.hp,458);
          assert.equal(primary.heldBy,p,'grip remains through the drag');
          assert.equal(primary.pairVisual.owner,p);
        }
        if(primary.flight){
          flight=primary.flight;
          break;
        }
      }
      assert.ok(flight?.dragSpecial);
      assert.ok((p.x-start)*dir>130,'Broxton takes several forward steps');
      assert.equal(primary.heldBy,null);
      assert.equal(primary.hp,428);
      const first=mob(flight.from+65*dir), second=mob(flight.from+150*dir);
      const bypassed=mob(flight.from+110*dir,530);
      const protectedEnemy=mob(flight.from+205*dir);
      protectedEnemy.inv=9;
      const airborne=new Set();
      for(let i=0;i<Math.ceil(hz*.38);i++){
        g.tick(1/hz,{});
        const stage=N.Broxton497.proneStage(primary);
        if(stage?.air!=null)airborne.add(stage.index);
      }
      assert.deepEqual([...airborne],[0,1],'airborne opponent turns face-down before contact');
      for(const e of [first,second]){
        assert.equal(e.hp,482,'secondary contact damages once');
        assert.ok(e.down>0,'secondary contact causes knockdown');
      }
      assert.equal(bypassed.hp,500,'different depth is unaffected');
      assert.equal(protectedEnemy.hp,500,'invulnerable target is unaffected');
      assert.equal(flight.hits.size,2);
      assert.ok(primary.down>0);
      assert.equal(primary.pairVisual,null,'the old paired pose ends on impact');
      assert.equal(primary.dir,dir);
      const grounded=new Set();
      for(let i=0;i<hz*3&&primary.down;i++){
        const stage=N.Broxton497.proneStage(primary);
        assert.equal(stage?.dir,dir);
        grounded.add(stage?.index);
        g.tick(1/hz,{});
      }
      assert.deepEqual([...grounded],[1,2,3,4,5,6],'starts face-down and progresses through every get-up pose');
      assert.equal(primary.down,0);
      assert.equal(N.Broxton497.proneStage(primary),null);
      assert.equal(primary.dragProne497,undefined);
      assert.equal(first.dragProne497,undefined,'collateral keeps its normal knockdown');
    }
  }
});

test('DualSense L2 and Triangle activate the special only from a front hold', () => {
  for(const mapping of ['standard','']){
    for(const rear of [false,true]){
      const g=new N.Brawler();
      g.selectHero('broxton');
      Object.assign(g,{playing:true,enemies:[],pending:[],props:[],items:[],encounters222Enabled:false});
      g.ai=g.reinforce=()=>{};
      Object.assign(g.player,{x:860,y:480,dir:1,cd:0,inv:0,defense:100});
      const enemy=N.actor('thug',900,480);
      Object.assign(enemy,{dir:rear?1:-1,inv:0,wakeInv:0,entry:null,entering:false,activeAt:0});
      g.enemies.push(enemy);
      const controller=new Reader();
      const poll=(button)=>{
        const state=controller.sample([{
          id:'DualSense Wireless Controller',mapping,connected:true,index:0,axes:[0,0,0,0],
          buttons:Array.from({length:17},(_,index)=>({pressed:index===button,value:Number(index===button)})),
        }]);
        for(const key of state.pressed)g.command(key,state.held);
        g.tick(1/60,state.held);
      };
      poll();
      poll(6);
      for(let i=0;i<14;i++)poll();
      assert.equal(g.player.hold?.victim,enemy);
      assert.equal(g.player.hold.rear,rear);
      const before=g.player.defense;
      poll(3);
      assert.equal(g.player.act?.move179,rear?undefined:'choke');
      assert.equal(g.player.defense,before-(rear?0:25));
    }
  }
});

test('A defeated opponent lands face-down and never plays the rise frames', () => {
  const g=new N.Brawler();
  g.selectHero('broxton');
  Object.assign(g,{playing:true,enemies:[],pending:[],props:[],items:[],encounters222Enabled:false});
  g.ai=g.reinforce=()=>{};
  Object.assign(g.player,{x:860,y:480,dir:1,cd:0,inv:0});
  const enemy=N.actor('thug',905,480);
  Object.assign(enemy,{dir:-1,hp:65,maxHp:65,inv:0,wakeInv:0,entry:null,entering:false,activeAt:0});
  g.enemies.push(enemy);
  assert.ok(g.acquireGrab(enemy,false,false,true));
  g.command('special',{});
  for(let i=0;i<190;i++)g.tick(1/60,{});
  assert.equal(enemy.hp,0);
  assert.equal(enemy.flight,null);
  assert.equal(N.Broxton497.proneStage(enemy)?.index,1);
});
