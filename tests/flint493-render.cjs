'use strict';
const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict'),{N,context:sb}=require('./enemy-rework-runtime.cjs')(),{createCanvas,Image}=require('../tools/fighter-render/prerequisites.cjs').requireCanvas();
sb.document={createElement:()=>createCanvas(1,1)};sb.Image=class extends Image{set src(path){super.src=fs.readFileSync('dist/'+path.split('?')[0]);}};
let fallback=0;sb.PolishedSprites={ready:Promise.resolve(),draw(){fallback++;return false;}};
for(const p of ['flint351-art.js','flint-walk362-data.js','flint-grip.js'])vm.runInContext(fs.readFileSync('dist/'+p,'utf8'),sb,{filename:p});
(async()=>{
 await sb.PolishedSprites.ready;const canvas=createCanvas(440,400),c=canvas.getContext('2d'),montage=createCanvas(1760,800),m=montage.getContext('2d');let renders=0;
 const semantic=e=>JSON.stringify([e.hp,e.x,e.y,e.down,e.downTotal,e.downAge,e.act,e.weapon,e.flight,e.landed,e.recovering,e.standingLock]);
 function paint(e){const before=semantic(e),draw=c.drawImage;let bodies=0;c.drawImage=function(im,...args){if(im.naturalWidth>1000&&im.naturalHeight>700)bodies++;return draw.call(this,im,...args);};c.clearRect(0,0,440,400);c.save();c.translate(220,350);c.scale(e.dir,1);try{A(sb.PolishedSprites.draw(c,e,0,1));}finally{c.drawImage=draw;c.restore();}A.equal(bodies,1,'one complete body per frame; no double-head crossfade');A.equal(semantic(e),before,'drawing never changes native clocks, health, weapon or action');const bytes=Buffer.from(c.getImageData(0,0,440,400).data);let bottom=0,pixels=0;for(let y=0;y<400;y++)for(let x=0;x<440;x++)if(bytes[(y*440+x)*4+3]>128){bottom=y;pixels++;}A(pixels>500,'complete body remains visible');A(bottom>=349&&bottom<=352,'ground contact stays at native sole '+bottom);renders++;return bytes;}
 for(const weapon of ['knife','pipe','plank','woodBat'])for(const dir of [-1,1]){
  const e=N.actor('flint',500,480);Object.assign(e,{weapon,dir,hp:95,maxHp:95,downTotal:1.45,landed:true,flight:null,act:null,hitFlash:0,armorFlash211:0});const seen=new Set();
  for(let frame=0;frame<174;frame++){e.down=Math.max(1e-9,1.45-frame/120);e.downAge=1.45-e.down;const q=N.FlintGrip.recoveryFrame493(e);A(q);seen.add(q.index);}
  A.equal(seen.size,8,'all authored recovery poses sampled from native remaining clock');
  for(const [i,remaining]of [1.45,.65,.50,.40,.30,.20,.10,.001].entries()){e.down=remaining;e.downAge=1.45-remaining;paint(e);A(e.weaponVisualGrip.recovery493);if(weapon==='knife'&&dir===1)m.drawImage(canvas,(i%4)*440,Math.floor(i/4)*400);}
  e.down=1e-10;e.downAge=1.45;const tail=paint(e);A(e.weaponVisualGrip.nativeGuard493);e.down=0;e.downAge=0;e.recovering=.2;const settle=paint(e);A.deepEqual(tail,settle,'native post-rise recovery retains the same exact guard');e.recovering=0;const idle=paint(e);A.deepEqual(tail,idle,'get-up tail joins exact armed idle pixels without a snap');
 }
 const paired=N.actor('flint',0,480);paired.weapon='knife';paired.pairVisual={contact122:true};A.equal(sb.PolishedSprites.draw(c,paired,0,1),false);A.equal(fallback,1,'synchronized disarm retains its native owner');
 fs.mkdirSync('../../../outputs/SceneAudit493',{recursive:true});fs.writeFileSync('../../../outputs/SceneAudit493/flint-getup493.png',montage.toBuffer('image/png'));
 console.log(JSON.stringify({suite:'flint493-render',renders,authoredPoses:8,weapons:4,facings:2,nativeStatePreserved:true,exactIdleJoin:true,pairedOwnerRetained:true}));
})().catch(e=>{console.error(e);process.exitCode=1;});
