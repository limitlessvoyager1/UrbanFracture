'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const K=N.ConquerCity,G=context.Government182,S=N.Security216;
function tick(g,frames,input={}){for(let i=0;i<frames;i++)g.tick(1/60,input);}
function start(){
 const g=new N.Brawler();
 assert.ok(K.start(g));assert.ok(K.deploy(g,'courthouse-security'));
 return g;
}
const guards=g=>g.enemies.filter(S.is);
const queued=g=>Array.from(g.pending,q=>q.type);
function moveTo(g,x,y=g.player.y){
 Object.assign(g.player,{x,prevX:x,y,prevY:y,down:0,flight:null,stun:0,act:null,heldBy:null});
}
function clear(g){
 for(const e of g.enemies){
  e.inv=0;e.wakeInv=0;
  assert.ok(g.damage(e,e.hp+5,1,true,{force:true,attacker:g.player}));
 }
 tick(g,240);
 assert.equal(g.enemiesRemaining,0);
 assert.ok(g.zoneClear);
}

test('Courthouse deployment, retry, native staircase and clearance scope the two guards to Conquer the City',()=>{
 const g=start();
 assert.equal(g.zoneDefinition,G.levels[1]);
 assert.deepEqual(queued(g),['thug','casinoSecurity']);
 tick(g,90);
 assert.equal(guards(g).length,0,'guard waits for the lobby screening point');
 moveTo(g,350,470);
 tick(g,1);
 let guard=guards(g)[0];
 assert.equal(guard.entry.toX,760);
 assert.equal(guard.name,'Security');assert.equal(guard.hp,130);assert.equal(guard.maxHp,130);
 assert.equal(N.Adaptive222.enemyId(guard),'casinoSecurity');
 assert.equal(N.Adaptive222.catalog.get('casinoSecurity').cost,3);
 assert.equal(N.Grab223.classify(guard),'HEAVY_BOSS');
 assert.ok(!g.casino192);
 tick(g,160);
 assert.equal(guards(g).length,1);assert.equal(guard.entry,null);
 assert.ok(K.retryDistrict(g));
 assert.deepEqual(queued(g),['thug','casinoSecurity']);assert.equal(guards(g).length,0);
 moveTo(g,350,470);tick(g,260);
 guard=guards(g)[0];
 assert.equal(guards(g).length,1);
 assert.ok(!g.zoneClear);
 clear(g);
 const stair=G.markers(g)[0];
 assert.equal(stair.to,17);
 for(let i=0;i<900&&g.player.x<stair.x-20;i++)tick(g,1,{right:true});
 assert.ok(g.player.x>stair.x-85);
 tick(g,170,{up:true});tick(g,280);
 assert.equal(g.zoneDefinition,G.levels[3]);assert.equal(K.context(g).district,'government-approach');
 assert.equal(guards(g).length,1);
 assert.equal(g.enemies.find(e=>!S.is(e)).type,'knifeThug');
 assert.equal(guards(g)[0].entry,null);
 assert.ok(K.retryDistrict(g));assert.deepEqual(queued(g),['knifeThug','casinoSecurity']);
 g.player.hp=1000;g.player.maxHp=1000;tick(g,320);
 assert.equal(guards(g).length,1);assert.equal(guards(g)[0].entry,null);
 clear(g);
 assert.equal(G.markers(g).length,0);
 assert.ok(K.returnHQ(g));assert.ok(K.safe(g));assert.equal(g.enemies.length,0);
});

test('Save the City retains its courthouse rosters, original door and casino guard',()=>{
 const g=new N.Brawler();
 assert.ok(G.start(g,1));assert.deepEqual(queued(g),['thug','cop','knifeThug','enforcer','thug','cop']);
 assert.equal(G.markers(g)[0].to,18);
 assert.ok(G.start(g,3));assert.deepEqual(queued(g),['thug','knifeThug']);tick(g,130);
 assert.equal(guards(g).length,0);
 N.Casino192.start(g,0);
 assert.ok(queued(g).includes('casinoSecurity'));
 moveTo(g,650,476);g.casProgress192=650;tick(g,180);
 const [guard]=guards(g);
 assert.equal(guard.name,'Security');assert.equal(guard.maxHp,130);
 assert.ok(g.casino192);
 assert.equal(N.Grab223.classify(guard),'HEAVY_BOSS');
});

test('The courthouse guard uses the live Security move, damage and recovery path',()=>{
 const g=start();
 moveTo(g,350,470);tick(g,260);
 const [guard]=guards(g),p=g.player;
 assert.ok(guard&&!guard.entry);
 g.enemies=[guard];g.ai=()=>{};
 moveTo(g,425,478);
 Object.assign(p,{hp:105,maxHp:105,inv:0,wakeInv:0,blocking:false});
 Object.assign(guard,{x:510,y:478,dir:-1,cd:0,act:null,stun:0,shock:0,down:0,inv:0,wakeInv:0,wakeArmor:0,recovering:0,standingLock:0,activeAt:0});
 g.director148=null;
 g.enemyAct(guard,'frontKick',1,.3);
 assert.ok(guard.act?.security216,'the existing Director admitted native security combat');
 assert.equal(guard.act.damages216[0],19);
 tick(g,20);assert.equal(p.hp,105);
 tick(g,2);assert.equal(p.hp,84);
 assert.ok(p.down);
 tick(g,11);
 assert.ok(S.recovery(g,guard)>0);
 assert.equal(S.armored(guard),false);
 assert.ok(g.damage(guard,14,1,true,{attacker:p}));
 tick(g,210);
 assert.equal(guard.down,0);
 assert.equal(guard.hp,116);
});
