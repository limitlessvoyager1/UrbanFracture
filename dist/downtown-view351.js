(function(r){'use strict';const N=r.NeonCombat,S=r.PolishedSprites,previous=S.draw,images={},jobs=[];
const inventory={...r.DowntownArt345.images};for(const k of ['streets','nightstreets','hotel','frontages'])delete inventory[k];for(const k of ['dining','retail','hotel-front','residential','nightlife','service','road'])inventory[k]='assets/downtown350/'+k+'.webp';inventory.retail='assets/visual362/neon-cell.webp';inventory.oldLobby='assets/downtown351/lobby.webp';inventory.oldKitchen='assets/downtown351/kitchen.webp?v=repair493';inventory.facadeJoin394='assets/downtown394/riverbloom-spin-cycle.webp';
for(const [key,path]of Object.entries(inventory)){const im=images[key]=new Image();im.environmentSprite161=true;im.environmentSource156=path;jobs.push(new Promise((yes,no)=>{im.onload=yes;im.onerror=()=>no(Error('Downtown artwork missing: '+path));im.src=path;}));}
const pickup=N.Downtown345.windows.find(q=>q.id==='retail-window');if(pickup){pickup.x=2055;pickup.displayY362=300;}
let facadeJoin394;const ready=Promise.all(jobs).then(()=>{facadeJoin394=document.createElement('canvas');facadeJoin394.width=1640;facadeJoin394.height=430;const b=facadeJoin394.getContext('2d');b.drawImage(images.facadeJoin394,0,0,1640,430);b.globalCompositeOperation='destination-in';const mask=b.createLinearGradient(0,0,1640,0);mask.addColorStop(0,'transparent');mask.addColorStop(128/1640,'#fff');mask.addColorStop(1-128/1640,'#fff');mask.addColorStop(1,'transparent');b.fillStyle=mask;b.fillRect(0,0,1640,430);b.globalCompositeOperation='source-over';});S.ready=Promise.all([S.ready,ready]);
function fit(im,row,w,h,rows=3){const rh=im.naturalHeight/rows,ratio=Math.max(w/im.naturalWidth,h/(rh-2)),sw=w/ratio,sh=h/ratio;return{sx:(im.naturalWidth-sw)/2,sy:(row+1)*rh-1-sh,sw,sh,w,h,ratio};}
function image(c,key,row,x,y,w,h,rows=3){const im=images[key];if(!im?.naturalWidth)return false;const q=fit(im,row,w,h,rows);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,q.sx,q.sy,q.sw,q.sh,x,y,w,h);return true;}
function scene(c,g){if(!g.downtown345||g.practice278?.scene284==='hq-training431'||g.uptown||g.estates196||g.route74197||g.slums202||N.Hospital314?.active(g)||N.Feds316?.active(g)||N.Airport309?.active(g)||N.Highway234?.active(g)||N.Hydro243?.active(g)||N.Stadium237?.active(g)||N.Industrial317?.active(g)||N.Subway238?.active(g)||g.yacht195||N.Docks231?.active(g)||N.Prison224?.active(g)||g.casino192||g.government182||N.Mall236?.active(g)||N.Chinatown235?.active(g))return false;const room=N.DowntownRooms345.viewdata(g);if(room?.inside){const row={phone:0,pizza:1,club:2}[room.interior]??0;image(c,'rooms',row,0,0,960,540);return true;}if(N.CacheRooms336.active(g)){if(g.cacheRoom336.id==='rivermere-open'&&r.SlumsArt?.cacheApartment(c))return true;image(c,'rooms',g.cacheRoom336.id==='game-shop'?0:1,0,0,960,540);return true;}if(g.zone>6)return false;
if(g.hotelRoute&&g.zone===3){interior(c,g,g.hotelKitchen?'oldKitchen':'oldLobby');return true;}
if(g.zone===5||g.hotelRoute&&g.zone===6){interior(c,g,'club',g.zone===6?2:g.hotelRoute?1:0);return true;}
street(c,g);windowItems(c,g);return true;}
const panels350=[
 {start:0,end:1680,key:'dining',sx:0,sw:1180},
 {start:1680,end:3150,key:'retail',sx:0,sw:2172},
 {start:3150,end:5040,key:'hotel-front',sx:84,sw:1086},
 {start:5040,end:6720,key:'residential',sx:0,sw:1086},
 {start:6720,end:10080,key:'nightlife',sx:0,sw:2172},
 {start:10080,end:12400,key:'service',sx:0,sw:2172}
];
function street(c,g){
 c.save();c.fillStyle='#24242a';c.fillRect(0,0,960,540);
 for(const q of panels350){const x=q.start-g.camera,w=q.end-q.start;if(x>960||x+w<0)continue;const im=images[q.key];if(!im?.naturalWidth)continue;// Draw each complete facade from one source; no independently tiled upper strip.
 if(q.key==='nightlife'&&!g.hotelRoute)c.drawImage(im,512,0,1086,im.naturalHeight,x,0,1680,430);else c.drawImage(im,q.sx,0,q.sw,im.naturalHeight,x,0,w,430);

 }
 // One source contains both complete shops and their alley; cached edge feathering is outside both signs.
 if(facadeJoin394&&g.camera<5860&&g.camera+960>4220){c.drawImage(facadeJoin394,4220-g.camera,0);g.facadeJoin394={worldX:5040,source:'continuous Riverbloom and Spin Cycle artwork',feather:128};}
 // One road texture and one ground plane across every exterior segment.
 const road=images.road;if(road?.naturalWidth){const w=road.naturalWidth;for(let x=Math.floor(g.camera/w)*w;x<g.camera+960;x+=w)c.drawImage(road,x-g.camera,430,w,110);}
 c.restore();g.scenery350={camera:g.camera,ground:430,panels:panels350.filter(q=>q.start<g.camera+960&&q.end>g.camera).map(q=>q.key),precomposed:true,upperStories363:false,continuousFacade383:true};
}
function interior(c,g,key,row){const im=images[key];if(!im?.naturalWidth)return;const z=g.zoneDefinition,w=z.end-z.start,x=z.start-g.camera;
 c.fillStyle='#292532';c.fillRect(0,0,960,540);
 if(row===undefined)image(c,key,0,x,0,w,540,1);else image(c,key,row,x,0,w,540);
 // Source-edge extension only at camera overscan, never another room or repeated tile.
 if(x>0)c.drawImage(im,0,0,1,im.naturalHeight,0,0,x,540);
 if(x+w<960)c.drawImage(im,im.naturalWidth-1,0,1,im.naturalHeight,x+w,0,960-x-w,540);
}

function actorIndex(f){const a=f.act;if(f.heldBy||f.pairVisual)return 10;if(f.flight)return f.flightPose345?.phase==='ascending'?11:12;if(f.down){const age=f.downAge||0,left=(f.downTotal||1.45)-age;if(f.hp<=0)return age<.10?11:age<.21?12:age<.32?13:14;if(left<.14)return 17;if(left<.29)return 16;if(left<.45)return 15;return age<.10?11:age<.21?12:age<.32?13:14;}if(f.hp<=0)return 14;if(f.stun||f.shock)return f.stun>.35?10:9;if(a){const start=Number.isFinite(a.hitAt)?a.hitAt:a.total*.4;return a.t<start*.75?5:a.t<start+.05?6:a.t<a.total*.75?7:8;}if(f.walk)return 1+Math.floor(((f.walkPhase||0)%1+1)%1*4);return 0;}
function heroPose(f){const a=f.act;if(a?.rolling345){const t=N.Nightshade345.sample(null,a).frame;return{sheet:'heroExtra',index:t<8?12:t<16?13:t<24?14:t<32?15:t<44?16:t<72?17:t<90?10:11};}if(f.flight||f.down||f.hp<=0){const age=f.downAge||0,left=(f.downTotal||1.45)-age;return{sheet:'heroExtra',index:f.flight?7:f.hp<=0?(age<.12?6:age<.27?7:8):left<.15?11:left<.30?10:left<.45?9:age<.12?6:age<.27?7:8};}if(f.walk&&f.running)return{sheet:'heroExtra',index:Math.floor(((f.nightshadeGait252||0)%1+1)%1*6)};if(a?.move344==='dodge'){const t=a.t*60;return{sheet:'heroExtra',index:t<5?18:t<11?19:t<20?20:t<25?21:t<32?22:23};}if(f.hold&&!a?.drone344)return{sheet:'heroExtra',index:12};return null;}
function paint(c,q,im,f){if(q.image)im=images[q.image];c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(f.hitFlash>0)c.filter='brightness(1.22)';c.drawImage(im,...q.rect,-q.ax*q.scale,-q.ay*q.scale,q.rect[2]*q.scale,q.rect[3]*q.scale);c.restore();}
const bodyCache577=new WeakMap();
function cleanBody577(q,image){if(bodyCache577.has(q))return bodyCache577.get(q);const cv=document.createElement('canvas');cv.width=q.rect[2];cv.height=q.rect[3];const pen=cv.getContext('2d',{willReadFrequently:true});pen.drawImage(image,...q.rect,0,0,cv.width,cv.height);const pixels=pen.getImageData(0,0,cv.width,cv.height),removed=r.SpriteEdge577.clean(pixels,cv.width,cv.height,'marcus');pen.putImageData(pixels,0,0);cv.naturalWidth=cv.width;cv.naturalHeight=cv.height;cv.complete=true;const result={q:{...q,image:null,rect:[0,0,cv.width,cv.height]},image:cv,cleaned577:{source:image.src,rect:q.rect.slice(),removed}};bodyCache577.set(q,result);return result;}
function bodyInfo539(f,index=null){const g=r.DowntownRuntime345;if(!g?.downtown345||f.npcIdentity||f.labWorker166||f.scientist166||f.ethan166||f.nora166||f.gus||f.baylor237||f.sterlingBoss195||f.routeTruck197||f.docksJump231||f.prisonGuard224||f.casinoSecurity192||f.dirk182||f.poolBoss193||f.aidan204||f.colt204||f.chinatownPair235||N.Workers233?.is(f))return null;const family=r.DowntownArt345.enemies[f.type];if(!family)return null;const i=index??actorIndex(f),q=r.DowntownArt345.frames[family.sheet][family.start+i],image=images[q.image||family.sheet];if(!image?.naturalWidth)return null;const cleaned=r.EnemyFeedbackView497?.canonicalMarcus539(f)?cleanBody577(q,image):{q,image};return{...cleaned,index:i,sheet:family.sheet,proneMirrored:i===14};}
function body539(c,f,index=null){const q=bodyInfo539(f,index);if(!q)return false;paint(c,q.q,q.image,f);return true;}
S.draw=function(c,f,...args){if(N.Niko283?.ownsVisual(f)||N.LegThrow286?.ownsGround539(f))return previous.call(this,c,f,...args);const g=r.DowntownRuntime345;if(!g?.downtown345||f.baylor237||f.sterlingBoss195||f.routeTruck197||f.docksJump231||f.prisonGuard224||f.casinoSecurity192||f.dirk182||f.poolBoss193||f.aidan204||f.colt204||f.chinatownPair235||N.Workers233?.is(f))return previous.call(this,c,f,...args);if(f.type==='nightshade'){const pose=heroPose(f),q=pose&&r.DowntownArt345.frames[pose.sheet]?.[pose.index];if(q&&images[pose.sheet]?.naturalWidth){paint(c,q,images[pose.sheet],f);f.hdPose345=pose;return true;}const baseIndex=r.NightshadeView344.index(f),bq=r.DowntownArt345.frames.heroBase[baseIndex];paint(c,bq,images.heroBase,f);f.hdPose345={sheet:'heroBase',index:baseIndex};return true;}const family=r.DowntownArt345.enemies[f.type];if(!family)return previous.call(this,c,f,...args);// Native complete-body owners retain their authored movement and paired contact frames.
if(f.type==='thug'&&N.Street209?.is(f)&&!f.weapon&&!f.heldWeapon248||f.type==='biker'&&f.act?.frankieTiming||f.type==='cop'&&f.act?.name==='carmenSpray'||f.act?.martial212||f.pairVisual||f.grapplePose301||f.heldBy||f.hold||f.act?.name==='powerBomb'||f.act?.name==='clinchKnee'||f.walk&&(!f.act||['step','pause','ready'].includes(f.act.kind212)))return previous.call(this,c,f,...args);
const i=actorIndex(f),q=r.DowntownArt345.frames[family.sheet][family.start+i];paint(c,q,images[family.sheet],f);f.hdPose345={index:i,sheet:family.sheet,scale:q.scale};return true;};
// Neck sockets in the HD recoil crops, in source pixels.
const chokeNecks={
 thug:[46,36],knifeThug:[50,39],enforcer:[48,32],biker:[47,38],cop:[61,44],
 flint:[46,37],sato:[55,42],akari:[58,43],bouncer:[61,36],boss:[58,39]
};
function chokeStruggle(c,f,age,rush=false){
 if(!r.DowntownRuntime345?.downtown345)return false;
 const neck=chokeNecks[f.type],family=r.DowntownArt345.enemies[f.type];
 if(!neck||!family)return false;
 const q=r.DowntownArt345.frames[family.sheet][family.start+10];
 const im=images[q.image||family.sheet];
 if(!im?.naturalWidth)return false;
 const [sx,sy,w,h]=q.rect,nx=neck[0]-(rush?14:0),ny=neck[1]+(rush?12:0),k=q.scale;
 const lift=(1-Math.cos(age*17))*.5,bend=Math.sin(age*15),kick=Math.sin(age*22);
 const position=y=>{
  const u=Math.max(0,(y-ny)/(h-ny)),leg=Math.max(0,(u-.32)/.68);
  return [u*u*(bend*8-6)*k+leg*leg*kick*13*k,(y-ny-(8+13*lift)*leg*leg)*k];
 };
 c.save();
 try{
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(f.hitFlash>0)c.filter='brightness(1.22)';
  // Leave the head and neck undistorted. Bend and tuck the lower sprite below the grip.
  c.drawImage(im,sx,sy,w,ny,-nx*k,-ny*k,w*k,ny*k);
  for(let y=ny;y<h;y+=12){
   const next=Math.min(h,y+12),height=(next-y)*k;
   const [x0,y0]=position(y),[x1,y1]=position(next);
   c.save();
   c.transform(1,0,(x1-x0)/height,(y1-y0)/height,x0,y0);
   c.drawImage(im,sx,sy+y,w,next-y,-nx*k,0,w*k,height);
   c.restore();
  }
 }finally{c.restore();}
 return true;
}
function windowItems(c,g){for(const it of g.items){if(!it.window345||it.gone)continue;const x=it.x-g.camera,y=it.y-it.windowElevation345;c.save();c.fillStyle='#b8ffdd44';c.beginPath();c.ellipse(x,y,15,8,0,0,Math.PI*2);c.fill();r.ItemView319.item(c,g,{...it,y:y+7});c.restore();}}
function marker(c,x,arrow,label){if(x< -60||x>1020)return;c.save();c.textAlign='center';c.font='bold 16px sans-serif';c.lineWidth=3;c.strokeStyle='#09111d';c.fillStyle='#ffe78a';c.strokeText('GO '+arrow,x,164);c.fillText('GO '+arrow,x,164);if(label){c.font='bold 9px sans-serif';c.fillStyle='#e9fff9';c.strokeText(label,x,178);c.fillText(label,x,178);}c.restore();}
function foreground(c,g){if(!g.downtown345||g.practice278?.scene284==='hq-training431'||g.uptown||g.estates196||g.route74197||g.slums202||N.Hospital314?.active(g)||N.Feds316?.active(g)||N.Airport309?.active(g)||N.Highway234?.active(g)||N.Hydro243?.active(g)||N.Stadium237?.active(g)||N.Industrial317?.active(g)||N.Subway238?.active(g)||g.yacht195||N.Docks231?.active(g)||N.Prison224?.active(g)||g.casino192||g.government182||N.Mall236?.active(g)||N.Chinatown235?.active(g))return;if(g.zone===2&&!g.hotelRoute&&!g.transition)marker(c,3665-g.camera,'â†‘','THE GRAND HOTEL');for(const q of N.Downtown345.routes(g).filter(q=>!(g.zone===2&&q.door)))marker(c,N.clamp(q.x-g.camera,40,920),q.arrow,q.name);const room=N.DowntownRooms345.viewdata(g);if(room?.inside){if(room.exit?.available)marker(c,room.exit.x,'â†‘');}else for(const q of N.DowntownRooms345.portals(g))if(q.available)marker(c,q.x-g.camera,'â†‘');


if(N.CacheRooms336.active(g))marker(c,144,'â†‘');else for(const q of N.CacheRooms336.portals(g))marker(c,q.x-g.camera,'â†‘');if(g.downtownRoomFade345>0){c.save();c.globalAlpha=Math.min(1,g.downtownRoomFade345/.2);c.fillStyle='#050b15';c.fillRect(0,0,960,540);c.restore();}}

let lobbyMask455;
function windows(g){if(!g.downtown345||!g.hotelRoute||g.zone!==3||g.hotelKitchen||g.downtownRoom345||g.cacheRoom336)return null;const im=images.oldLobby;if(!im?.naturalWidth)return null;const z=g.zoneDefinition,q=fit(im,0,z.end-z.start,540,1),sx=im.naturalWidth/960,sy=im.naturalHeight/320;
 if(!lobbyMask455){const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const p=cv.getContext('2d',{willReadFrequently:true});p.drawImage(im,0,0);const d=p.getImageData(0,0,cv.width,cv.height);for(let i=0;i<d.data.length;i+=4){const r=d.data[i],g=d.data[i+1],b=d.data[i+2],glass=b>35&&b>r*1.05&&b>g*.9;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=glass?255:0;}p.putImageData(d,0,0);lobbyMask455=cv;}
 const panes=[[250,53,50,73],[595,80,16,62],[666,43,113,99]].map(([x,y,w,h])=>[z.start+(x*sx-q.sx)*q.ratio,(y*sy-q.sy)*q.ratio,w*sx*q.ratio,h*sy*q.ratio]);return {origin:0,sourceWidth:1,worldWidth:1,rowHeight:540,worldHeight:540,dayTint:.32,batchPrecipitation:true,panes,stencils:[{image:lobbyMask455,x:z.start-q.sx*q.ratio,y:-q.sy*q.ratio,width:im.naturalWidth*q.ratio,height:im.naturalHeight*q.ratio,clipLeft:z.start,clipRight:z.end}]};}

r.DowntownView348={body539,bodyInfo539,windows,ready,images,scene,foreground,actorIndex,heroPose,marker,fit,panels350,street,windowItems,chokeStruggle};
})(globalThis);
