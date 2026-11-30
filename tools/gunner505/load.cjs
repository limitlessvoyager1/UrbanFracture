'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),root=path.resolve(__dirname,'../..');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function load(r,options={}){
 const file=options.registryPath||path.join(root,'source-art/gunner505/registry.json'),bytes=fs.readFileSync(file),registry=JSON.parse(bytes),images={},sourceReceipts=[];
 if(!r.renderMetadata?.ready||r.renderMetadata.published?.bodyRouter?.sourceSHA256!==registry.paintProxySource.sha256)throw Error('505 authored paint proxy source not verified against loaded renderer');if(sha(fs.readFileSync(path.join(root,registry.paintProxySource.file)))!==registry.paintProxySource.sha256)throw Error('505 proxy source changed on disk');
 if(options.marcusDescriptorPath){const d=JSON.parse(fs.readFileSync(options.marcusDescriptorPath));if(d.family!=='thug')throw Error('505 Marcus descriptor family changed');for(const q of d.frames){q.decodedRGBAHash=q.sourceRGBA_SHA256;q.sourceVictimDir=q.sourceDir??-1;q.sourceDogDir=1;q.sourceBound=false;}registry.families.thug={reviewed:false,sourceBound:false,standing:{...d,reviewed:false,minFrames:4,minDistinct:4},ground:{reviewed:false,frames:[]},groundRear:{reviewed:false,frames:[]},release:{reviewed:false,frames:[]}};}
 const {Image}=require('../fighter-render/prerequisites.cjs').requireCanvas();const sequences=[registry.growl,registry.gait,registry.leap,...Object.values(registry.families).flatMap(f=>[f.standing,f.ground,f.groundRear,f.release])].filter(Boolean);
 for(const seq of sequences)for(const q of seq.frames){if(!images[q.path]){const p=path.resolve(options.assetRoot||root,options.localAssets===true&&q.localSource?q.localSource:q.path);if(!p.startsWith(root+path.sep))throw Error('505 source escapes workspace');const b=fs.readFileSync(p);if(sha(b)!==q.encodedSHA256)throw Error('505 source SHA mismatch: '+q.path);const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;im.src=b;if(im.width===q.width&&im.height===q.height)resolve();});if(im.width!==q.width||im.height!==q.height)throw Error('505 source dimensions mismatch: '+q.path);images[q.path]=im;sourceReceipts.push({path:q.path,sha256:q.encodedSHA256,width:im.width,height:im.height,declaredStraightRGBAHash:q.decodedRGBAHash});}q.sourceBound=true;}
 for(const[type,f]of Object.entries(registry.families)){f.sourceBound=true;f.identityMatches=v=>v?.type===type&&(type==='enforcer'?r.N.EnemyMotion281?.ordinary(v)===true:type==='thug'?r.N.Street209?.is(v)===true&&!r.N.Workers233?.is(v):false)&&!v.baylor237&&!v.casinoSecurity192&&!v.routeTruck197&&!v.variant&&!v.skin&&!v.weapon&&!v.heldWeapon248;}
 // Explicit source-review fixtures only. Never writes approved bits into files,
 // installs a product global, or claims this is visual/release approval.
 if(options.qaReviewOverride===true){for(const s of sequences)s.reviewed=true;for(const f of Object.values(registry.families))f.reviewed=true;}
 registry.sourceBound=true;
 const bodyMatrix=(f,g)=>{const arena=r.sb.WrestlingArena?.ringScale?.(g,f.y)??1,s=r.sb.NightshadeWorld348.visualFighterScale(f,g)*arena;return{a:f.dir*s,b:0,c:0,d:s,e:f.x,f:f.y};};
 const api=require('./view.cjs').create({N:r.N,registry,images,bodyMatrix,proxyPolicy:{height:(f,g)=>r.N.Plane304?r.N.Plane304.height(g,f):f.type==='gunner125'?f.z||0:0,arenaScale:(g,y)=>r.sb.WrestlingArena?.ringScale?.(g,y)??1}});return{api,registry,images,bodyMatrix,sourceReceipts,registrySHA256:sha(bytes),qaReviewOverride:options.qaReviewOverride===true};
}
module.exports={load};
