'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const vm=require('node:vm'),fs=require('node:fs');
vm.runInContext(fs.readFileSync('dist/downtown345.js','utf8'),context,{filename:'downtown345.js'});
const make=()=>Object.assign(new N.Brawler(),{downtown345:true,uptownReview:true});

test('the complete practice roster spawns combat-ready opponents in the casino penthouse',()=>{
 const rows=N.Practice278.options(make());
 const ids=Array.from(rows,q=>q.id);
 assert.equal(ids.length,new Set(ids).size);
 for(const id of [
  ...Object.keys(N.ENEMY_NAMES),...Object.keys(N.EnemyIdentity233.registry),
  ...Object.keys(N.Defectors543.profiles),...Object.keys(N.RivalBlades.profiles),
  ...Object.keys(N.Bulkheads.profiles),...Object.keys(N.Wanderers.profiles),
  ...Object.keys(N.SyndicateCivilians538.practiceRoster),...Object.keys(N.HeroBosses.profiles).map(k=>'hero-boss-'+k),
  'ethan','nora','dirk','ophelia','jameson','sterling','brandonBasher','facilityGuard',
  'tao','taoSword','lockwarden'
 ])assert.ok(rows.some(q=>q.id===id&&q.available),id);
 assert.ok(!ids.includes('kiyomi')&&!ids.includes('gunner125'));
 assert.deepEqual(ids,Array.from(N.Practice278.options(new N.Brawler()),q=>q.id));

 for(const q of rows.filter(q=>q.available)){
  const g=make(),e=N.Practice282.setup(g,{id:q.id,scene284:'casino-penthouse'});
  assert.equal(g.enemies[0],e,q.id);
  assert.ok(e.maxHp>0&&e.hp===e.maxHp,q.id);
  assert.ok(e.practiceTarget282,q.id);
  Object.assign(g.player,{inv:0,hp:1000,maxHp:1000});
  let attacked=false;
  for(let frame=0;frame<540&&!attacked;frame++){
   g.tick(1/60,{});
   attacked=!!e.act;
  }
  assert.ok(attacked,q.id);
  assert.equal(g.enemies.length,1,q.id);
  assert.equal(N.ConquerCity.active(g),false,q.id);
 }
});

test('the new variants retain their equipment and bulkheads can train together',()=>{
 const room=make();
 const sword=N.Practice282.setup(room,{id:'taoSword'});
 assert.equal(sword.weapon,'daoSword542');
 assert.equal(N.Practice282.setup(room,{id:'tao'}).weapon,null);
 N.Practice282.setup(room,{group282:['big-lou','grizzly','leona'].map(id=>({id,count:1}))});
 assert.deepEqual(Array.from(room.enemies,e=>[e.name,e.hp]),[['Big Lou',130],['Grizzly',140],['Leona',120]]);
 assert.throws(()=>N.Practice282.normalize(room,{group282:['lockwarden','ophelia'].map(id=>({id,count:1}))}),/at most one scripted boss/);
});
