'use strict';
const A=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const {N}=require('./broxton497-runtime.cjs')(),reference=require('../tools/forest499/dog-move-before499.json');
A.equal(reference.sourceCommit,'783a973fe9d7e919a93b3d19a50198753e3ca2f1');
A.equal(crypto.createHash('sha256').update(reference.function).digest('hex'),'ea4c7416cfd46f5f76dc4c082e981bc55abaf43c1a1017cf50639bf8e5ece543');
const old=vm.runInNewContext('('+reference.function+')',{N,clamp:N.clamp});
function game(x,y){const g=new N.Brawler();g.selectHero('forest');g.props=[];Object.defineProperty(g,'bounds',{value:{min:0,max:1000},configurable:true});Object.defineProperty(g,'groundBounds',{value:{min:430,max:530},configurable:true});Object.assign(g.player,{x:500,y:480});N.Forest125.makeDog(g);Object.assign(g.gunner125,{x,y,dir:1,phase:0,state:'idle'});delete g.gunner125.detour239;return g;}
const snapshot=g=>{const d=g.gunner125;return{x:d.x,y:d.y,dir:d.dir,phase:d.phase,state:d.state,detour:d.detour239?{x:d.detour239.prop.x,y:d.detour239.y}:null};};
let replays=0;
for(const hz of [30,60,120])for(const start of [[400,480],[520,440],[610,520]])for(const target of [[525,480],[650,480],[500,440],[-200,400],[1200,550]])for(const obstacle of [false,true]){
 const a=game(...start),b=game(...start);if(obstacle){a.props=[{x:570,y:480,solid:true,hp:10,kind:'crate'}];b.props=[{...a.props[0]}];}
 for(let i=0;i<hz/2;i++){old(a,...target,1/hz,430);N.Forest125.dogMove(b,...target,1/hz,430);A.deepEqual(snapshot(b),snapshot(a),'default behavior identical to frozen source');}
 replays++;
}
const near=game(450,480);for(let i=0;i<60;i++)N.Forest125.dogMove(near,525,480,1/60,430,{allowNearHero499:true});A.equal(near.gunner125.x,525);A.equal(near.gunner125.y,480);
const blocked=game(450,480);blocked.props=[{x:510,y:480,solid:true,hp:10,kind:'crate'}];N.Forest125.dogMove(blocked,525,480,.2,430,{allowNearHero499:true});A(blocked.gunner125.detour239,'the scoped near-hero permission cannot bypass a solid prop');A.equal(blocked.gunner125.x,450);
const bounds=game(450,480);for(let i=0;i<120;i++)N.Forest125.dogMove(bounds,-1000,1000,1/60,500,{allowNearHero499:true});A(bounds.gunner125.x>=-150&&bounds.gunner125.y>=430&&bounds.gunner125.y<=530);
console.log('PASS Gunner499 '+replays+' frozen default movement replays; scoped same-plane approach retains prop and world bounds.');
