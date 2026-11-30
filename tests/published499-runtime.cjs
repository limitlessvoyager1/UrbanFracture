'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const published=require('../tools/forest499/published-runtime.cjs'),{factor,SHA}=require('../tools/forest499/published-flint.cjs'),manifest=require('../tools/forest499/published-manifest.cjs');
test('published package entry and Native plan preserve actual authored relative order and explicit gaps',()=>{
 const r=published.load(499),all=published.scripts();A.equal(published.entry(),'dist/downtown360.html');A(r.publishedMetadata.entrySHA256);A(r.files.includes('frankie-frames.js'));A(r.files.includes('carmen-taser.js'));A(r.files.includes('carmen-baton.js'));for(const key of['Flint351','BrunoDodgeAwareness','FrankieAI','CarmenTaser','CarmenBaton'])A(r.N[key],key);
 const actual=r.files.filter(f=>published.lateNative.includes(f));A.deepEqual(actual,all.filter(f=>published.lateNative.includes(f)));A(r.publishedMetadata.coverageGaps.length>0);A.equal(r.publishedMetadata.factor.sourceSHA256,SHA);
 const files=manifest.create().selectScripts();A(files.includes('forest-downtown-art.js'));A(files.includes('flint351.js'));A(files.includes('carmen-taser-view.js'));A(!files.includes('game360.js'));
});
test('published pure-data phase rejects real prototype and config mutations',()=>{
 const read=fs.readFileSync.bind(fs),target=path.join(published.root,'dist/nightshade-art344.js');
 for(const mutation of['NeonCombat.HEROES.forest.hp+=1;','NeonCombat.Forest177.config.poisonSeconds+=1;','NeonCombat.Brawler.prototype.command=function altered(){};']){
  fs.readFileSync=function(file,...args){const data=read(file,...args);return path.resolve(String(file))===target&&args[0]==='utf8'?data+'\n'+mutation:data;};
  try{A.throws(()=>published.load(499),/pure data changed Native combat/);}finally{fs.readFileSync=read;}
 }
});
test('frozen Flint factor rejects arbitrary Native or render source mutation and retains exact approved blocks',()=>{
 const bytes=fs.readFileSync(path.join(published.root,'dist/flint351.js')),parts=factor(bytes);A.throws(()=>factor(Buffer.concat([bytes,Buffer.from('\n// changed')])),/SHA/);A.throws(()=>factor(Buffer.from(bytes.toString().replace('damage:[22]','damage:[23]'))),/SHA/);A.throws(()=>factor(Buffer.from(bytes.toString().replace('new Image()','new Image(2)'))),/SHA/);
 A(parts.native.includes('const ai=P.ai;P.ai=function'));A(!parts.native.includes('const S=r.PolishedSprites,draw=S.draw,im=new Image()')||parts.native.indexOf('function installPublishedRender499(){')<parts.native.indexOf('const S=r.PolishedSprites'));A(parts.render.includes('const beforeArmed=S.draw;S.draw=function'));
});
test('default adapter still resolves base index with no published-only owners; optional API defaults stay explicit',()=>{
 const r=require('../tools/qa242/runtime.cjs').load(499),base=require('../tools/fighter-render/prerequisites.cjs');A(!r.files.includes('frankie-ai.js'));A(!r.files.includes('bruno-dodge-awareness.js'));A(!base.selectScripts().includes('forest-downtown-art.js'));A(base.indexScripts().includes('game.js'));A(!base.indexScripts().includes('game360.js'));A.equal(require('../tools/fighter-render/load.cjs').renderLoad.length,0);
});
test('published Native Gunner uses exact authored visual scale including ten percent, with altered provider rejected',()=>{
 const r=published.load(499),g=new r.N.Brawler();g.selectHero('forest');const v=r.N.actor('thug',600,480),scale=r.sb.NightshadeWorld348.visualFighterScale,c=r.N.Gunner499.config;g.zone=0;
 const expected=c.mouthLocal*scale(g.gunner125,g)+c.ankleLocal*scale(v,g);A.equal(r.N.Gunner499.contactDistance(g,{enemy:v}),expected);A.equal(scale(r.N.actor('forest',0,0),g),1.46515635*1.10);
 const bytes=fs.readFileSync(path.join(published.root,'dist/nightshade-world350.js'));A.throws(()=>require('../tools/forest499/published-world.cjs').install(Buffer.from(bytes.toString().replace('*1.10','*1.11')),r.sb),/SHA/);
});
test('explicit fixture-enabled Gunner physical contact at30/60/120 exercises authored scale; production remains gated pending artwork',()=>{
 for(const hz of[30,60,120]){const r=published.load(499),{N}=r,g=new N.Brawler();const provider={enabled:true,dogOnly:false,pairRevision:'native-fixture-only',readyForPair:()=>true};N.Gunner499.rollout.enabled=true;r.sb.Gunner499Art={...provider};r.sb.GunnerVictimView499={...provider};g.selectHero('forest');Object.assign(g,{playing:true,downtown345:true,enemies:[],props:[],items:[],pending:[],encounters222Enabled:false,encounter222:null,zoneClear:false});g.ai=g.reinforce=g.reinforceFinancial=()=>{};Object.assign(g.player,{x:500,y:480,dir:1,inv:0,wakeInv:0});const v=N.actor('thug',700,480);Object.assign(v,{hp:200,maxHp:1000,dir:-1,inv:0,wakeInv:0,entry:null,entering:false,activeAt:0,standingLock:0,recovering:0});g.enemies=[v];N.Forest125.makeDog(g);Object.assign(g.gunner125,{x:450,y:480,z:0});const s=N.GunnerTactics173.init(g);Object.assign(s,{attackAt:0,sharedAt:0,modeAt:0,protectAt:999,retrieveAt:999,searchAt239:999});const contacts=[],damage=g.damage;g.damage=function(target,n,d,k,o={}){if(o.gunnerAuto173){const t=s.task;contacts.push({gap:(target.x-g.gunner125.x)*t.dir499,expected:N.Gunner499.contactDistance(g,t)});}return damage.call(this,target,n,d,k,o);};N.GunnerTactics173.scan(g,s);const t=s.task;A.equal(t?.kind,'attack173');let at=null,release=null;for(let i=0;i<hz*5;i++){g.tick(1/hz,{});if(t.phase==='bite'){at??=g.time;A.equal(v.down,0);A.equal(v.maulOwner175,t);A.equal(N.Gunner499.visual(v,g.time)?.phase,'leg-bite');}if(at&&!v.maulOwner175&&release===null)release=g.time;}A.equal(contacts.length,1);A(Math.abs(contacts[0].gap-contacts[0].expected)<=N.Gunner499.config.contactTolerance+1e-7);A.equal(v.hp,195);A(release-at>=2-1e-7);A.equal(s.attackAt,18);A.equal(s.sharedAt,12);}
});
