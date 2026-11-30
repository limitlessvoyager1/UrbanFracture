
(function(root){'use strict';const N=root.NeonCombat,B=N.Broxton179,pre=root.PolishedSprites.draw;let frames=[];const anchors=[[205,416],[665,416],[1080,416],[1565,416],[220,868],[630,868],[1100,868],[1545,868]],k=.40;
const ready=new Promise(resolve=>{const im=new Image();im.onload=()=>{const seeds=[[200,220],[650,220],[1100,230],[1540,220],[220,650],[640,650],[1100,650],[1540,650]];for(let i=0;i<8;i++){const col=i%4,row=Math.floor(i/4),x=Math.floor(col*im.width/4),y=row?420:0,w=Math.floor((col+1)*im.width/4)-x,h=(row?im.height:420)-y,c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.drawImage(im,x,y,w,h,0,0,w,h);const data=ctx.getImageData(0,0,w,h),v=data.data,seen=new Uint8Array(w*h),q=new Int32Array(w*h);let head=0,tail=0;const seed=(seeds[i][1]-y)*w+seeds[i][0]-x;seen[seed]=1;q[tail++]=seed;while(head<tail){const n=q[head++],xx=n%w;for(const j of[xx?n-1:-1,xx<w-1?n+1:-1,n>=w?n-w:-1,n+w<w*h?n+w:-1])if(j>=0&&!seen[j]&&v[j*4+3]>60){seen[j]=1;q[tail++]=j;}}for(let j=0;j<seen.length;j++)if(!seen[j])v[j*4+3]=0;ctx.putImageData(data,0,0);frames.push({image:c,x:(x-anchors[i][0])*k,y:(y-anchors[i][1])*k,w:w*k,h:h*k});}resolve(true);};im.onerror=()=>resolve(false);im.src='assets/sprites/broxton-combat179.webp';});root.PolishedSprites.ready=Promise.all([root.PolishedSprites.ready,ready]);
const kneeImages={};
const kneeReady=Promise.all(Object.entries(B.kneeSprites).map(([key,entry])=>new Promise((resolve,reject)=>{
 const im=kneeImages[key]=root.UFStartupArtwork?.createImage()??new Image();
 im.onload=resolve;
 im.onerror=()=>reject(Error('Missing backbreaker sprite '+key));
 im.src=entry.src;
})));
root.PolishedSprites.ready=Promise.all([root.PolishedSprites.ready,kneeReady]);
function pose(c,i,f,t,s){
 if(i===5&&f.act?.broxGrapple179&&f.act.move179==='back'){
  const q=B.kneeSprite(f),image=q===B.kneeSprites.burgundy?kneeImages.burgundy:kneeImages.navy;
  if(image?.naturalWidth){
   const scale=152/q.height,[ax,ay]=q.anchor;
   c.save();
   c.imageSmoothingEnabled=true;
   c.imageSmoothingQuality='high';
   c.drawImage(image,-ax*scale,-ay*scale,image.naturalWidth*scale,image.naturalHeight*scale);
   c.restore();
   return true;
  }
 }
const q=frames[i];if(!q)return pre(c,{...f,act:null,broxPose179:null},t,s);c.drawImage(q.image,q.x,q.y,q.w,q.h);return true;}
root.PolishedSprites.draw=function(c,f,t,s){if(f.type!=='broxton'||f.hp<=0||f.down||f.flight||f.heldBy||f.stun)return pre(c,f,t,s);const q=f.broxPose179;const remaining=f.ironWillVisual179||f.ironWillFade179||0;c.save();if(remaining>0){c.shadowColor='#ffc450';c.shadowBlur=(remaining<2?remaining/2:1)*(8+Math.sin(t*3)*1.2);}let r;if(q?.pose!==undefined){if(q.run){const ph=(f.act.t*5)%1;c.save();c.beginPath();c.rect(-200,-64,400,75);c.clip();r=pre(c,{...f,act:null,walk:1,running:true,walkPhase:ph,runPhase:ph,broxPose179:null},t,s);c.restore();c.save();c.beginPath();c.rect(-220,-250,440,186);c.clip();r=pose(c,q.pose,f,t,s);c.restore();}else{const fnum=(f.act?.t||0)*60,bob=f.act?.name==='ironWill179'&&fnum<19?Math.sin(fnum*.85)*1.6:0;if(bob){c.save();c.beginPath();c.rect(-220,-64,440,80);c.clip();r=pose(c,q.pose,f,t,s);c.restore();c.save();c.beginPath();c.rect(-220,-250,440,186);c.clip();c.translate(0,bob);r=pose(c,q.pose,f,t,s);c.restore();}else r=pose(c,q.pose,f,t,s);}}else if(q?.base!==undefined){const sh=root.PolishedSprites.sheets.broxton,fr=sh?.frames[q.base];if(fr){c.drawImage(fr.image,fr.x*sh.scale,fr.y*sh.scale,fr.w*sh.scale,fr.h*sh.scale);r=true;}else r=pre(c,{...f,act:null},t,s);}else if(f.flex179>0&&!f.down&&!f.stun&&!f.act)r=pose(c,7,f,t,s);else r=pre(c,f,t,s);c.restore();return r;};
const hud=root.NeonChargeView130.hud;root.NeonChargeView130.hud=function(g){if(g.player.type!=='broxton')return hud(g);const q=B.state(g),c=g.player.charge130;if(q.active>0)return 'IRON WILL — '+q.active.toFixed(1)+'s';if(q.cooldown>0)return 'IRON WILL CD — '+Math.ceil(q.cooldown)+'s';if(c?.ready)return 'IRON WILL · READY';if(c?.held)return 'IRON WILL '+Math.min(100,Math.floor(c.age/3*100))+'%';return 'IRON WILL · HOLD 3s';};
root.NeonBroxtonView179={ready,frames:()=>frames,scale:k};
})(window);
