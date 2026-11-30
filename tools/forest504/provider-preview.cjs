'use strict';
const fs=require('fs'),path=require('path'),A=require('node:assert/strict'),crypto=require('crypto'),install=require('./provider.js'),phase=require('./phase.cjs');
const R=path.resolve(__dirname,'../..'),OUT=path.resolve(R,'../../../outputs/Forest504'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function run(r){
 const C=require('../fighter-render/prerequisites.cjs').requireCanvas(),data=JSON.parse(fs.readFileSync(path.join(R,'source-art/forest504/provider-data.json'))),root=r.sb;
 for(const a of data.assets){const b=fs.readFileSync(path.join(R,a.archivePath));A.equal(sha(b),a.sha256);A.equal(b.length,a.bytes);}
 const priorPrimary=root.Forest499Primary,priorIdle=root.ForestDowntownArt.idle,descriptors={};for(const k of ['Locomotion','Defense','Recovery','Getup'])descriptors[k]=Object.getOwnPropertyDescriptor(root,'Forest499'+k);
 const api=install(root,{data,activate:true,Image:C.Image,assetSource:a=>fs.readFileSync(path.join(R,a.archivePath))});
 A.equal(api.enabled,false);A.throws(()=>api.activate(),/readiness/);await api.ready;A(api.enabled);A.equal(root.Forest499Primary,priorPrimary);
 const names=['walk0','walk1','walk2','walk3','run0','run1','run2','run3','block','hurt','supine',...phase.steps.map((q,i)=>'getup'+i)],sheet=C.createCanvas(names.length*220,720),ctx=sheet.getContext('2d'),rows=[];ctx.fillStyle='#30383d';ctx.fillRect(0,0,sheet.width,sheet.height);
 function paint(g,p,label,hz,dir){const before=JSON.stringify(p),rng=r.randomState(),time=g.time,col=names.indexOf(label);A(col>=0);const paintCtx=hz===60?ctx:C.createCanvas(400,400).getContext('2d');paintCtx.save();paintCtx.translate((hz===60?col*220:0)+110-(p.x-g.camera),(hz===60?(dir===1?0:360):0)+325-p.y);r.fighterContext(g,paintCtx).drawActor(p);paintCtx.restore();A.equal(JSON.stringify(p),before,'paint Native mutation '+label);A.equal(r.randomState(),rng);A.equal(g.time,time);if(hz===60){ctx.fillStyle='white';ctx.font='12px sans-serif';ctx.fillText(label,col*220+3,dir===1?15:375);}rows.push({hz,dir,label,x:p.x,y:p.y,downAge:p.downAge,gaitPhase127:p.gaitPhase127});}
 try{
 for(const hz of[30,60,120])for(const dir of[-1,1]){
 const g=new r.N.Brawler();A(g.selectHero('forest'));Object.assign(g,{time:1,playing:true,enemies:[],pending:[],items:[],props:[],gunner125:null});g.ai=g.reinforce=g.reinforceFinancial=()=>{};const p=g.player;Object.assign(p,{x:500,y:480,dir,inv:0,wakeInv:0});const clean=JSON.stringify(p);
 // Source dispatch samples use actual Native actor shape; no fake simulation claim.
 for(const mode of['walk','run'])for(let i=0;i<4;i++){Object.assign(p,JSON.parse(clean),{walk:true,gaitRun127:mode==='run',gaitPhase127:(i+.1)/4});A.equal(api.samples.locomotion(p,g.time).index,i);paint(g,p,mode+i,hz,dir);}
 Object.assign(p,JSON.parse(clean),{walk:false,blocking:true});A(api.samples.defense(p,g.time));paint(g,p,'block',hz,dir);
 Object.assign(p,JSON.parse(clean),{walk:false,blocking:false});const e=r.N.actor('thug',700,480);g.enemies=[e];A(g.damage(p,5,-dir,false,{attacker:e}));A(api.samples.recovery(p,g.time));paint(g,p,'hurt',hz,dir);
 Object.assign(p,JSON.parse(clean),{walk:false,blocking:false,inv:0,wakeInv:0});A(g.damage(p,5,-dir,true,{attacker:e}));let next=0,supine=false;
 for(let frame=0;frame<hz*4&&next<phase.steps.length;frame++){g.tick(1/hz,{});if(!supine&&api.samples.recovery(p,g.time)?.kind==='supine'){paint(g,p,'supine',hz,dir);supine=true;}const q=api.samples.getup(p);if(!q)continue;while(next<=q.step){
 // At 30Hz, .08 slice can be skipped by genuine cadence. Sample phase at exact Native window position without advancing/re-timing gameplay.
 const nativeAge=p.downAge;if(next!==q.step)p.downAge=p.downTotal-.48+phase.steps[next].at*.48+1e-8;paint(g,p,'getup'+next,hz,dir);p.downAge=nativeAge;next++;}}
 A(supine);A.equal(next,phase.steps.length);
 for(const extra of[{flight:{}},{jump:{}},{heldBy:e},{pairVisual:{}},{act:{type:'attack'}},{heldWeapon248:{}},{grappleSession119:{active:true}}]){const f={...JSON.parse(clean),walk:true,blocking:true,down:1,downTotal:1,downAge:.9,...extra};A.equal(api.samples.getup(f),null);A.equal(api.samples.defense(f,g.time),null);A.equal(api.samples.locomotion(f,g.time),null);}
 }
 }finally{api.restore();A.equal(root.ForestDowntownArt.idle,priorIdle);A.equal(root.Forest499Primary,priorPrimary);for(const k of Object.keys(descriptors))A.deepEqual(Object.getOwnPropertyDescriptor(root,'Forest499'+k),descriptors[k]);}
 fs.mkdirSync(OUT,{recursive:true});const png=sheet.toBuffer('image/png');fs.writeFileSync(path.join(OUT,'provider-published504.png'),png);const receipt={scope:'Actual published drawActor; real Native damage/tick at30/60/120 both faces. Gait/block samples actual actor shapes, not locomotion simulation. Explicit sub-frame visual sample where 30Hz skips short getup phase. Everypaint actor/time/RNG pure. Candidate only, manual acceptance required.',rows,paints:rows.length,proofSHA256:sha(png),assets:data.assets,holds:data.holds,published:r.renderMetadata.published};fs.writeFileSync(path.join(OUT,'provider-published504.json'),JSON.stringify(receipt,null,2));console.log('PASS provider504',rows.length,'actual published paints; restored');return receipt;
}
module.exports={run};
if(require.main===module)throw Error('Reuse existing shared renderer: await require(thisfile).run(r); no automatic heavy bootstrap');
