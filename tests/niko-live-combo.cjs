'use strict';
const assert=require('node:assert/strict');
const {N}=require('./broxton497-runtime.cjs')();
const step=1/60, near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);
function fixture(type='thug',dist=60,depth=0,dir=1){
 const g=new N.Brawler();g.selectHero('niko');
 Object.assign(g,{playing:true,difficulty:'normal',downtown345:true,pending:[],items:[],props:[],enemies:[],encounters222Enabled:false,encounter222:null});
 g.ai=g.reinforce=g.reinforceFinancial=()=>{};
 Object.defineProperty(g,'camera',{get:()=>120,set(){}});
 const p=g.player;
 Object.assign(p,{x:480,prevX:480,y:475,prevY:475,dir,inv:0,wakeInv:0,cd:0,defense:100,maxDefense:100});
 const e=N.actor(type,p.x+dir*dist,475+depth);
 Object.assign(e,{dir:-dir,hp:1000,maxHp:1000,activeAt:0,entry:null,entering:false,inv:0,wakeInv:0,wakeArmor:0,cd:0,standingLock:0,recovering:0,weapon:null});
 g.nikoRandom185={next:()=>.999999};
 g.enemies.push(e);return {g,p,e};
}
function tick(g,frames,input={}){for(let i=0;i<frames;i++)g.tick(step,input);}
for(const dir of [1,-1]){
 const {g,p,e}=fixture('thug',56,0,dir);
 g.attackInput(true,{});tick(g,1,{attack:true});g.attackInput(false,{});
 for(const [idx,frame,damage,kind] of [[1,7,3,'lead-palm'],[2,8,3,'rear-palm'],[3,11,4,'gut-kick'],[4,22,6,'heel-drop']]){
  assert.equal(p.act?.combo185,idx);
  const hp=e.hp;tick(g,frame-1);assert.equal(e.hp,hp);tick(g,1);assert.equal(hp-e.hp,damage);assert.equal(e.nikoReact185?.kind,kind);
  tick(g,40);
  if(idx<4){g.attackInput(true,{});g.attackInput(false,{});}
 }
 assert.equal(e.hp,984);assert.ok(e.down>0);assert.ok(!e.flight);assert.equal(e.fall287?.back,false);
}
// Buffered links start at frame zero on the preceding move's exact cancel frame.
for(const hz of [60,120]){
 const {g,p,e}=fixture();
 const sub=hz/60,advance=frames=>{for(let i=0;i<frames*sub;i++)g.tick(1/hz,{});};
 assert.equal(g.command('attack'),true);
 for(const [stage,link] of [[1,16],[2,17],[3,22]]){
  const action=p.act;
  g.command('attack');
  advance(link-1);
  assert.equal(p.act,action);
  advance(1);
  assert.equal(p.act.combo185,stage+1);
  near(p.act.t,0);
 }
 advance(49);
 assert.equal(p.act.combo185,4);
 advance(1);
 assert.equal(p.act,null);
 assert.equal(e.hp,984);
}
// Each unlinked strike holds its full recovery. Its last active frame still connects.
for(const [stage,start,end,total] of [[1,7,9,20],[2,8,10,22],[3,11,13,30],[4,22,24,50]]){
 const {g,p,e}=fixture();
 p.chain185={n:stage-1,until:g.time+1,target:e};
 assert.equal(N.Niko185.combo(g,stage),true);
 const action=p.act;
 e.x=p.x+100;
 tick(g,end-1);
 assert.equal(e.hp,1000);
 assert.equal(N.Audit135.phase(action),'active');
 e.x=p.x+56;
 tick(g,1);
 assert.ok(e.hp<1000);
 const hp=e.hp;
 tick(g,1);
 assert.equal(N.Audit135.phase(action),'recovery');
 tick(g,total-end-2);
 assert.equal(p.act,action);
 assert.equal(e.hp,hp);
 tick(g,1);
 assert.equal(p.act,null);
 near(action.hitFrame185,start);
}
{
 const {g,p,e}=fixture();
 e.x=p.x+100;
 g.command('attack');g.command('attack');tick(g,9);
 e.x=p.x+56;
 tick(g,10);
 assert.equal(e.hp,1000);
 assert.equal(p.act.combo185,1);
 tick(g,1);
 assert.equal(p.act,null);
}
{
 const {g,p,e}=fixture('thug',66);
 const x=p.x,y=p.y,vx=e.x;
 g.attackInput(true,{});tick(g,59,{attack:true,left:true,down:true});
 near(p.x,x);near(p.y,y);assert.equal(p.dir,1);assert.equal(e.hp,1000);assert.equal(p.act?.name,'chargeHold130');
 tick(g,1,{attack:true,left:true,down:true});assert.equal(p.charge130.ready,true);
 g.attackInput(false,{});assert.equal(p.act?.kind185,'palms');
 tick(g,3);assert.equal(e.hp,1000);tick(g,1);assert.equal(e.hp,982);
 tick(g,25);assert.ok(e.x>=vx+140);assert.equal(e.down,0);assert.ok(!e.flight);near(p.x,x);near(p.y,y);
}
{
 const {g,p,e}=fixture('thug',60,22);
 g.attackInput(true,{});g.attackInput(false,{});tick(g,8);
 assert.equal(e.hp,1000);assert.ok(!p.act.connected185);
}
{
 const {g,p,e}=fixture();
 g.attackInput(true,{});tick(g,15,{attack:true});
 assert.ok(g.damage(p,9,-1,false,{attacker:e}));assert.equal(p.charge130.state,'Canceled');
 tick(g,60,{attack:true});g.attackInput(false,{});
 assert.equal(e.hp,1000);assert.notEqual(p.act?.kind185,'palms');
}
console.log('Niko combo / tap vs charge / planted hold / standing pushback verified');

for(const dir of [1,-1])for(const atWall of [false,true]){
 const {g,p}=fixture('thug',200,0,dir);
 g.enemies=[];
 if(atWall)p.x=dir===1?g.bounds.max:g.bounds.min;
 const from=p.x;
 const input=dir===1?{right:true}:{left:true};
 assert.ok(g.command('special',input));
 tick(g,6);
 const a=p.act;
 assert.equal(a.kind185,'dashThrow');
 assert.equal(a.dashStride284,false,'no run stride during the wind-up');
 tick(g,12);
 assert.equal(a.dashStride284,!atWall,'only a moving dash animates the legs');
 if(!atWall)near(a.dashDistance284,Math.abs(p.x-from));
 const before=a.dashDistance284||0;
 tick(g,8);
 if(!atWall)assert.ok(a.dashDistance284>before);
 while(a.t<30/60)tick(g,1);
 assert.equal(a.dashStride284,false,'stop using the run cycle on recovery');
 const stopped=p.x;
 tick(g,8);
 near(p.x,stopped);
}
console.log('Niko Forward + Special stride follows dash travel in both directions and stops at walls');
