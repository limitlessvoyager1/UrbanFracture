'use strict';const fs=require('fs'),vm=require('vm'),A=require('node:assert/strict'),{load}=require('../tools/qa242/runtime.cjs');const{N,sb}=load(283);sb.window=sb;const D=JSON.parse(fs.readFileSync('reports283/asset-import.json'));sb.Image=class{set src(v){this.path=v;this.naturalWidth=224;this.naturalHeight=224;this.onload?.()}};const offscreen=new Proxy({drawImage(){},transform(...a){A.ok(a.every(Number.isFinite),'source-texture affine transform stays finite for images and composited canvases')}},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});sb.document={createElement(){return{width:400,height:260,getContext(){return offscreen}}}};let delegated=0;sb.PolishedSprites={ready:Promise.resolve(),draw(){delegated++;return true},heldFrame262:()=>null,drawHeld245:()=>true,hand269:()=>[12,-65]};sb.CombatView248={weapon(){}};sb.ReverseView285={capture(f){return {image:{path:f.type},w:92,h:137};}};sb.EnemyView281={attackFrame(a){return a.t>=a.hitAt&&a.t<a.hitAt+(a.active||4/60)?4:a.t<a.hitAt?2:6}};vm.runInContext(fs.readFileSync('dist/niko-view283.js','utf8'),sb);let n=0;const ok=(v,m)=>{n++;A.ok(v,m)},draws=[],c=new Proxy({drawImage(im,...a){ok(a.every(Number.isFinite),'finite renderer');draws.push(im.path)}},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
(async()=>{await sb.NikoView283.ready;for(const type of['niko','thug','knifeThug','biker','reina','orion']){const f=N.actor(type,400,480);ok(sb.PolishedSprites.draw(c,f,0,1),'idle safe without optional pair state');}for(const ordinary of [true,false]){
 const q=N.Niko283.config.armbar;
 for(const frame of [...q.stages,q.frames-1]){
  const p=N.actor('niko',400,480),e=N.actor(ordinary?'thug':'enforcer',460,480);
  const a={niko185:true,pair185:true,kind185:'armbar',t:frame/60,dir185:1,zone283:0};
  p.act=a;p.niko283={...N.Niko283.sample(a),action:a,ordinary};
  e.niko283={...p.niko283};e.pairVisual={action:a,cx:e.x,cy:480,sourceDir:1};
  draws.length=0;
  ok(sb.PolishedSprites.draw(c,p,1,1),'new hero pose');
  ok(draws.length===1&&draws[0].endsWith(ordinary?'pair.webp':'hero.webp'),'correct atlas');
  draws.length=0;
  ok(sb.PolishedSprites.draw(c,e,1,1),'synchronized victim');
  ok(ordinary?draws.length===0:draws.length===1&&draws[0]==='enforcer','no duplicate actor; unique enemy retains identity');
 }
}

for(const state of[{weapon:'knife'},{weapon:'knife',walk:1},{act:{name:'draw',t:.1}},{act:{name:'frontKick',t:.32,hitAt:.32,total:.9}},{heldBy:{hold:{}}}]){const f=Object.assign(N.actor('thug',400,480),state);ok(sb.PolishedSprites.draw(c,f,0,1),'Marcus valid pose');}
for(const dir of[-1,1]){const f=N.actor('niko',400,480),e=N.actor('thug',400+dir*74,480);f.dir=dir;e.dir=-dir;f.hold={victim:e,rear:false};e.heldBy=f;draws.length=0;ok(sb.PolishedSprites.draw(c,f,0,1),'two-shoulder textured control mesh in either direction');ok(draws.length===1,'one connected body after two-hand alignment');}
console.log('PASS283 VIEW',n,'optional-state guards, complete paired poses and stable Marcus identity, kick and knife readiness');})().catch(e=>{console.error(e);process.exitCode=1});
