'use strict';
const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict'),{N,context:sb}=require('./enemy-rework-runtime.cjs')(),{createCanvas,Image}=require('../tools/fighter-render/prerequisites.cjs').requireCanvas();
const descriptors=Object.getOwnPropertyDescriptors(N.Brawler.prototype),rig=N.Weapons248.rig,release=N.Weapons248.advance;
sb.window=sb;sb.Image=class extends Image{set src(path){this.renderSource=path;super.src=fs.readFileSync('dist/'+path.split('?')[0]);}};
sb.PolishedSprites={ready:Promise.resolve(),draw(){return false;},drawLooseWeapon122(){throw Error('Unclean legacy knife fallback must not run');}};
for(const path of ['combat-view248.js','knife363.js'])vm.runInContext(fs.readFileSync('dist/'+path,'utf8'),sb,{filename:path});
(async()=>{await sb.PolishedSprites.ready;
 const canvas=createCanvas(180,120),c=canvas.getContext('2d'),draw=c.drawImage,blits=[];
 c.drawImage=function(im,...args){blits.push({im,args});return draw.call(this,im,...args);};
 function clear(){c.resetTransform();c.clearRect(0,0,180,120);c.translate(60,60);blits.length=0;}
 clear();A(sb.CombatView248.kevinBlade395(c));A.equal(blits.length,1);A.equal(blits[0].im,sb.StandardKnife363.image,'held/dropped/projectile knife uses clean separately authored asset');
 const [x,,w]=blits[0].args;A(Math.abs(x+w-28)<1e-9,'exact original hand-origin to +28 tip');A.equal(sb.StandardKnife363.tipLength(24),28);
 function cornerAlpha(){return [[56,54],[87,54],[56,67],[87,67]].map(([x,y])=>c.getImageData(x,y,1,1).data[3]);}
 A(cornerAlpha().every(v=>v===0),'no opaque rectangle around clean knife');
 const actual=canvas.toBuffer('image/png'),standard=sb.StandardKnife363;sb.StandardKnife363={draw:()=>false};clear();A(sb.CombatView248.kevinBlade395(c));A.equal(blits.length,0,'cold-asset fallback draws a clean silhouette, not a character crop');A(cornerAlpha().every(v=>v===0));sb.StandardKnife363=standard;
 const bad=new Image();bad.src=fs.readFileSync('dist/assets/repair262/kevin-0.webp');await bad.decode();clear();draw.call(c,bad,57,164,68,28,-4,-6,32,13.18);A(cornerAlpha().some(v=>v>200),'detector rejects original opaque Kevin-clothing crop');
 A.deepEqual(Object.getOwnPropertyDescriptors(N.Brawler.prototype),descriptors,'no native action/physics prototype changes');A.equal(N.Weapons248.rig,rig);A.equal(N.Weapons248.advance,release,'native hit, throw clock and release remain untouched');
 fs.mkdirSync('../../../outputs/SceneAudit493',{recursive:true});fs.writeFileSync('../../../outputs/SceneAudit493/knife493-clean-prop.png',actual);
 console.log(JSON.stringify({suite:'knife493-render',handOrigin:[0,0],tip:28,cleanAsset:true,coldFallback:true,oldCropRejected:true,nativeGeometryAndReleaseUnchanged:true}));
})().catch(e=>{console.error(e);process.exitCode=1;});
