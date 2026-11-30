'use strict';
// Passive output-only probe. Never included by shipping HTML/manifest.
const fs=require('node:fs'),crypto=require('node:crypto');
async function install(r,data){const bytes=fs.readFileSync(data.atlasPath);if(crypto.createHash('sha256').update(bytes).digest('hex')!==data.atlasSHA)throw Error('Broxton499 candidate atlas SHA changed');const {loadImage}=require('../fighter-render/prerequisites.cjs').requireCanvas(),image=await loadImage(bytes),sb=r.sb,G=sb.BroxtonGait359,previous=sb.PolishedSprites.draw,policy=sb.SyndicateBackupView365.bodyPolicy;
function sample(phase){let best=0,dist=Infinity;for(let i=0;i<data.phaseCenters.length;i++){const d=Math.abs(((phase-data.phaseCenters[i]+1.5)%1)-.5);if(d<dist){dist=d;best=i;}}return{...data.frames[best],index:best};}
function eligible(f){return f.type==='broxton'&&!f.running&&!f.heldWeapon248&&!sb.BroxtonCostume?.hooded(f)&&G.eligible(f)&&!!f.walk;}
function paint(c,f,q){const z=data.scale,x=data.targetPelvisX-q.sourcePelvis[0]*z,y=data.targetFloorY-q.sourceGroundY*z;c.save();try{c.scale(policy.size*policy.buildWidth,policy.size*policy.height);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,...q.atlasRect,x,y,q.atlasRect[2]*z,q.atlasRect[3]*z);}finally{c.restore();}f.walk499={sourceFrame:q.sourceFrame,phase:f.gait359?.phase,sourceContact:q.sourceStanceContact,localContact:[(data.targetPelvisX+(q.sourceStanceContact[0]-q.sourcePelvis[0])*z)*policy.buildWidth,data.targetFloorY*policy.height],sourcePelvis:q.sourcePelvis,scale:z};return true;}
sb.PolishedSprites.draw=function(c,f,t,k=1){if(!eligible(f))return previous.call(this,c,f,t,k);const state=G.observe(f,t,k);if(!state.moving)return previous.call(this,c,f,t,k);return paint(c,f,sample(state.phase));};
return{sample,paint,eligible,image,data,previous,restore(){sb.PolishedSprites.draw=previous;}};}
module.exports={install};
