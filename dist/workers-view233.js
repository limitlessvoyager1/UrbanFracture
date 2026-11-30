
(function(root){'use strict';const N=root.NeonCombat,W=N.Workers233,S=root.PolishedSprites,data=root.WorkerArt233,loaded={},cache=new Map();
const ready=Promise.all(Object.entries(data).map(([key,d])=>new Promise(resolve=>{const im=(globalThis.UFStartupArtwork?.createImage() ?? new Image());im.onload=()=>{loaded[key]=im;resolve(true);};im.onerror=()=>resolve(false);im.src=d.src;})));
function rgb(hex){return[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function palette(e){const id=e.enemyIdentity233,variant=W.heavy(e)?'heavy':'regular',key=variant+'|'+id.appearanceSeed;if(cache.has(key)){const cv=cache.get(key);cache.delete(key);cache.set(key,cv);return cv;}const source=loaded[variant],d=data[variant];if(!source)return null;const cv=document.createElement('canvas');cv.width=source.naturalWidth;cv.height=source.naturalHeight;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(source,0,0);const im=c.getImageData(0,0,cv.width,cv.height),a=id.appearance;
 for(let j=0;j<im.data.length;j+=4){if(im.data[j+3]<100)continue;const rr=im.data[j],gg=im.data[j+1],bb=im.data[j+2];if(rr>110&&rr>gg*1.35&&gg>bb*1.55&&bb<110){const q=rgb(a.vest),shade=Math.max(.4,Math.min(1.15,(rr+gg+bb)/390));for(let k=0;k<3;k++)im.data[j+k]=q[k]*shade;}}
 c.putImageData(im,0,0);cache.set(key,cv);while(cache.size>6){const oldest=cache.keys().next().value,old=cache.get(oldest);old.width=old.height=1;cache.delete(oldest);}return cv;}
function details(c,e,f,k,rootX,rootY,pose){const a=e.enemyIdentity233.appearance,[hx,hy,r]=f.head,x=(hx-rootX)*k,y=(hy-rootY)*k;c.save();c.translate(x,y);if(pose===13)c.rotate(-Math.PI*.5);if(a.style==='curly'){c.fillStyle=a.hair;for(let i=-2;i<=2;i++){c.fillRect(Math.round(i*3-2),Math.round(-r*k*.55-Math.abs(i)%2*2),5,4);}}if(a.beard!=='none'){c.fillStyle=a.hair;const z=a.beard==='beard'?7:a.beard==='mustache'?2:4;c.fillRect(1,3,7,z);c.fillRect(6,1,4,2);}if(a.accessory!=='none'){c.fillStyle=a.accessory==='cap'?a.shirt:'#d7bd62';c.beginPath();c.ellipse(0,-r*k*.40,r*k*.75,r*k*.42,0,Math.PI,Math.PI*2);c.fill();c.fillRect(-r*k*.85,-r*k*.45,r*k*1.9,3);c.fillStyle='#786541';c.fillRect(-r*k*.8,-r*k*.35,r*k*1.75,1);}c.restore();}
function render(c,e,t){const variant=W.heavy(e)?'heavy':'regular',d=data[variant],im=palette(e);if(!d||!im)return false;const a=e.act,r=W.rig(e,a);let pose=r.pose330??0;if(e.down||e.hp<=0){const left=e.downTotal-e.downAge;if(e.hp>0&&left<.45)pose=23+Math.min(4,Math.floor((.45-left)/.45*5));else pose=e.downAge<.10?19:e.downAge<.22?20:e.downAge<.32?21:22;}else if(e.flight)pose=20;else if(e.stun||e.shock||e.heldBy||e.pairVisual)pose=18;const f=d.frames330[pose]||d.frames330[0],[x,y,w,h]=f.rect,[rx,ry]=f.root,k=(W.heavy(e)?157:140)/d.baseHeight;c.save();c.imageSmoothingEnabled=false;if(e.workerFlash233>0)c.filter='brightness(1.8) saturate(.12)';else if(e.hitFlash>0)c.filter='brightness(1.25)';c.drawImage(im,x,y,w,h,-rx*k,-ry*k,w*k,h*k);e.workerVisual330={pose,variant,scale:k,source:d.src,grounded:!!e.down};
 if(e.weapon==='crowbar'&&!e.down&&!e.flight&&!e.heldBy&&!e.pairVisual&&!a?.capture233&&!a?.reversal198){
  const nativeRig=W.rig(e,a),hand={x:(f.hand[0]-rx)*k,y:(f.hand[1]-ry)*k};
  // Measured near-hand sockets follow the authored body; native combat rig remains authoritative.
  const resting=W.heavy(e)?Array(9).fill(-1.95):[-1.95,-1.95,-1.95,-.75,-.75,-.75,-1.95,-1.95,-1.95],angle=!a?(resting[pose]??-1.95):pose===16?-1.95:nativeRig.angle;
  const length=Math.hypot(nativeRig.B.x-nativeRig.hand.x,nativeRig.B.y-nativeRig.hand.y),r={...nativeRig,hand,angle,A:{x:hand.x-Math.cos(angle)*7,y:hand.y-Math.sin(angle)*7},B:{x:hand.x+Math.cos(angle)*length,y:hand.y+Math.sin(angle)*length}};
  root.GusView219.bar(c,r);
  // Only the actual glove covers the grip; do not paste a forearm-sized rectangle over the shaft.
  c.save();c.beginPath();c.ellipse(hand.x,hand.y,4.5,4,0,0,Math.PI*2);c.clip();
  c.drawImage(im,x+f.hand[0]-6/k,y+f.hand[1]-6/k,12/k,12/k,hand.x-6,hand.y-6,12,12);c.restore();
  e.workerVisual330.grip={hand:[hand.x,hand.y],angle,pose,visualOnly:true};
 }c.restore();return true;}
const original=S.draw;S.draw=function(c,e,t,...args){if(W.is(e))return render(c,e,t);return original(c,e,t,...args);};
function portrait(c,e,x,y,size){if(!W.is(e))return false;const d=data[W.heavy(e)?'heavy':'regular'],im=palette(e);if(!d||!im)return false;const f=d.frames[0],[rx,ry,rw,rh]=f.rect;c.save();c.beginPath();c.rect(x,y,size,size);c.clip();c.fillStyle='#263d46';c.fillRect(x,y,size,size);c.drawImage(im,rx+rw*.35,ry,rw*.5,rh*.34,x,y,size,size);c.restore();return true;}
root.WorkersView233={ready,render,portrait,palette,cache};
})(window);
