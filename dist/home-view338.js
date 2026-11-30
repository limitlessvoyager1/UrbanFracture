/* Original illustrated cutaway; one world camera and fixed-scale native hero sprites. */
(function(r){'use strict';const H=r.NeonCombat.Home338,N=r.NeonCombat;let inside=null,outside=null,loading=null,wood=null;const assets={};function ensure(){if(loading)return loading;loading=Promise.all(['home-interior338.webp','home-exterior338.webp'].map(name=>new Promise(done=>{const im=new Image();im.onload=()=>{assets[name]=im;done(true);};im.onerror=()=>done(false);im.src='assets/'+name;}))).then(v=>{inside=assets['home-interior338.webp'];outside=assets['home-exterior338.webp'];return v.every(Boolean);});return loading;}
function pattern(c){if(wood)return wood;const cv=document.createElement('canvas');cv.width=256;cv.height=128;const t=cv.getContext('2d');t.fillStyle='#815c3c';t.fillRect(0,0,256,128);for(let y=0;y<128;y+=16){t.fillStyle=['#775337','#8e6847','#906c4b','#78583e'][(y/16)%4];t.fillRect(0,y,256,15);t.strokeStyle='#412c2066';t.beginPath();t.moveTo(0,y+15);t.lineTo(256,y+15);t.moveTo((y*7)%256,y);t.lineTo((y*7)%256,y+15);t.stroke();for(let i=0;i<15;i++){const x=(i*73+y*3)%256;t.strokeStyle=i%2?'#e3b98018':'#39271522';t.beginPath();t.moveTo(x,y+3+i%9);t.bezierCurveTo(x+7,y+4+i%8,x+17,y+4+i%8,x+25,y+3+i%9);t.stroke();}}wood=c.createPattern(cv,'repeat');return wood;}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}function source(c,im,x,y,w,h,dx,dy,dw,dh){if(!im)return;const sx=im.width/1774,sy=im.height/887;c.drawImage(im,x*sx,y*sy,w*sx,h*sy,dx,dy,dw,dh);}
function floors(c){for(const y of[337,890]){const depth=y===337?193:160;rect(c,0,y,2700,depth,pattern(c));const gr=c.createLinearGradient(0,y,0,y+depth);gr.addColorStop(0,'#3a251944');gr.addColorStop(.5,'#f1c7830b');gr.addColorStop(1,'#23171444');rect(c,0,y,2700,depth,gr);rect(c,0,y+depth,2700,11,'#33251e');rect(c,0,y+depth,2700,2,'#b99a70');rect(c,42,y+depth-63,2590,59,'#373342');c.strokeStyle='#9f855a88';c.lineWidth=2;c.strokeRect(48,y+depth-58,2578,49);c.strokeStyle='#b49d7633';c.beginPath();c.moveTo(48,y+depth-34);c.lineTo(2626,y+depth-34);c.stroke();}}
function stairs(c){rect(c,2662,-80,395,1150,'#302e30');for(let y=-80;y<1070;y+=27)for(let x=2662;x<3050;x+=80){c.strokeStyle='#89756728';c.strokeRect(x+(y%2?20:0),y,80,27);}rect(c,2805,400,13,650,'#14191e');for(let i=29;i>=0;i--){const u=i/29,x=2670+Math.sin(Math.PI*u)*180,y=1010-550*u;c.fillStyle=i%2?'#a08259':'#8a6d4d';c.beginPath();c.moveTo(x-68,y-7);c.lineTo(x+68,y-7);c.lineTo(x+76,y+9);c.lineTo(x-76,y+9);c.closePath();c.fill();rect(c,x-76,y+9,152,6,'#4a3829');c.strokeStyle='#c7b08b';c.lineWidth=1;c.beginPath();c.moveTo(x-68,y-7);c.lineTo(x+68,y-7);c.stroke();}c.strokeStyle='#171d24';c.lineWidth=5;c.beginPath();for(let i=0;i<=40;i++){const u=i/40,x=2670+Math.sin(Math.PI*u)*180+64,y=1010-550*u-77;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();for(let i=0;i<16;i++){const u=i/15,x=2670+Math.sin(Math.PI*u)*180+64,y=1010-550*u;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-78);c.stroke();}rect(c,2600,445,140,20,pattern(c));rect(c,2600,995,140,20,pattern(c));}
function wall(c,q,g){c.save();const p=g.player,s=g.homeNav338;c.globalAlpha=s.stair==null&&s.floor===q.floor&&Math.abs(p.x-q.x)<100&&p.y<q.y+q.h+40?.22:1;c.fillStyle='#5b4c40';c.beginPath();c.moveTo(q.x-4,q.y-42);c.lineTo(q.x+q.w,q.y-42);c.lineTo(q.x+q.w,q.y+q.h-42);c.lineTo(q.x-4,q.y+q.h-42);c.closePath();c.fill();rect(c,q.x-4,q.y+q.h-42,q.w+4,42,'#2d2928');rect(c,q.x-4,q.y-46,q.w+4,q.h+4,'#6b5948');for(let yy=q.y-42;yy<q.y+q.h-42;yy+=16){c.strokeStyle='#a1937b55';c.lineWidth=1;c.beginPath();c.moveTo(q.x-3,yy);c.lineTo(q.x+q.w,yy);c.stroke();}c.strokeStyle='#b19b7b';c.lineWidth=2;c.strokeRect(q.x-4,q.y-46,q.w+4,q.h+4);c.restore();}
function actor(c,g){if(r.ReinaPheasant432?.home(c,g)||r.HomeView339?.actor(c,g))return;const p=g.player,k=N.Forest125.scale(p),s=g.homeNav338;c.save();c.fillStyle='#080b154d';c.beginPath();c.ellipse(p.x,p.y+2,22*k,5,0,0,Math.PI*2);c.fill();c.translate(p.x,p.y);c.scale(p.dir*k,k);const f={...p,act:null,down:0,flight:null,heldBy:null,hold:null,pairVisual:null,stun:0,shock:0,jump:0,grappleZ:0,grappleAngle:0,blocking:false,catchUntil:-1,continuityGait296:null,continuityStop296:null,heldWeapon248:null,weapon:null,nightshadeLanding251:0,nikoPose185:null,nikoPose284:null};r.PolishedSprites.draw(c,f,s.elapsed,k);c.restore();}
function plant(c,x,y,w,t){c.save();c.translate(x,y);rect(c,-21,-37,42,37,'#564039');rect(c,-25,-41,50,8,'#9b7e63');for(let j=0;j<18;j++){const a=j*2.399,dy=-50-Math.sin(j*2)*28,dx=Math.cos(a)*35,sway=Math.sin(t*1.3+j)*Math.min(12,w*.35);c.strokeStyle='#315d39';c.lineWidth=2;c.beginPath();c.moveTo(0,-40);c.quadraticCurveTo(dx*.4,dy,dx+sway,dy-18);c.stroke();c.fillStyle=j%2?'#56854b':'#38683b';c.beginPath();c.ellipse(dx+sway,dy-18,9,17,a,0,7);c.fill();}c.restore();}
function weather(c,g){const s=g.homeNav338,e=g.environment156.effective(),t=s.elapsed,w=e.windMph||0,night=e.hour<6||e.hour>=19;if(night){rect(c,0,-220,2000,1125,'#121c3b3b');for(const x of[1360,1460]){const gl=c.createRadialGradient(x,620,2,x,620,95);gl.addColorStop(0,'#ffc97a99');gl.addColorStop(1,'#ffc97a00');rect(c,x-95,525,190,190,gl);}}if(e.wetness>.1)rect(c,0,725,2000,95,'#99b6e215');if(e.snowCover>0){c.fillStyle='rgba(230,236,245,'+Math.min(.9,e.snowCover)+')';c.fillRect(0,790,2000,30);c.fillRect(180,652,120,3+e.snowCover*12);}plant(c,200,705,w,t);plant(c,1830,685,w,t);const rain=e.rain||0,snow=e.snow||0;c.lineWidth=1;c.strokeStyle='#d7e8ee88';for(let i=0;i<100*(rain+snow);i++){const flake=i<100*snow&&e.temperatureF<32,x=((i*137.7+t*(flake?12:80)+w*t*2)%2100),y=((i*73.4+t*(flake?38:440))%1100)-220;if(flake){c.fillStyle='#edf1f5c9';c.beginPath();c.arc(x+Math.sin(i+t)*4,y,1.7,0,7);c.fill();}else{c.beginPath();c.moveTo(x,y);c.lineTo(x-w*.14,y+14);c.stroke();}}if(e.fog>0)rect(c,0,-220,2000,1125,'rgba(185,193,202,'+(e.fog*.4)+')');}
// Authored panes in the 960 × 480 cutaway proof, inset from mullions and furniture.
const panes=[
 [1,188,138,116,49],[1,778,122,85,55],[1,872,126,23,52],
 [0,310,266,116,59]
];
function indoorWindows(c,g){
 const e=g.environment156.effective(),night=e.hour<6||e.hour>=19;
 const t=g.homeNav338.elapsed,w=e.windMph||0;
 const reduce=r.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 for(const [floor,px,py,pw,ph] of panes){
  const x=px*2661/960,width=pw*2661/960;
  const y=(py*887/480-(floor?146:450))*1.5+(floor?-80:500),h=ph*887/480*1.5;
  const camera=g.homeNav338.camera;
  if(x+width<camera.x||x>camera.x+960||y+h<camera.y||y>camera.y+540)continue;
  c.save();c.beginPath();c.rect(x,y,width,h);c.clip();
  rect(c,x,y,width,h,night?'rgba(10,16,53,.10)':'rgba(217,231,255,.15)');
  if(e.fog>.05)rect(c,x,y,width,h,'rgba(194,211,227,'+e.fog*.16+')');
  if(!reduce&&(e.rain||e.snow)){
   c.strokeStyle='rgba(209,229,248,'+Math.min(.32,.12+e.rain*.24)+')';c.lineWidth=1;
   for(let i=0;i<12;i++){
    const snow=i<e.snow*12;
    if(!snow&&i>=12*e.rain)continue;
    const dx=x+(i*29+t*(snow?8:22)+w*t*.85)%width;
    const dy=y+(i*37+t*(snow?30:145))%h;
    if(snow){
     c.fillStyle='rgba(239,247,250,.48)';c.beginPath();c.arc(dx,dy,1.45,0,Math.PI*2);c.fill();
    }else{
     c.beginPath();c.moveTo(dx,dy);c.lineTo(dx-w*.09,dy+7);c.stroke();
    }
   }
  }
  c.restore();
 }
}
function draw(c,g){const s=g.homeNav338;if(!s)return false;const w=c.canvas.width,h=c.canvas.height;c.save();c.setTransform(w/960,0,0,h/540,0,0);rect(c,0,0,960,540,'#111828');c.translate(-s.camera.x,-s.camera.y);if(s.area==='exterior'){if(outside)c.drawImage(outside,0,-220,2000,1125);weather(c,g);actor(c,g);}else{rect(c,0,-80,3060,1220,'#1c1820');source(c,inside,0,450,1774,260,0,500,2661,390);source(c,inside,0,146,1774,278,0,-80,2661,417);indoorWindows(c,g);floors(c);stairs(c);r.HomeView339?.details(c,g);for(const q of H.walls)if(q.y+q.h<g.player.y||q.floor!==s.floor)wall(c,q,g);const guestY=N.HomeObjects339?.guest(g)?.y||930;if(g.player.y>=guestY)r.HomeView339?.guest(c,g);actor(c,g);if(g.player.y<guestY)r.HomeView339?.guest(c,g);for(const q of H.walls)if(q.y+q.h>=g.player.y&&q.floor===s.floor)wall(c,q,g);if(s.stair!=null){c.strokeStyle='#1d252b';c.lineWidth=3;c.beginPath();c.moveTo(2870,485);c.lineTo(2925,965);c.stroke();}}
c.restore();c.save();c.setTransform(w/960,0,0,h/540,0,0);rect(c,0,0,960,41,'#0b1423e8');c.font='bold 17px system-ui';c.fillStyle='#f2e4cd';c.fillText('REINA’S HOME',20,27);c.font='13px system-ui';c.fillStyle='#a9dacc';c.fillText(H.room(g).name,210,27);const q=H.near(g);if(q){const text='E / R3 · '+q.label;c.font='bold 14px system-ui';const tw=c.measureText(text).width;rect(c,480-tw/2-16,476,tw+32,38,'#081d26ed');c.fillStyle='#b2ffe2';c.fillText(text,480-tw/2,501);}if(s.area==='interior'&&g.player.x>2550){rect(c,615,64,320,33,'#0b1423df');c.fillStyle='#e1d0b0';c.font='13px system-ui';c.fillText('EAST STAIRWELL · ↑ ascend / ↓ descend',628,86);}if(s.portal){c.globalAlpha=Math.sin(Math.min(1,s.portal.t/.44)*Math.PI);rect(c,0,0,960,540,'#111521');}c.restore();return true;}
r.HomeView338={ensure,draw,actor,assets,source,weather,get ready(){return ensure();},get loaded(){return !!inside&&!!outside;}};
})(globalThis);
