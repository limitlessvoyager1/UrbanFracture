'use strict';
const fs=require('fs'),crypto=require('crypto'),M=require('./matrix.cjs');
const H=b=>crypto.createHash('sha256').update(b).digest('hex');
exports.run=async r=>{
 const rows=[],failures=[],cv=r.createCanvas(1000,700),c=cv.getContext('2d'),boards=new Map(),observed=new WeakMap();
 for(const q of r.sb.ReinaView354?.prepared||[])if(q.image)observed.set(q.image,'Reina354:'+q.id);
 const fixtures=Object.fromEntries(['tools/reina570/matrix.cjs','tools/reina570/render-proof.cjs','tools/reina570/render-current.cjs'].map(p=>[p,H(fs.readFileSync(p))]));const pins={...r.publishedMetadata.sourcePins,...r.renderMetadata.published.rendererSourcePins};
 const known=['thug','knifeThug','sato','big-lou','hitch','nails','harrow','wraith','hero-boss-broxton','civilian-greg','security','leopard'];
 const snapshot=q=>JSON.stringify([q.g.time,...[q.p,q.v].map(f=>[f.id,f.type,f.x,f.y,f.dir,f.hp,f.defense,f.stun,f.down,f.downAge,f.jump,f.flight?.t,f.act?.name,f.act?.t,f.act?.hitAt,f.hold?.victim?.id,f.heldBy?.id])]);
 const result=M.run({r,afterCase(q){if(q.fc570)q.fc570.wetBuffer552.width=1;q.fc570=null;if(global.gc)global.gc();if(rows.length%1000<15){fs.mkdirSync('reports570/render',{recursive:true});fs.writeFileSync('reports570/render/progress.json',JSON.stringify({status:'running/incomplete',captures:rows.length,currentEnemy:q.enemy,currentMove:q.move.id}));}},onFrame(q,meta){
  if(!q.started)return;const a=q.p.act;
  // One draw for each action stage and lifecycle phase, including every distinct
  // damage transition. Native ticks remain continuous between captures.
  const before=snapshot(q),rng=r.randomState(),sources=new Set(),fc=q.fc570??(q.fc570=r.fighterContext(q.g,c)),wet=fc.wetBuffer552.getContext('2d');
  const original=c.drawImage,ow=wet.drawImage;
  const observe=im=>{const raw=observed.get(im)||im.renderSource||im.src;let key=typeof raw==='string'?raw.startsWith('data:')?'[inline image]':raw.split('?')[0]:'[cached canvas '+im.width+'x'+im.height+']';sources.add(key);};
  c.drawImage=function(im,...args){observe(im);return original.call(this,im,...args);};wet.drawImage=function(im,...args){observe(im);return ow.call(this,im,...args);};
  c.resetTransform();c.clearRect(0,0,1000,700);c.save();c.translate(420-(q.p.x-q.g.camera),610-q.p.y);
  let error;try{for(const f of[q.p,q.v].sort((a,b)=>a.y-b.y))fc.drawActor(f);}catch(e){error=e.stack;}finally{c.restore();c.drawImage=original;wet.drawImage=ow;}
  const after=snapshot(q);if(before!==after||r.randomState()!==rng)error=(error||'')+' Native/RNG changed while painting';
  const px=c.getImageData(0,0,1000,700).data;let pixels=0,l=1000,t=700,rr=-1,b=-1;for(let y=0;y<700;y++)for(let x=0;x<1000;x++)if(px[(y*1000+x)*4+3]>200){pixels++;l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);b=Math.max(b,y);}
  if(!pixels)error=(error||'')+' No opaque actor pixels';
  const record={enemy:q.enemy,move:q.move.id,dir:q.dir,...meta,action:a?.name,actionTime:a?.t,stance:a?.stanceAttack381,hp:q.v.hp,down:q.v.down,held:!!q.v.heldBy,pair:!!q.v.pairVisual,pixels,bounds:[l,t,rr,b],sources:[...sources],frameRGBA_SHA256:H(Buffer.from(px)),error:error||null};rows.push(record);if(error)failures.push(record);
  const key=q.enemy+'/'+q.dir+'/'+q.move.id;
  if(known.includes(q.enemy)&&meta.phase==='contact'&&!boards.has(key)){const tile=r.createCanvas(360,280),tc=tile.getContext('2d');tc.fillStyle='#273744';tc.fillRect(0,0,360,280);tc.drawImage(cv,110,270,700,430,0,25,360,221);tc.fillStyle='white';tc.font='13px sans-serif';tc.fillText(q.enemy+' / '+q.move.id+' / '+q.dir,6,16);boards.set(key,{tile,enemy:q.enemy,dir:q.dir,move:q.move.id});}
 }});
 fs.mkdirSync('reports570/render',{recursive:true});
 for(const id of known){const tiles=[...boards.values()].filter(x=>x.enemy===id);if(!tiles.length)continue;const board=r.createCanvas(360*4,280*Math.ceil(tiles.length/4)),bc=board.getContext('2d');for(const[q,z]of tiles.entries())bc.drawImage(z.tile,(q%4)*360,Math.floor(q/4)*280);fs.writeFileSync('reports570/render/'+id+'-contact-board.png',board.toBuffer('image/png'));}
 for(const[n,h]of Object.entries(pins))if(H(fs.readFileSync('dist/'+n))!==h)failures.push({error:'Source changed during proof',file:n});
 for(const[p,h]of Object.entries(fixtures))if(H(fs.readFileSync(p))!==h)failures.push({error:'Fixture changed during execution',file:p});M.save({source:r.renderMetadata.published,fixtures,rows,failures,caseRows:result.rows,counts:{nativeCases:result.rows.length,captures:rows.length,renderFailures:failures.length},scope:'Actual installed game360 drawActor and source-bound real images; Native/RNG preservation, nonempty rendering and explicit source IDs. These checks DO NOT establish anatomical quality or hand contact. Saved boards require manual inspection. Rejected/missed native cases remain in caseRows.',fullCertification:false},'reports570/render/result.json');
 console.log(JSON.stringify({nativeCases:result.rows.length,captures:rows.length,renderFailures:failures.length,firstFailures:failures.slice(0,3)}));
};
