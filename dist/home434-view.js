/* Full bodies, shared-family scales, registered head roots and supported seats. */
(function(r){'use strict';const old=r.HomeView338,D=r.Home434Data,N=r.NeonCombat;let railImage=null;const glass=new Map();
 const openings={ground:[[697,215,335,160],[1924,215,110,30]],upper:[[333,216,296,146],[1461,206,250,116],[2031,219,118,248]]};
 function glassSurface(key,box){const id=key+':'+box.join(',');if(glass.has(id))return glass.get(id);const [x,y,w,h]=box,mask=document.createElement('canvas');mask.width=w;mask.height=h;const c=mask.getContext('2d');c.drawImage(old.assets[key],x,y,w,h,0,0,w,h);const pixels=c.getImageData(0,0,w,h),a=pixels.data,eligible=new Uint8Array(w*h);
  for(let i=0;i<eligible.length;i++){const j=i*4,hi=Math.max(a[j],a[j+1],a[j+2]),lo=Math.min(a[j],a[j+1],a[j+2]);eligible[i]=hi-lo<28&&lo>=100&&hi<=192?1:0;a[j]=a[j+1]=a[j+2]=255;a[j+3]=0;}
  // Only connected neutral-glass regions survive. Small metallic glints and
  // foreground detail do not become holes in plates, handles or plants.
  for(let i=0;i<eligible.length;i++)if(eligible[i]){const stack=[i],component=[];eligible[i]=0;while(stack.length){const n=stack.pop();component.push(n);const nx=n%w,ny=Math.floor(n/w);for(const m of [n-1,n+1,n-w,n+w])if(m>=0&&m<eligible.length&&eligible[m]&&Math.abs(m%w-nx)+Math.abs(Math.floor(m/w)-ny)===1){eligible[m]=0;stack.push(m);}}if(component.length>=80)for(const n of component)a[n*4+3]=255;}
  c.putImageData(pixels,0,0);const live=document.createElement('canvas');live.width=w;live.height=h;const result={mask,live};glass.set(id,result);return result;
 }
 function windows(c,g,key,offset,e){const k=2700/2172,city=old.assets.balcony;for(const box of openings[key]){const [x,y,w,h]=box,{mask,live}=glassSurface(key,box),b=live.getContext('2d');b.clearRect(0,0,w,h);const ch=Math.min(550,700*h/w),cw=ch*w/h;
  b.save();b.filter='brightness('+old.daylight(e)+')';b.drawImage(city,520+(700-cw)*.5,key==='upper'?80:280,cw,ch,0,0,w,h);b.restore();old.weather(b,g,0,0,w,h,e);b.globalCompositeOperation='destination-in';b.drawImage(mask,0,0);b.globalCompositeOperation='source-over';c.drawImage(live,x*k,offset+y*k,w*k,h*k);
 }}
 function variant(p){const choice=r.ReinaCostume?.selection?.(p)||p.costume||'default';return D.sprites[choice]?choice:choice==='royal-uniform'?'pheasant-kimono':'default';}
 function selection(g){const p=g.player,s=g.homeNav338;
  if(s.chair434&&s.chair434.phase!=='approach'){
   const u=s.chair434.progress;if(u<.1)return{index:0,x:p.x,y:p.y};
   const stage=u<.32?0:u<.55?1:u<.8?2:3;
   return{index:17+stage,hip:true,x:[750,775,790,790][stage],y:[637,627,621,621][stage],angle:stage===3?.22:0};
  }
  const seat=s.seat339;if(seat&&seat.phase!=='approach'&&seat.progress>.15)return{index:seat.progress<.6?17:18,x:p.x,y:p.y,seated:true};
  return{index:p.walk?(s.stair!=null?21+Math.floor((p.walkPhase||0)*4)%4:(p.running?9:1)+Math.floor((p.walkPhase||0)*8)%8):0,x:p.x,y:p.y};
 }
 function actor(c,g){if(g.player.type!=='reina')return false;const p=g.player,key=variant(p),data=D.sprites[key],im=old.assets[key];if(!im)return true;
  const pose=selection(g),f=data.frames[pose.index],root=pose.hip?f.hip:f.root,z=f.scale;
  c.save();if(!pose.hip&&!pose.seated){c.fillStyle='#080d1538';c.beginPath();c.ellipse(p.x,p.y+2,23,5,0,0,7);c.fill();}
  c.translate(pose.x,pose.y);if(pose.angle)c.rotate(pose.angle);c.scale(pose.hip||pose.seated?1:p.dir||1,1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(im,...f.rect,-root[0]*z,-root[1]*z,f.rect[2]*z,f.rect[3]*z);c.restore();return true;
 }
 function roomForeground(c,g,key,offset){if(key!=='upper')return;const im=old.assets.upper,k=2700/2172;c.save();c.beginPath();
  // Authored foreground equipment remains in front of the glazed view.
  for(const [x,y,w,h]of [[570.5,294,4,161],[587,274,4,180],[611,252,4,198]])c.rect(x*k,offset+y*k,w*k,h*k);c.clip();c.drawImage(im,0,offset,2700,724*k);c.restore();
 }
 function makeRail(im){const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const c=cv.getContext('2d');c.drawImage(im,0,0);const pixels=c.getImageData(0,0,cv.width,cv.height),a=pixels.data;
  for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const j=(y*cv.width+x)*4,neutral=Math.max(a[j],a[j+1],a[j+2])-Math.min(a[j],a[j+1],a[j+2])<22&&Math.max(a[j],a[j+1],a[j+2])<145;
   const lower=x>=145&&x<=815&&y>=1148-(x-150)*.85&&y<=1425-(x-150)*.84,upper=x>=145&&x<=815&&y>=100+(x-150)*.72&&y<=405+(x-150)*.64,landing=x>=805&&x<=1020&&y>=575&&y<=900;
   if(!neutral||!(lower||upper||landing))a[j+3]=0;
  }c.putImageData(pixels,0,0);return cv;
 }
 function rail(c,g,im){if(g.player.x<2600&&g.homeNav338.stair==null)return;railImage??=makeRail(im);const a=N.Home434.stairArt;c.drawImage(railImage,a.x,a.y,a.w,a.h);}
 r.Home434View={actor,selection,roomForeground,rail,variant,windows,openings};
 r.HomeView338={...old,actor(c,g){if(!actor(c,g))old.actor(c,g);},get ready(){return old.ensure();},get loaded(){return old.loaded;}};
})(globalThis);
