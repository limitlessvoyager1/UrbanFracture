'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {N,context}=require('./defense496-runtime.cjs')();
for(const file of ['syndicate-base.js','conquer-city.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context,{filename:file});
}
const K=N.ConquerCity;
const tick=(g,n,input={})=>{for(let i=0;i<n;i++)g.tick(1/60,input);};
function fixture(){
 const g=new N.Brawler();
 A.ok(K.start(g));
 A.equal(g.player.type,'kiyomi');
 A.equal(K.context(g).room,'command_center');
 A.equal(g.syndicateBase.key,'bunker');
 return g;
}
test('the shared hero campaign and the Kiyomi-only Syndicate roster use distinct identities',()=>{
 const g=new N.Brawler();
 A.equal(K.context(g).campaign,K.SAVE);
 A.equal(K.context(g).faction,'heroes');
 A.deepEqual(Object.keys(K.actors),['kiyomi']);
 A.ok(N.HEROES.reina&&N.HEROES.broxton&&N.HEROES.forest&&N.HEROES.niko);
 A.equal(K.change(g,100,{developer:true,source:'developer'}),false);
});
test('HQ admits no threats, hazards or normal Notoriety changes at any alert level',()=>{
 const g=fixture();
 for(const [score,alert] of [[0,1],[19,1],[20,2],[39,2],[40,3],[59,3],[60,4],[79,4],[80,5],[100,5]]){
  A.equal(K.change(g,score-K.context(g).score,{developer:true,source:'developer'}),true);
  A.equal(K.context(g).alert,alert);
  A.equal(K.context(g).score,score);
  A.equal(K.context(g).safeZone,true);
  A.equal(K.change(g,18,{source:'ordinary-attack'}),false);
  const dummy=N.actor('thug',g.player.x+43,g.player.y);
  A.equal(N.Director148.request(g,dummy,'hook',1,.3),false);
  A.equal(g.enemyAct(dummy,'hook',1,.3),false);
  A.equal(g.damage(g.player,100,1,true,{stageHazard:true,force:true}),false);
  tick(g,90);
  A.equal(g.pending.length,0);
  A.equal(g.enemies.length,0);
  A.equal(K.context(g).score,score);
  A.equal(K.context(g).mission,null);
 }
 for(const [delta,want] of [[500,100],[-500,0]]){
  A.ok(K.change(g,delta,{developer:true,source:'developer'}));
  A.equal(K.context(g).score,want);
 }
});
test('Kiyomi uses native movement, lane, jump, block and dodge with explicit preview actions',()=>{
 const g=fixture(),p=g.player;
 const x=p.x,y=p.y;
 tick(g,25,{right:true,down:true});
 A.ok(p.x>x);
 A.ok(p.y>y);
 tick(g,12,{left:true,run:true});
 A.ok(p.dir<0&&p.running);
 tick(g,2);
 g.command('jump',{});
 A.ok(p.jump>0);
 g.command('attack',{});
 A.equal(p.act?.name,'kiyomiKick');
 tick(g,55);
 A.equal(p.jump,0);
 tick(g,3,{block:true});
 A.ok(p.blocking);
 tick(g,2);
 g.command('dodge',{});
 A.equal(p.act?.name,'dodge');
 tick(g,30);
 tick(g,1,{attack:true});
 A.equal(p.act?.name,'kiyomiPunch');
 A.equal(K.context(g).score,0);
});
test('headquarters save is versioned and separate from existing environment and hero supplies',()=>{
 const g=fixture(),fake=new Map([['urban-fracture-environment156','hero env'],['urban-fracture-supplies325','hero inventory']]);
 const storage={getItem:k=>fake.get(k),setItem:(k,v)=>fake.set(k,v)};
 g.player.x=880;g.player.y=463;g.player.dir=-1;
 K.change(g,79,{source:'developer',developer:true});
 tick(g,180);
 const elapsed=g.environment156.elapsed;
 A.ok(K.save(g,storage));
 const data=K.read(storage);
 A.equal(data.campaign.score,79);
 A.equal(data.campaign.faction,'syndicate');
 A.equal(data.campaign.costume,'syndicate-uniform');
 const h=new N.Brawler();K.start(h,data);
 A.equal(h.player.x,880);A.equal(h.player.y,463);A.equal(h.player.dir,-1);
 A.equal(h.environment156.elapsed,elapsed);
 A.equal(K.context(h).alert,4);
 A.equal(fake.get('urban-fracture-environment156'),'hero env');
 A.equal(fake.get('urban-fracture-supplies325'),'hero inventory');
 fake.set(K.STORAGE,'{');
 A.equal(K.read(storage),null);
});
test('operations terminal allows repeat visits and leaves hero encounters independent',()=>{
 const g=fixture();
 Object.assign(g.player,{x:1260,y:457});
 A.ok(N.SyndicateBase.portalList(g).every(q=>Object.hasOwn(N.SyndicateBase.headquarters,q.to)));
 A.ok(N.SyndicateBase.interact(g));
 A.match(g.syndicateBase.notice.message,/assignments coming soon/);
 A.ok(N.SyndicateBase.interact(g));
 A.equal(K.context(g).mission,null);
 const h=new N.Brawler();N.SyndicateBase.start(h,'bunker');
 A.ok(h.pending.length);
 A.ok(N.SyndicateBase.portalList(h).length);
});

test('all ten facilities are discoverable, enterable, reversible and safe at maximum alert',()=>{
 const g=new N.Brawler(),B=N.SyndicateBase,visited=new Set();
 A.ok(K.start(g,null,'violet-gi'));
 K.change(g,100,{source:'developer',developer:true});
 const traverse=target=>{
  const portal=B.portalList(g).find(r=>r.to===target);
  A.ok(portal?.open,target);
  Object.assign(g.player,{x:portal.x,y:portal.y,prevX:portal.x,prevY:portal.y});
  g.camera=Math.max(0,Math.min(portal.x-430,g.zoneDefinition.end-960));
  tick(g,1,{});
  tick(g,1,{up:true});
  A.ok(g.transition,JSON.stringify({target,room:g.syndicateBase.key,portal,time:g.time,armed:g.syndicateBase.armed,player:{x:g.player.x,y:g.player.y,act:g.player.act?.name,down:g.player.down},playing:g.playing,zoneClear:g.zoneClear,input:g.input,fin:g.finScene?.name,notice:g.syndicateBase.notice}));
  tick(g,40);
  A.equal(g.syndicateBase.key,target);
  A.equal(g.player.costumeCity,'violet-gi');
  A.ok(K.safe(g));
  A.equal(g.enemies.length,0);
  A.equal(g.pending.length,0);
  A.equal(K.context(g).alert,5);
 };
 const flood=key=>{
  visited.add(key);
  for(const q of B.portalList(g)){
   if(visited.has(q.to))continue;
   if(key==='yard')A.equal(q.building,true);
   traverse(q.to);flood(q.to);traverse(key);
  }
 };
 flood('bunker');
 A.equal(K.facilities().length,10);
 A.equal(visited.size,11);
 A.equal(g.syndicateBase.key,'bunker');
 traverse('comms');
 const m=new Map(),store={setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)};
 A.ok(K.save(g,store));
 const restored=new N.Brawler();
 A.ok(K.start(restored,K.read(store),'syndicate-uniform'));
 A.equal(restored.player.costumeCity,'violet-gi');
 A.equal(restored.campaignCity.costume,'violet-gi');
 A.equal(K.context(restored).room,'intelligence_center');
 A.equal(K.context(restored).alert,5);
});

