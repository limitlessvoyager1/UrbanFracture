/* Realistic home art, registered adult frames and one live environment source. */
(function(r){'use strict';
 const N=r.NeonCombat,H=N.Home338,D=r.Home433Data,old=r.HomeView338,assets={};let loading;
 const paths={...D.assets};for(const [key,v]of Object.entries(D.sprites))paths[key]=v.src;
 function ensure(){return loading??=Promise.all(Object.entries({...paths,...(r.Home434Data?.assets||{})}).map(([key,src])=>new Promise(done=>{const im=new Image();im.onload=()=>{assets[key]=im;done(true);};im.onerror=()=>done(false);im.src=src;}))).then(v=>v.every(Boolean));}
 function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
 function env(g){return g.environment156.effective();}
 function daylight(e){const night=r.UrbanEnvironmentView156?.lighting?.(e)?.night;if(Number.isFinite(night))return 1-.68*Math.max(0,Math.min(1,night));const h=((e.hour%24)+24)%24,day=Math.max(0,Math.min(1,(h-5)/2,(21-h)/3));return .32+.68*day;}
 function weather(c,g,x,y,w,h,e){const t=Number.isFinite(e.elapsed)?e.elapsed:g.homeNav338.elapsed,reduce=r.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(e.cloud>0)rect(c,x,y,w,h,'rgba(70,83,102,'+Math.min(.2,e.cloud*.14)+')');
  const sunset=Math.max(0,1-Math.abs(e.hour-18.5)/1.5);if(sunset>0)rect(c,x,y,w,h,'rgba(229,163,110,'+sunset*.125+')');
  if(e.fog>0)rect(c,x,y,w,h,'rgba(194,207,217,'+Math.min(.6,e.fog*.45)+')');
  if(e.snowCover>0)rect(c,x,y+h*.94,w,h*.06,'rgba(231,239,245,'+Math.min(.7,e.snowCover*.65)+')');
  if(!reduce&&(e.lightning?.flash||0)>0)rect(c,x,y,w,h,'rgba(222,234,255,'+Math.min(.35,e.lightning.flash)+')');
  const rain=Math.max(0,e.rain||0),snow=Math.max(0,e.snow||0),time=reduce?0:t;
  c.lineWidth=1;c.strokeStyle='#d8e8f39a';c.fillStyle='#f1f6fbdc';
  for(let i=0;i<120*(rain+snow);i++){const flake=i<120*snow,px=x+(i*137.71+time*(flake?10:60)+(e.windMph||0)*time)%w,py=y+(i*71.3+time*(flake?33:430))%h;if(flake){c.beginPath();c.arc(px,py,1.6,0,7);c.fill();}else{c.beginPath();c.moveTo(px,py);c.lineTo(px-(e.windMph||0)*.12,py+12);c.stroke();}}
  c.restore();
 }
 function outdoor(c,g,im,x,y,w,h,e=env(g)){c.save();c.filter='brightness('+daylight(e)+') saturate('+(.7+.3*(daylight(e)-.32)/.68)+')';c.drawImage(im,x,y,w,h);c.restore();weather(c,g,x,y,w,h,e);}
 // Coordinates are authored source pixels, split around black window mullions.
 const panes={ground:[[695,215,76,152],[778,215,76,152],[862,215,76,152],[946,215,84,152],[1924,215,110,30]],upper:[[336,217,87,146],[430,217,91,146],[529,217,95,146],[1466,209,75,109],[1549,209,75,109],[1632,209,78,109],[2045,188,47,145],[2101,188,50,145],[2045,343,47,151],[2101,343,50,151]]};
 function windows(c,g,key,offset,e){const scale=2700/2172,im=assets.balcony;for(const [px,py,pw,ph]of panes[key]){const x=px*scale,y=offset+py*scale,w=pw*scale,h=ph*scale;
  const group=key==='ground'?(px<1200?[695,215,335,152]:[1924,215,110,30]):px<1000?[336,217,288,146]:px<1900?[1466,209,244,109]:[2045,188,106,306];
  const [gx,gy,gw,gh]=group,viewWidth=gw*scale,viewHeight=gh*scale;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.filter='brightness('+daylight(e)+')';
  // One continuous city view per opening; mullions never repeat/squeeze the scene.
  const cropH=Math.min(550,700*gh/gw),cropW=cropH*gw/gh;
  c.drawImage(im,520+(700-cropW)*.5,key==='upper'?80:280,cropW,cropH,gx*scale,offset+gy*scale,viewWidth,viewHeight);c.filter='none';weather(c,g,gx*scale,offset+gy*scale,viewWidth,viewHeight,e);rect(c,x,y,w,h,'#b0c7d50b');c.restore();}}
 function floor(c,g,key,y,top,bottom,e){c.save();c.beginPath();c.rect(0,top,2700,bottom-top);c.clip();c.drawImage(assets[key],0,y,2700,724*2700/2172);(r.Home434View?.windows||windows)(c,g,key,y,e);r.Home434View?.roomForeground(c,g,key,y);c.restore();}
 function actor(c,g){if(r.Home434View?.actor(c,g))return;const p=g.player,s=g.homeNav338;
  if(p.type!=='reina'){old.actor(c,s.balconySeat433?{...g,homeNav338:{...s,seat339:{phase:'seated',progress:1}}}:g);return;}
  const selected=r.ReinaCostume?.selection?.(p)||p.costume||'default',key=D.sprites[selected]?selected:selected==='royal-uniform'?'pheasant-kimono':'default';
  // Royal is equipped for battle; retain the previous casual kimono at home.
  const data=D.sprites[key],im=assets[key];if(!im)return;
  const seated=!!s.balconySeat433||s.seat339?.progress>.4,index=seated?9:p.walk?1+Math.floor((p.walkPhase||0)*8)%8:0,f=data.frames[index],z=data.scale;
  c.save();c.fillStyle='#080d1538';c.beginPath();c.ellipse(p.x,p.y+2,23,5,0,0,7);c.fill();c.translate(p.x,p.y);c.scale(p.dir||1,1);c.imageSmoothingEnabled=true;c.drawImage(im,...f.rect,-f.anchor[0]*z,-f.anchor[1]*z,f.rect[2]*z,f.rect[3]*z);c.restore();
 }
 function draw(c,g){const s=g.homeNav338;if(!s)return false;const e=env(g),w=c.canvas.width,h=c.canvas.height;
  c.save();c.setTransform(w/960,0,0,h/540,0,0);rect(c,0,0,960,540,'#171b23');c.translate(-s.camera.x,-s.camera.y);
  if(s.area==='balcony'){outdoor(c,g,assets.balcony,0,240,960,540,e);actor(c,g);}
  else if(s.area==='exterior'){outdoor(c,g,assets.exterior,0,-220,2000,1125,e);actor(c,g);}
  else{floor(c,g,'ground',278,500,1060,e);floor(c,g,'upper',-265,-80,530,e);const stair=N.Home434?.stairArt||{x:2624,y:248,w:326,h:812};c.drawImage(assets.stairs,stair.x,stair.y,stair.w,stair.h);
   const guestY=N.HomeObjects339?.guest(g)?.y||930;if(g.player.y>=guestY)r.HomeView339?.guest(c,g);actor(c,g);if(g.player.y<guestY)r.HomeView339?.guest(c,g);r.Home434View?.rail(c,g,assets.stairs);
  }
  c.restore();c.save();c.setTransform(w/960,0,0,h/540,0,0);rect(c,0,0,960,41,'#0b1423ed');c.font='bold 17px system-ui';c.fillStyle='#f2e4cd';c.fillText('REINA’S HOME',20,27);c.font='13px system-ui';c.fillStyle='#a9dacc';c.fillText(H.room(g).name,210,27);
  const hour=((e.hour%24)+24)%24,label=String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0');c.fillText(label+' · '+(e.snow>.1?'Snow':e.rain>.1?'Rain':e.fog>.3?'Fog':e.cloud>.5?'Cloudy':'Clear'),760,27);
  const q=H.near(g);if(q){const text='E / R3 · '+q.label;c.font='bold 14px system-ui';const tw=c.measureText(text).width;rect(c,480-tw/2-16,476,tw+32,38,'#081d26ed');c.fillStyle='#b2ffe2';c.fillText(text,480-tw/2,501);}
  if(s.area==='interior'&&g.player.x>2610){rect(c,615,64,320,33,'#0b1423df');c.fillStyle='#e1d0b0';c.font='13px system-ui';c.fillText('EAST STAIRWELL · ↑ ascend / ↓ descend',628,86);}
  if(s.portal){c.globalAlpha=Math.sin(Math.min(1,s.portal.t/.44)*Math.PI);rect(c,0,0,960,540,'#111521');}c.restore();return true;
 }
 const api={ensure,draw,actor,assets,panes,weather,daylight,adultHeight:216,get ready(){return ensure();},get loaded(){return Object.keys(paths).every(k=>!!assets[k]);}};
 r.Home433View=api;r.HomeView338=api;
})(globalThis);
