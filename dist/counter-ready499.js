/* Counter-ready art and a short contact cue. Native moves own hits and movement. */
(function(root){
 'use strict';
 const N=root.NeonCombat,K=N.Counter248,P=N.Brawler.prototype,S=root.PolishedSprites;
 const damage=P.damage;
 P.damage=function(target,amount,direction,knock,options={}){
   const p=this.player,a=p.act,source=options.attacker;
   const interrupted=a?.name==='counterHold248'&&source!==p&&source!==a.victim&&
     this.enemies.includes(source)&&(target===p||target===a.victim);
   const hp=target.hp;
   const hit=damage.call(this,target,amount,direction,knock,options);
   if(interrupted&&(hit===true||target.hp<hp))K.breakHold(this,a,'CAPTURE BROKEN');
   return hit;
 };

 if(!S||typeof root.Image!=='function')return;
 const heights={reina:146,broxton:152,broxtonHood:152,nova:147,forest:150,niko:148,jack:158,nightshade:145,orion:176};
 const names=Object.keys(heights),images={};
 const ready=Promise.all(names.map(key=>new Promise((resolve,reject)=>{
   const image=(globalThis.UFStartupArtwork?.createImage() ?? new Image());
   image.onload=()=>{images[key]=image;resolve(true);};
   image.onerror=()=>reject(Error('Counter-ready pose missing: '+key));
   image.src='assets/counter-ready499/'+key+'.avif';
 })));
 S.ready=Promise.all([S.ready,ready]);
 const draw=S.draw;
 function cue(c,f,a){
   const ratio=Math.min(1,a.t/K.config.autoBeat),x=f.type==='broxton'?39:32,y=-96;
   if(ratio>=1)return;
   c.save();
   c.globalAlpha=.85*(1-ratio);
   c.strokeStyle='#ffde9a';
   c.lineWidth=1.4;
   c.beginPath();
   c.moveTo(x-7,y);c.lineTo(x-3,y);
   c.moveTo(x+3,y);c.lineTo(x+7,y);
   c.moveTo(x,y-7);c.lineTo(x,y-3);
   c.moveTo(x,y+3);c.lineTo(x,y+7);
   c.stroke();
   c.restore();
 }
 S.draw=function(c,f,t,...args){
   const window=f.counter248||f.jackCounter;
   const otherCostume=(f.type==='reina'&&root.ReinaCostume?.selection(f))||
     (f.type==='nova'&&f.novaCostume==='tracksuit')||
     (f.type==='nightshade'&&root.NightshadeCostume?.selected==='black-ops');
   if(!otherCostume&&window&&t<=window.until&&!f.act&&!f.down&&!f.flight&&!f.stun&&!f.shock){
     const costume=f.type==='broxton'&&root.BroxtonCostume?.hooded(f)?'broxtonHood':f.type;
     const image=images[costume];
     if(image){
       const height=heights[costume],width=image.naturalWidth*height/image.naturalHeight;
       const pivot=root.CounterReadyAnchors499?.[costume]??.45;
       const body=f.type==='broxton'?N.Broxton179?.bodyPolicy:null;
       const sx=body?body.size*body.buildWidth:1,sy=body?body.size*body.height:1;
       c.drawImage(image,-width*pivot*sx,-height*sy,width*sx,height*sy);
       return true;
     }
   }
   const painted=draw.call(this,c,f,t,...args),a=f.act;
   if(a?.name==='counterHold248'&&a.auto248)cue(c,f,a);
   return painted;
 };
})(globalThis);