test('Kiyomi uses the relaxed sprite only while idle in the active base',async()=>{
 const painted=[];
 const sprites={ready:Promise.resolve(),draw(){return 'hero-renderer';}};
 const render=vm.createContext({
  PolishedSprites:sprites,ConquerCity:K,SyndicateBase:N.SyndicateBase,
  Image:class{
   set src(value){this.path=value;this.naturalWidth=value.endsWith('poses.webp')?832:208;this.onload();}
  }
 });
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/kiyomi-city-view.js'),'utf8'),render);
 await sprites.ready;
 const g=fixture(),p=g.player,view=render.KiyomiCityView;
 const canvas={save(){},restore(){},drawImage(image,...args){painted.push([image.path,...args]);}};
 A.equal(view.draw(canvas,p,g),true);
 const idle=painted.at(-1);
 A.match(idle[0],/base-idle\.webp$/);
 A.equal(view.draw(canvas,p),true);
 const guard=painted.at(-1);
 A.match(guard[0],/poses\.webp$/);
 A.deepEqual(guard.slice(1,5),[0,416,208,208]);
 A.deepEqual(guard.slice(5),idle.slice(5),'the gameplay sprite registration stays fixed');
 A.ok(g.command('attack',{}));
 tick(g,9);
 view.draw(canvas,p,g);
 A.deepEqual(painted.at(-1).slice(1,5),[0,624,208,208]);
 tick(g,30);
 view.draw(canvas,p,g);
 A.match(painted.at(-1)[0],/base-idle\.webp$/);
 g.zone=0;
 view.draw(canvas,p,g);
 A.match(painted.at(-1)[0],/poses\.webp$/);
 const alternate=new N.Brawler();
 A.ok(K.start(alternate,null,'violet-gi'));
 const v=alternate.player;
 view.draw(canvas,v,alternate);
 A.match(painted.at(-1)[0],/violet-base-idle\.webp$/);
 A.deepEqual(painted.at(-1).slice(5),idle.slice(5));
 const motionFrames=[
  [{walk:1,walkPhase:.26},[208,0]],
  [{walk:1,running:true,runPhase:.51},[416,208]],
  [{jump:.4},[416,416]],
  [{blocking:true},[416,624]],
  [{act:{name:'dodge'}},[624,624]],
  [{act:{name:'kiyomiPunch',t:.15}},[0,624]],
  [{act:{name:'kiyomiKick',t:.22}},[208,624]]
 ];
 for(const [state,crop] of motionFrames){
  Object.assign(v,state);
  view.draw(canvas,v,alternate);
  A.match(painted.at(-1)[0],/violet-poses\.webp$/);
  A.deepEqual(painted.at(-1).slice(1,3),crop);
  for(const key of Object.keys(state))delete v[key];
 }
 alternate.zone=0;
 view.draw(canvas,v,alternate);
 A.match(painted.at(-1)[0],/violet-poses\.webp$/);
 A.deepEqual(painted.at(-1).slice(1,5),guard.slice(1,5));
 view.portrait(canvas,v,17,12,44);
 A.match(painted.at(-1)[0],/violet-portrait\.webp$/);
 A.equal(K.fresh('unknown').costume,'syndicate-uniform');
 A.equal(sprites.draw(canvas,{type:'reina'},0),'hero-renderer');
});
