'use strict';
const {test}=require('node:test'),A=require('node:assert/strict');
const {N}=require('./enemy-rework-runtime.cjs')();
const B=N.Defectors543,K=N.ConquerCity,M=N.MasterItems319;
const frames=(g,n,i={})=>{for(let f=0;f<n;f++)g.tick(1/60,i);};
function review(id,room='bunker'){
 const g=new N.Brawler();
 A.ok(K.start(g));A.ok(B.startReview(g,id,room));
 const p=g.player;p.hp=p.maxHp=900;
 frames(g,340);
 const e=g.enemies.find(B.get);
 A.ok(e&&!e.entry);g.ai=()=>{};
 return {g,p,e};
}
function place(g,p,e,dx,dir=1){
 const common={act:null,down:0,flight:null,stun:0,shock:0,wakeInv:0,inv:0,cd:0,heldBy:null,hold:null,guarding:0,pairVisual:null};
 Object.assign(p,common,{x:405,y:480,dir,blocking:false});
 Object.assign(e,common,{x:405+dx*dir,y:480,dir:-dir});
 Object.assign(B.state(e),{lock:0,next:0});g.director148=null;
}
test('All five boss identities clear both review arenas without bounty, and retry stays in practice',()=>{
 const names=['Byron Bastion','Michelle Roxx',"K'Marr",'Ty Sly','Colton Sharpe'];
 for(const [i,id] of Object.keys(B.profiles).entries())for(const room of ['bunker','brig']){
  const {g,p,e}=review(id,room);
  A.equal(e.name,names[i]);A.equal(e.hp,B.profiles[id].hp);
  A.equal(N.Grab223.classify(e),'HEAVY_BOSS');
  A.ok(!B.armBounty(g,e,{id:'review',base:1000}));
  place(g,p,e,40);
  const hp=e.hp;
  A.ok(g.command('attack',{}));frames(g,25);A.ok(e.hp<hp);
  A.ok(g.damage(e,e.hp+10,1,true,{force:true,attacker:p}));
  frames(g,180);A.ok(g.zoneClear);A.equal(M.state(g).wallet,0);
  A.ok(K.retryDistrict(g));A.equal(g.syndicateBase.key,room);
  A.ok(K.returnHQ(g));A.ok(K.safe(g));
 }
});
test('An explicitly eligible campaign contract pays the native wallet exactly once after defeat',()=>{
 const g=new N.Brawler();
 A.equal(B.spawn(g,'colton',440,480),null);
 A.ok(K.start(g));A.ok(K.deploy(g,'courthouse-security'));
 const e=B.spawn(g,'colton',440,480);
 A.ok(B.armBounty(g,e,{id:'test-job',base:1200}));
 A.ok(!B.confirmBounty(g,e));A.equal(M.state(g).wallet,0);
 g.damage(e,300,1,true,{force:true,attacker:g.player});
 A.equal(M.state(g).wallet,1800);A.ok(!B.confirmBounty(g,e));
 A.ok(K.returnHQ(g));const saved=K.snapshot(g);
 const reloaded=new N.Brawler();A.ok(K.start(reloaded,saved));A.equal(M.state(reloaded).wallet,1800);
 A.ok(K.deploy(reloaded,'courthouse-security'));
 const again=B.spawn(reloaded,'colton',400,480);
 A.ok(!B.armBounty(reloaded,again,{id:'test-job',base:1200}));
});
test('Byron phase threshold, damage mitigation and playback are matched, and the slam uses native pairing',()=>{
 const {g,p,e}=review('byron');
 place(g,p,e,53);e.hp=75;A.equal(B.updatePhase(g,e),false);
 e.hp=74;A.ok(B.updatePhase(g,e));A.equal(B.tempo(e),.75);
 A.ok(B.begin(g,e,'punches'));A.ok(Math.abs(e.act.hitAt-20/45)<1e-8);
 frames(g,13);const before=e.hp;g.damage(e,20,1,false,{attacker:p});
 const reduced=before-e.hp;A.ok(reduced>0&&reduced<20);
 place(g,p,e,45);A.ok(B.begin(g,e,'slam'));
 frames(g,35);A.equal(e.act?.name,'securitySlam216');A.equal(p.heldBy,e);
 frames(g,125);A.equal(p.heldBy,null);A.ok(p.hp<p.maxHp);A.equal(e.hold,null);
});
test('Michelle flash geometry, obstruction, magazine, burst and exposed reload',()=>{
 const {g,p,e}=review('michelle');
 for(const [distance,dir,cover,expected]of [[75,-1,false,true],[200,1,false,true],[200,-1,false,false],[270,1,false,false],[200,1,true,false]]){
  place(g,p,e,300);p.dir=dir;p.flashGuard543=0;
  g.props=cover?[{solid:true,hp:20,x:p.x+110,y:p.y,width205:80,height205:150}]:[];
  A.equal(B.flash(g,{owner:e,x:p.x+distance,y:p.y}),expected);
  A.equal(!!p.shock,expected);
 }
 place(g,p,e,240);g.props=[];e.ammo=2;
 A.ok(B.begin(g,e,'burst'));A.equal(e.act.times543.length,2);
 frames(g,42);A.equal(e.ammo,0);
 frames(g,55);A.ok(B.begin(g,e,'reload'));frames(g,33);A.equal(e.ammo,0);
 frames(g,2);A.equal(e.ammo,6);
 A.ok(B.profiles.kmarr.speed>B.profiles.michelle.speed*B.tuning.michellePhaseSpeed);
});
test('K’Marr opening and evasion, Ty phase, and Colton lane dodge give punishable recoveries',()=>{
 const k=review('kmarr','brig');place(k.g,k.p,k.e,42);
 B.state(k.e).entered=k.g.time;
 A.ok(B.opening(k.g,k.e));A.ok(!N.Grab223.highHP(k.e,k.g));
 A.ok(k.g.command('grab',{}));frames(k.g,10);A.equal(k.p.hold?.victim,k.e);
 A.equal(N.Grab223.highHP(k.e,k.g),false);
 k.g.release(k.p);
 place(k.g,k.p,k.e,90);
 A.ok(B.begin(k.g,k.e,'evade',{destination543:{x:495,y:510}}));
 frames(k.g,12);A.ok(k.e.afterimage543);A.equal(k.g.damage(k.e,10,1,false,{attacker:k.p}),false);
 frames(k.g,9);A.ok(k.g.damage(k.e,10,1,false,{attacker:k.p}));
 const t=review('ty');place(t.g,t.p,t.e,130);t.e.hp=100;
 A.equal(B.updatePhase(t.g,t.e),false);t.e.hp=99;A.ok(B.updatePhase(t.g,t.e));
 B.state(t.e).modeUntil=0;B.ai(t.g,t.e,1/60);A.equal(B.state(t.e).mode,'guard');
 for(const dir of [1,-1]){
  const c=review('colton','brig');place(c.g,c.p,c.e,90,dir);
  A.ok(B.begin(c.g,c.e,'chop'));frames(c.g,12);const hp=c.p.hp;
  c.p.y=512;frames(c.g,18);A.equal(c.p.hp,hp);
  A.ok(c.e.act.t>=c.e.act.recoveryStart210);A.ok(c.g.damage(c.e,14,dir,true,{attacker:c.p}));
 }
});
