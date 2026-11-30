/* Passive dog-only candidate. No HTML dispatch, Native mutation or victim artwork. */
(function(root){'use strict';
 const D=root.Gunner499ArtData;if(!D||root.Gunner499Art)return;
 const image=new Image(),receipts=new WeakMap();let loaded=false,installed=false;
 const ready=new Promise((resolve,reject)=>{image.onload=()=>{loaded=true;resolve(true);};image.onerror=()=>reject(Error('Gunner499 candidate atlas missing'));image.src=D.path;});
 function plan(f,time,worldScale){
  const q=root.NeonCombat?.Gunner499?.visual(f,time);
  if(!f||f.type!=='gunner125'||f.hp<=0||f.jump||f.z||f.down||f.flight||f.heldBy||f.pairVisual||f.ai126?.state==='Stunned'||f.ai126?.state==='Recovering'||!q?.isDog||q.dog!==f||q.hero?.hp<=0||q.victim?.hp<=0||q.hero?.type!=='forest')return null;
  const guard=q.phase==='telegraph',auto=q.mode==='autonomous'&&q.phase==='leg-bite',ground=q.mode==='commanded'&&['takedown','struggle'].includes(q.phase);
  if(!guard&&!auto&&!ground||auto&&q.victim.down||ground&&!q.victim.down)return null;
  const index=guard?D.guardIndex:D.biteIndices[Math.floor(q.u*12)%D.biteIndices.length],frame=D.frames[index];
  if(!frame?.enabled||D.heldIndices.includes(index))return null;
  const S=Number.isFinite(worldScale)&&worldScale>0?worldScale:null;if(!S)return null;
  const k=D.scale*D.existingDogFactor*frame.importScale,dir=f.dir<0?-1:1;
  const mouth={x:f.x+dir*(frame.mouth[0]-frame.anchor[0])*k*S,y:f.y+(frame.mouth[1]-frame.anchor[1])*k*S};
  let target=null,offset={x:0,y:0},status='READY',reason=null;
  if(!guard){
   target=api.contactResolver?.(f,q,S)||null;
   if(!target&&auto){const v=q.victim;target={x:v.x-q.dir*D.standingAnkle.nearSide,minY:v.y-D.standingAnkle.aboveGround[1],maxY:v.y-D.standingAnkle.aboveGround[0],source:'Native standing root / provisional near-ankle region, not per-pixel victim art'};}
   if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.y??target.minY)||!Number.isFinite(target.y??target.maxY)){status='HOLD';reason='missing-grounded-victim-ankle-source-registration';target=null;}
   else {const y=Number.isFinite(target.y)?target.y:Math.max(target.minY,Math.min(target.maxY,mouth.y));offset={x:target.x-mouth.x,y:y-mouth.y};if(Math.abs(offset.x)>D.maxRenderCorrectionWorld[0]||Math.abs(offset.y)>D.maxRenderCorrectionWorld[1]){status='HOLD';reason='Native-approach-and-source-mouth-do-not-align';}}
  }
  return{frame,index,phase:q.phase,mode:q.mode,u:q.u,k,dir,worldScale:S,mouth,target,offset,status,reason,actorId:f.id,victimId:q.victim.id,source:D.path,missingVictimReactiveFrames:true};
 }
 function paint(c,f,p,sourceOnly){
  const [x,y,w,h]=p.frame.rect,[ax,ay]=p.frame.anchor,dx=sourceOnly?0:p.offset.x,dy=sourceOnly?0:p.offset.y;
  c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(p.dir*dx/p.worldScale,dy/p.worldScale);c.drawImage(image,x,y,w,h,-ax*p.k,-ay*p.k,w*p.k,h*p.k);}finally{c.restore();}
  receipts.set(f,{phase:p.phase,mode:p.mode,u:p.u,index:p.index,frame:p.frame.id,source:p.source,bodyDraws:1,status:p.status,reason:p.reason,sourceOnly:!!sourceOnly,mouthWorld:p.mouth,target:p.target,requiredCorrectionWorld:p.offset,appliedCorrectionWorld:{x:dx,y:dy},missingVictimReactiveFrames:true});return true;
 }
 function drawCandidate(c,f,time,worldScale,options={}){if(!loaded)return false;const p=plan(f,time,worldScale);if(!p)return false;if(p.status!=='READY'&&!options.sourceOnly){receipts.set(f,{phase:p.phase,mode:p.mode,index:p.index,status:p.status,reason:p.reason,bodyDraws:0,requiredCorrectionWorld:p.offset,missingVictimReactiveFrames:true});return false;}return paint(c,f,p,!!options.sourceOnly);}
 function draw(c,f,time,worldScale){return api.enabled&&drawCandidate(c,f,time,worldScale);}
 function install(){const S=root.PolishedSprites;if(!S||installed)return false;const prior=S.draw;S.draw=function(c,f,time,scale){if(api.enabled&&draw(c,f,time,scale))return true;return prior.apply(this,arguments);};S.ready=Promise.all([S.ready,ready]);installed=true;return true;}
 const api=root.Gunner499Art={ready,plan,draw,drawCandidate,install,enabled:false,contactResolver:null,last:f=>receipts.get(f)||null,revision:D.revision,dogOnly:true,heldIndices:D.heldIndices};
})(globalThis);
