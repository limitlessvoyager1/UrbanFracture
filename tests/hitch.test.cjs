'use strict';
const A=require('node:assert/strict'),{test}=require('node:test');
const {N}=require('./enemy-rework-runtime.cjs')();
const H=N.Hitch,K=N.ConquerCity;
const tick=(g,n,input={})=>{while(n--)g.tick(1/60,input);};
function practice(distance=200){
 const g=new N.Brawler(),e=N.Practice282.setup(g,{id:'hitch',scene284:'casino-penthouse'}),p=g.player;
 Object.assign(e,{x:520,y:470,cd:0,activeAt:0});
 Object.assign(p,{x:520-distance,y:470,maxHp:500,hp:500,inv:0,dir:1});
 return {g,e,p};
}
function campaign(){
 const g=new N.Brawler();
 A.ok(K.start(g));A.ok(K.deploy(g,'civicRetail'));g.pending=[];g.props=[];g.zoneClear=true;g.player.inv=0;
 return g;
}
test('Hitch applies one poison effect per volley, drains HP and slows walking',()=>{
 const {g,e,p}=practice();
 g.ai=()=>{};
 A.equal(e.maxHp,220);
 A.ok(H.begin(g,e,'darts'));tick(g,53);
 A.ok(p.hitchPoison);A.ok(p.hp<500);
 const hp=p.hp,x=p.x;
 tick(g,60,{left:true});
 A.equal(p.hp,hp-2);
 A.ok(x-p.x<135);
 tick(g,270);A.equal(p.hitchPoison,undefined);
});
test('Bolas can be escaped and AI uses cable on a restrained opponent',()=>{
 const escape=practice();
 escape.g.ai=()=>{};
 A.ok(H.begin(escape.g,escape.e,'bolas'));tick(escape.g,55);
 A.ok(escape.p.hitchBind);
 const x=escape.p.x, y=escape.p.y;
 tick(escape.g,10,{left:true,down:true});
 A.equal(escape.p.x,x);A.equal(escape.p.y,y);
 escape.g.command('dodge',{});escape.g.command('dodge',{});
 A.equal(escape.p.hitchBind,undefined);
 A.equal(escape.e.hitchState.follow,0);
 const natural=practice(236),moves=[];let shocked=false;
 for(let frame=0;frame<230;frame++){
  tick(natural.g,1);const m=natural.e.act?.hitchMove;
  if(m&&moves.at(-1)!==m)moves.push(m);
  shocked||=natural.p.shock>0;
 }
 A.deepEqual(moves.slice(0,2),['bolas','cable']);
 A.ok(shocked);A.ok(natural.p.hp<=480);
});
test('Baton is Hitch’s native close-range response',()=>{
 const {g,e,p}=practice(65);
 e.hitchState.next=0;
 tick(g,1);
 A.equal(e.act?.hitchMove,'baton');
 tick(g,45);
 A.ok(p.hp<500);
});
test('Contracts spawn solo above 65 and pay once; practice grants no payout',()=>{
 const g=campaign();
 g.campaignCity.score=65;A.equal(H.spawn(g),null);
 g.campaignCity.score=66;
 const e=H.spawn(g);A.ok(e);A.equal(g.enemies.length,1);
 A.equal(N.Vigilante.spawn(g),null);
 g.damage(e,999,1,true,{force:true,attacker:g.player});
 g.damage(e,999,1,true,{force:true,attacker:g.player});
 A.equal(g.items.filter(q=>q.kind==='hitchBounty').length,1);
 A.equal(g.campaignCity.score,74);
 A.equal(g.campaignCity.hitch.wait,270);
 const lab=practice();
 lab.g.damage(lab.e,999,1,true,{force:true,attacker:lab.p});
 A.equal(lab.g.items.some(q=>q.kind==='hitchBounty'),false);
});
test('Capture takes the player to holding, where guards or a payment unlock departure',()=>{
 function captured(){
  const g=campaign();g.campaignCity.score=79;const e=H.spawn(g);A.ok(e);
  g.damage(g.player,999,-1,true,{force:true,attacker:e});tick(g,1);
  A.ok(H.captive(g));A.equal(g.pending.length,2);
  A.equal(K.returnHQ(g),false);
  A.equal(H.pay(g),false);
  return g;
 }
 const fighting=captured();tick(fighting,165);
 for(const e of fighting.enemies)fighting.damage(e,999,1,true,{force:true,attacker:fighting.player});
 tick(fighting,160);
 A.ok(fighting.zoneClear);A.ok(K.returnHQ(fighting));
 const paying=captured();
 const wallet=N.MasterItems319.state(paying);wallet.wallet=5000;
 A.ok(H.pay(paying));A.ok(K.safe(paying));A.equal(wallet.wallet,500);
});
