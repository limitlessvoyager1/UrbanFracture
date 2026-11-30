(function(root){
 'use strict';
 const A=root.WrestlingArena,N=root.NeonCombat,plates=new Map(),plateLoads=new Map(),decodedPlates=new Set();
 function image(key){
  if(!plates.has(key)){
   const img=new Image();plates.set(key,img);
   plateLoads.set(key,new Promise((yes,no)=>{img.onload=()=>{decodedPlates.add(key);yes(img);};img.onerror=()=>no(Error('Wrestling arena artwork missing: '+key));}));
   img.src='assets/wrestling-arena/'+key+'.avif';
  }
  return plates.get(key);
 }
 function prepare(key){image(key);return plateLoads.get(key);}
 function isReady(key){const im=image(key);return decodedPlates.has(key)&&im.naturalWidth>0&&im.naturalHeight>0;}
 const ready=Promise.all(['street','lobby','locker','concourse','ring','ringside'].map(prepare));
 if(root.PolishedSprites)root.PolishedSprites.ready=Promise.all([root.PolishedSprites.ready,ready]);
 function hotelRouteLayout(g,art){
  const back=art.hotelBack;if(!back?.naturalWidth||!back.naturalHeight)return null;
  const start=N.ZONES[4].start,end=N.ZONES[4].end+N.HOTEL_NIGHTLIFE_EXTRA,scale=540/back.naturalHeight,backWidth=back.naturalWidth*scale;
  return {start,backWidth,height:540,opening:{left:start+1550*scale,right:start+2010*scale},
   panels:[{key:'hotelBack',x:start,width:backWidth,sourceLeft:0,sourceFraction:1},
    {key:'nightlifeExtra',x:start+backWidth,width:2350-backWidth,sourceLeft:0,sourceFraction:.8},
    {key:'nightlifeAlt',x:start+2350,width:end-start-2350,sourceLeft:.4,sourceFraction:.6}]};
 }
 function hotelRoute(c,g,art){
  if(!A.atHotel(g))return false;
  const plan=hotelRouteLayout(g,art);
  if(!plan||plan.panels.some(p=>p.width<=0||!art[p.key]?.naturalWidth))return false;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.fillStyle='#151229';c.fillRect(0,0,960,540);
  for(const p of plan.panels){const im=art[p.key],x=p.x-g.camera;if(x>960||x+p.width<0)continue;
   c.drawImage(im,im.naturalWidth*p.sourceLeft,0,im.naturalWidth*p.sourceFraction,im.naturalHeight,x,0,p.width,540);
  }
  c.restore();return true;
 }
 function sign(c,s,x,y,ink='#f6e1b6',size=12){
  c.font='700 '+size+'px system-ui, sans-serif';c.textAlign='center';
  const w=c.measureText(s).width+22;
  c.fillStyle='#181714ee';c.fillRect(x-w/2,y-15,w,23);
  c.strokeStyle='#8e7254';c.strokeRect(x-w/2,y-15,w,23);
  c.fillStyle=ink;c.fillText(s,x,y+1);
 }
 function junction(c,g){
  const x=A.junction-g.camera;
  if(x<-110||x>1070)return;
  c.save();
  sign(c,'Wrestling arena ↓',x,391);
  c.strokeStyle='#f2bc76';c.lineWidth=2;
  c.beginPath();c.moveTo(x-7,423);c.lineTo(x,430);c.lineTo(x+7,423);c.stroke();
  c.restore();
 }
 function background(c,key,width,x){
  const im=image(key);
  if(!im.naturalWidth)return;
  c.imageSmoothingEnabled=true;
  c.drawImage(im,-x,0,width,540);
 }
 const slogans=['IRON ATLAS','CROWN COPPER CROW','RIPTIDE REX','RING ROYALTY','TEAM CHAMP','HEX HAZEL'];
 const shirts=['HEX HAZEL','IRON ATLAS','RIPTIDE REX','COPPER CROW'];
 const colors=['#e5c572','#d5a0d2','#9ad8c5','#efd4c9'];
 const fans=Array.from({length:5},(_,row)=>Array.from({length:row>=3?18:21},(_,i)=>{
  const x=26+i*(row>=3?52:45)+(row%2)*11;
  const beside=x<135||x>825;
  return {x,y:151+row*24+(i*7%5),size:row>=3&&beside?43:25+row*2,
   kind:(i*5+row*3)%6,phase:i*.53+row*2.17,
   sign:(i+row*2)%5===1&&[0,2,3].includes((i*5+row*3)%6),shirt:(i+row)%3===1,beside};
 })).flat().filter(f=>f.y<225||f.beside);
 function fansInMotion(c,g,s){
  const im=image('fans');
  if(!im.naturalWidth)return;
  const w=im.naturalWidth/3,h=im.naturalHeight/2,
   still=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  for(const [i,f]of fans.entries()){
   const r=(i*17%97)/97;
   if(s.crowd<r*.97)continue;
   const movement=still?0:Math.sin(g.time*(2.1+r*2)+f.phase);
   const shouting=still?0:Math.sin(g.time*(s.boo?5:9)+f.phase)*s.cheer;
   const y=f.y-(s.bout?22:11)+movement*2.4+(s.boo?shouting*2:-Math.abs(shouting)*5),
    width=f.size,height=width*h/w;
   c.save();c.translate(f.x,y);c.rotate(still?0:movement*.045+shouting*.034);
   c.globalAlpha=Math.min(1,(s.crowd-r*.97)*6)*.95;
   c.drawImage(im,(f.kind%3)*w,Math.floor(f.kind/3)*h,w,h,-width/2,-height,width,height);
   if(f.shirt){
    c.fillStyle=colors[i%4];c.font='900 '+(width*.136)+'px system-ui';c.textAlign='center';
    c.fillText(shirts[i%4],0,-height*.19,width*.52);
   }
   if(f.sign){
    const offset=-height*(.82+.07*Math.max(0,movement)+.05*Math.abs(shouting));
    c.save();c.translate(0,offset);c.rotate(.08*Math.cos(f.phase)+movement*.06);
    const paper=width*(f.beside?1.16:1.36);
    c.fillStyle='#a98353';c.fillRect(-paper*.29,-width*.12,2,width*.25);c.fillRect(paper*.29,-width*.12,2,width*.25);
    c.fillStyle=colors[(i+2)%4];c.fillRect(-paper/2,-width*.67,paper,width*.63);
    c.strokeStyle='#eee1bc';c.lineWidth=.5;c.strokeRect(-paper/2,-width*.67,paper,width*.63);
    c.fillStyle='#262220';c.font='900 '+width*.16+'px system-ui';c.textAlign='center';
    c.fillText(slogans[i%6],0,-width*.29,paper-3);
    c.restore();
   }
   c.restore();
  }
 }
 function paddedShape(c,x,y,w,h){
  c.moveTo(x+w*.05,y+h*.26);
  c.bezierCurveTo(x+w*.15,y-h*.04,x+w*.86,y-h*.07,x+w*.96,y+h*.24);
  c.bezierCurveTo(x+w*1.02,y+h*.43,x+w*.99,y+h*.70,x+w*.89,y+h*.81);
  c.bezierCurveTo(x+w*.66,y+h*1.04,x+w*.22,y+h*1.03,x+w*.08,y+h*.82);
  c.bezierCurveTo(x-w*.02,y+h*.68,x-w*.03,y+h*.48,x+w*.05,y+h*.26);
  c.closePath();
 }
 const rearCorners=[{post:197,pad:213},{post:746,pad:716}];
 const rearLines=[
  [[215,149],[106,330]],[[216,176],[89,377]],[[216,202],[81,422]],
  [[742,149],[852,331]],[[742,175],[874,378]],[[743,202],[887,427]],
  [[228,146.1],[733,146.1]],[[228,175.5],[733,175.5]],[[228,201.5],[733,201.5]]
 ];
 function ropeBand(c,from,to){
  const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy);
  const nx=-dy/length*1.85,ny=dx/length*1.85;
  c.moveTo(from[0]-nx,from[1]-ny);c.lineTo(to[0]-nx,to[1]-ny);
  c.lineTo(to[0]+nx,to[1]+ny);c.lineTo(from[0]+nx,from[1]+ny);c.closePath();
 }
 function rearRopes(c,im){
  c.save();c.beginPath();
  for(const [from,to] of rearLines)ropeBand(c,from,to);
  for(const {post,pad} of rearCorners){
   c.rect(post,130,15,90);
   for(const y of [140,167,193])paddedShape(c,pad,y,29,22);
  }
  c.clip();
  c.drawImage(im,0,0,960,540);
  c.restore();
 }
 function audienceArea(c,elevated){
  c.beginPath();
  c.moveTo(0,0);c.lineTo(960,0);c.lineTo(960,259);
  c.lineTo(845,259);c.lineTo(elevated?807:820,elevated?215:218);
  c.lineTo(elevated?153:140,elevated?215:218);c.lineTo(115,259);c.lineTo(0,259);
  c.closePath();c.clip();
 }
 function crowd(c,g,s){
  if(s.crowd<=0)return;
  const im=image(s.bout?'ringside':'live');
  if(!im.naturalWidth)return;
  if(!s.bout){
   c.save();c.globalAlpha=s.crowd;
   c.imageSmoothingEnabled=true;c.drawImage(im,0,0,960,540);
   c.restore();
  }
  c.save();audienceArea(c,!!s.bout);fansInMotion(c,g,s);c.restore();
  if(s.bout)rearRopes(c,im);
 }
 function lights(c,g,s){
  if(!s.live&&s.crowd<=0)return;
  const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  c.save();c.globalCompositeOperation='screen';
  for(const [i,source]of [365,605].entries()){
   const t=reduced?0:g.time*(.78+i*.13)+i*Math.PI;
   const center=source+Math.sin(t)*53+(i?-28:28);
   const strength=(.055+.015*Math.cos(t*.8)+.055*s.cheer)*s.crowd;
   const mat=s.bout?A.ring.startY:314;
   const glow=c.createLinearGradient(source,27,center,mat);
   glow.addColorStop(0,'rgba(254,226,184,'+(strength*2)+')');
   glow.addColorStop(.84,'rgba(224,209,188,'+strength+')');glow.addColorStop(1,'rgba(255,240,205,0)');
   c.fillStyle=glow;c.beginPath();c.moveTo(source-8,27);c.lineTo(source+8,27);
   c.lineTo(center+118,mat+9);c.lineTo(center-118,mat+9);c.closePath();c.fill();
   c.save();c.translate(center,mat-8);c.scale(1,.16);
   const pool=c.createRadialGradient(0,0,1,0,0,112);
   pool.addColorStop(0,'rgba(255,228,202,'+(strength*2)+')');pool.addColorStop(1,'rgba(255,228,202,0)');
   c.fillStyle=pool;c.fillRect(-122,-122,244,244);c.restore();
  }
  c.restore();
 }
 function sprite(c,key,frame,columns,rows,x,y,size,flip=false){
  const im=image(key);
  if(!im.naturalWidth)return false;
  const w=im.naturalWidth/columns,h=im.naturalHeight/rows;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.imageSmoothingEnabled=true;
  c.drawImage(im,(frame%columns)*w,Math.floor(frame/columns)*h,w,h,-size/2,-size,size,size);
  c.restore();
  return true;
 }
 const brandonSheets={
  brandon:{rows:3,pad:2,feet:[[[32,18,2],[72,12,1]],[[32,19,3],[71,11,1]],[[31,16,2],[69,11,1]],[[30,16,1],[73,13,1]],[[40,15,1],[79,12,1]],[[28,15,2],[74,19,2]],[[31,19,1],[70,8,3]],[[17,12,1],[90,16,2]],[[29,17,1],[88,13,1]],[[50,25,1]],[[24,19,4],[78,12,1]],[[43,61,1]]]},
  'brandon-extra':{rows:2,pad:2,feet:[[[52,12,1]],[[65,12,1]],[[19,17,2],[70,15,1]],[[27,20,1],[73,10,3]],[[41,52,1]],[[28,30,1],[66,15,6]],[[20,19,2],[82,13,1]],[[20,19,2],[83,13,1]]]},
  'pin-brandon':{rows:1,pad:3,feet:[[[29,14,2],[69,11,3]],[[29,14,4],[54,14,2],[76,24,4]],[[25,17,2],[60,28,2]],[[33,14,2],[68,11,2]]]}
 };
 const brandonSize=147;
 function brandonFrame(key,frame,x=0,y=0){
  const sheet=brandonSheets[key],im=image(key);
  if(!im.naturalHeight)return null;
  return {key,frame,x,y:y+brandonSize*sheet.pad*sheet.rows/im.naturalHeight,sheet};
 }
 function brandonPose(f,g){
  const p=A.presentation(g),a=f.act,n=a?.name??'',finish=g.wrestlingArena?.finish;
  if(finish){
   if(f===finish.loser){
    if(p.key==='fall'&&p.t<.22){
     const stagger=brandonFrame('brandon-extra',2);
     if(stagger)return stagger;
    }
    const fall=p.key==='fall'?Math.max(0,1-p.t/.57):0;
    return brandonFrame('brandon',11,3,3-20*fall);
   }
   const frame=p.key==='count'?1:p.key==='rise'?2:p.key==='announce'||p.key==='celebrate'||p.key==='resultFade'?3:0;
   const pin=brandonFrame('pin-brandon',frame,0,frame===1?5:0);
   if(pin)return pin;
  }
  let frame=0,extra=false;
  if(p){
   const t=g.time;
   frame=p.key==='taunt'?4:p.key==='champion'?[1,2,3,2][Math.floor(p.t*1.6)%4]:[0,1,0,3][Math.floor(t*2.55)%4];
  }else if(f.down||f.hp<=0||f.flight){
   frame=11;
   if(f.hp>0&&f.downTotal-f.downAge<.38&&!f.flight){frame=5;extra=true;}
  }else if(f.stun>0){
   frame=2;extra=true;
  }else if(n==='frontKick'){
   frame=+(a.t>=a.hitAt);extra=true;
  }else if(/clinch|bombGrab|bodySplash|powerBomb/.test(n)||f.hold){
   frame=10;
  }else if(n==='brunoBackElbow'){
   extra=true;frame=a.t>=a.hitAt?6:3;
  }else if(n==='brunoDefensivePivot'){
   extra=true;frame=3;
  }else if(n&&a.t>a.hitAt-.15&&a.t<a.hitAt+.23){
   frame=/upper|antiAir/i.test(n)||a.antiAir?9:n==='oneTwo'&&a.t<=a.hitAt+.08?8:7;
  }else if(n||f.blocking||f.guarding>0){
   frame=1;
  }else if(f.walk){
   frame=[5,0,6,0][Math.floor((f.walkPhase??g.time)*4)%4];
  }
  if(extra){
   const attack=brandonFrame('brandon-extra',frame);
   if(attack)return attack;
  }
  return brandonFrame('brandon',extra?(f.down?11:1):frame);
 }
 function fighter(c,f,g){
  if(!f.brandonBasher)return false;
  const pose=brandonPose(f,g);
  return pose?sprite(c,pose.key,pose.frame,4,pose.sheet.rows,pose.x,pose.y,brandonSize,true):false;
 }
 function fighterShadow(c,g,f,x,y,z,scale){
  if(!f.brandonBasher||f.flight||f.pairVisual||f.heldBy||z>1)return false;
  const pose=brandonPose(f,g);
  if(!pose||pose.y<-1)return false;
  for(const [center,width,inset] of pose.sheet.feet[pose.frame]){
   const px=x+(pose.x+(50-center)*brandonSize/100)*f.dir*scale;
   const py=y+(pose.y-inset*brandonSize/100)*scale+1;
   const radiusX=(width*brandonSize/182+4)*scale,radiusY=3.6*scale;
   c.save();c.translate(px,py);c.scale(radiusX,radiusY);
   const shadow=c.createRadialGradient(0,0,0,0,0,1);
   shadow.addColorStop(0,'rgba(7,10,16,.68)');
   shadow.addColorStop(1,'rgba(7,10,16,0)');
   c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
  }
  return true;
 }
 const pinHeroes=['reina','broxton','nova','forest','niko','orion','nightshade'];
 function heroReaction(c,f,g,paint,alternate=false){
  const p=A.presentation(g),finish=g.wrestlingArena?.finish;
  if(f===g.player&&finish?.winner===f){
   const cover=p.key==='cover'?Math.max(0,p.t/.85-.68)/.32:p.key==='count'?1:p.key==='rise'?1-p.t/.75:0;
   const frame=pinHeroes.indexOf(f.type);
   const custom=frame>=0&&!alternate&&!root.ReinaCostume?.selection(f);
   if(custom&&cover>.47){
    if(f.type==='broxton'&&root.BroxtonCostume){
     const costume=root.BroxtonCostume.hooded(f)?'burgundy':'navy';
     const scale=156/176;
     const bodySize=N.Broxton179?.bodyPolicy?.size??1;
     c.save();c.translate(-6,4);c.scale(-bodySize,bodySize);c.imageSmoothingEnabled=true;
     const painted=root.BroxtonCostume.paint(c,'assets/wrestling-arena/pin-heroes.avif',costume,-78,-156,scale);
     c.restore();
     if(painted)return true;
    }
    const pinSize=f.type==='broxton'?156*(N.Broxton179?.bodyPolicy?.size??1):156;
    if(sprite(c,'pin-heroes',frame,4,2,-6,4,pinSize,true))return true;
   }
   c.save();
   c.translate(-8*cover,-10*cover);
   c.rotate(.58*cover);
   c.scale(1,1-.44*cover);
   if(p.key==='celebrate')c.translate(0,-14*Math.max(0,Math.sin(p.t*7)));
   const result=paint();c.restore();return result;
  }
  if(f!==g.player||p?.key!=='boo')return paint();
  const t=p.t;
  const pulse=Math.sin(Math.PI*Math.min(t/p.length,1));
  const beats=Math.sin(t*10)*pulse;
  c.save();
  switch(p.reaction){
   case 'dismiss':c.transform(1,0,.1*pulse,1,0,0);break;
   case 'stare':c.transform(1,0,-.105*pulse,1,0,0);break;
   case 'salute':c.translate(0,-Math.abs(beats)*10);c.transform(1,0,-.12*beats,1,0,0);break;
   case 'scan':c.translate(7*beats,0);c.transform(1,0,.12*beats,1,0,0);break;
   case 'glasses':c.transform(1,0,-.07*Math.sin(t*5)*pulse,1-.032*pulse,0,0);break;
   case 'brace':c.scale(1.05,1-.09*pulse);break;
   case 'shrug':c.scale(1+.08*pulse,1+.035*beats);break;
   default:c.translate(4*pulse,0);c.scale(1+.04*beats,1-.055*pulse);
  }
  const result=paint();c.restore();return result;
 }
 function staff(c,g){
  const s=g.wrestlingArena,p=A.presentation(g);
  if(!s.bout)return;
  if(s.finish){
   const f=s.finish,slap=[.65,1.93,3.21][p.count-1]??-2;
   let frame=5;
   if(p.key==='fall')frame=p.t>.42?0:5;
   if(p.key==='cover')frame=p.t>.30?1:0;
   if(p.key==='count')frame=p.t<.30?1:p.t-slap<.3?3:2;
   if(p.key==='rise')frame=p.t<.48?4:5;
   if(p.key==='announce')frame=6;
   if(p.key==='celebrate'||p.key==='resultFade')frame=7;
   const x=f.x-f.side*108;
   if(sprite(c,'pin-ref',frame,4,2,x,f.y-5,115,f.side===-1))return;
  }
  if(p){
   const leaving=p.key==='clearRing',u=leaving?Math.min(1,p.t/1.3):0;
   if(u<1){
    const frame=leaving?[3,0][Math.floor(p.t*8)%2]:p.key==='challenger'||p.key==='boo'?1:p.key==='champion'?2:0;
    sprite(c,'staff',frame,4,2,485-u*262,A.ring.startY+6+u*58,126);
   }
   sprite(c,'staff',leaving&&p.t>.76?5:4,4,2,502,A.ring.startY-47,110);
  }else{
   const e=s.bout,h=g.player;
   sprite(c,'staff',Math.abs(e.x-h.x)<95?6:4,4,2,480,A.ring.back+33,109);
  }
 }
 function captions(c,g){
  const p=A.presentation(g);
  if(p?.key==='count'&&p.count){
   c.save();c.textAlign='center';c.font='900 31px system-ui';
   c.lineWidth=5;c.strokeStyle='#151219';c.fillStyle='#ffd88e';
   c.strokeText(p.count+'!',480,493);c.fillText(p.count+'!',480,493);c.restore();
  }
  if(!p?.line)return;
  c.save();
  c.fillStyle='#0a1018';c.fillRect(150,463,660,62);
  c.strokeStyle='#baa26a';c.lineWidth=1;c.strokeRect(150.5,463.5,659,61);
  c.textAlign='center';c.fillStyle='#ffda8d';c.font='bold 14px system-ui';
  c.fillText(p.speaker.toUpperCase(),480,480);
  c.font='600 19px system-ui';c.fillStyle='#fff4df';
  let line='',y=502;
  for(const word of p.line.split(' ')){
   const next=line?line+' '+word:word;
   if(line&&c.measureText(next).width>603){c.fillText(line,480,y);y+=18;line=word;}
   else line=next;
  }
  c.fillText(line,480,y);c.restore();
 }
 const voiceClips={"welcome":[0.0,4.087],"challenger-reina":[4.177,3.261],"challenger-broxton":[7.528,3.934],"challenger-nova":[11.553,4.051],"challenger-forest":[15.694,3.35],"challenger-niko":[19.134,3.779],"challenger-orion":[23.003,3.138],"challenger-nightshade":[26.231,3.376],"champion":[29.697,4.307],"taunt":[34.094,4.359],"taunt-broxton":[38.543,3.444]};
 const pinfallClips={"count-1":[0.0,1.12],"count-2":[1.2,1.12],"count-3":[2.4,1.12],"winner-reina":[3.6,2.6538],"winner-broxton":[6.3338,2.82],"winner-nova":[9.2338,3.14],"winner-forest":[12.4537,2.7779],"winner-niko":[15.3117,2.7325],"winner-orion":[18.1242,2.7315],"winner-nightshade":[20.9357,2.8085],"winner-brandon":[23.8242,3.5482]};
 const tracks=new Map();
 function preloadVoice(audio,pinfall=false){
  if(!audio)return;
  const track=pinfall?'pinfall':'announcer';
  if(!tracks.has(track))tracks.set(track,fetch('assets/wrestling-arena/'+track+'.ogg').then(r=>{
   if(!r.ok)throw Error('Arena voice unavailable');
   return r.arrayBuffer();
  }).then(bytes=>audio.decodeAudioData(bytes)).catch(()=>null));
  return tracks.get(track);
 }
 function dialogue(audio,g,event){
  const key=event.cue,pinfall=event.phase==='count'||event.phase==='announce';
  const clip=(pinfall?pinfallClips:voiceClips)[key];
  const play=buffer=>{
   if(A.presentation(g)?.key!==event.phase)return;
   if(!audio||!buffer||!clip){speak(event.line,event.duration,event.speaker==='Brandon Basher');return;}
   const voice=audio.createBufferSource(),gain=audio.createGain();
   voice.buffer=buffer;gain.gain.value=.78;
   voice.connect(gain).connect(audio.destination);
   voice.start(0,clip[0],clip[1]);
  };
  if(clip&&audio)preloadVoice(audio,pinfall)?.then(play);
  else play(null);
 }
 function speak(line,length,champion){
  const audio=root.speechSynthesis;
  if(!audio||!root.SpeechSynthesisUtterance)return;
  const voices=audio.getVoices().filter(v=>v.localService&&/^en/i.test(v.lang));
  if(!voices.length)return;
  audio.cancel();
  const utterance=new root.SpeechSynthesisUtterance(line);
  utterance.voice=voices[+champion%voices.length];utterance.pitch=champion?.78:1.02;
  utterance.rate=Math.max(1,line.split(' ').length/(Math.max(1,length-.45)*2.4));
  utterance.volume=.78;audio.speak(utterance);
 }
 const performers=[];
 function exhibition(c,g){
  const s=g.wrestlingArena;
  if(s.crowd<.5||s.bout||!root.PolishedSprites)return;
  const beat=g.time*2.35,step=Math.sin(beat),attacker=step>0?0:1;
  for(let i=0;i<2;i++){
   const f=performers[i]??=N.actor(i?'enforcer':'bouncer',0,0);
   const side=i?1:-1,reaching=Math.abs(step);
   f.dir=-side;
   f.act=i===attacker&&reaching>.61?{name:'hook',t:reaching*.5,total:1,hitAt:.41}:null;
   f.walk=reaching<.4?1:0;
   f.walkPhase=(g.time*1.1)%1;
   c.save();c.translate(478+side*(77-reaching*22),296);c.scale(f.dir*.72,.72);
   root.PolishedSprites.draw(c,f,g.time);
   c.restore();
  }
 }
 function poster(c,g){
  const x=801-g.camera,y=253;
  c.fillStyle='#291a1a';c.fillRect(x-76,y-74,152,152);
  c.strokeStyle='#d6a96c';c.lineWidth=2;c.strokeRect(x-76,y-74,152,152);
  c.textAlign='center';c.fillStyle='#edc37e';
  c.font='900 17px system-ui';c.fillText('LIVE WRESTLING',x,y-33);
  c.font='700 14px system-ui';c.fillText('EVERY NIGHT',x,y-8);
  c.font='900 20px system-ui';c.fillText('6–11 PM',x,y+25);
  c.font='11px system-ui';c.fillText('TICKETS IN THE LOBBY',x,y+53);
 }
 function scene(c,g){
  if(!A.active(g))return false;
  const d=A.level(g),s=g.wrestlingArena;
  if(s.intro)image('ringside');
  if(s.finish&&s.bout){image('pin-ref');image(s.finish.won?'pin-heroes':'pin-brandon');}
  c.save();
  c.fillStyle='#272623';c.fillRect(0,0,960,540);
  background(c,s.bout&&d.key==='ring'?'ringside':d.key,d.end,g.camera);
  if(d.key==='ring'){crowd(c,g,s);exhibition(c,g);lights(c,g,s);staff(c,g);}
  if(d.key==='lobby')poster(c,g);
  if(d.key==='locker'){
   for(const q of A.supplies){
    const x=q.x-g.camera;
    sign(c,q.locked?'NOVA · LOCKED':s.rooms.locker.opened.has(q.id)?'Locker searched':q.label+' ↑',x,300);
   }
  }
  for(const q of A.doors(g)){
   const x=q.x-g.camera;
   if(!q.open||x<-130||x>1090)continue;
   sign(c,q.label+' '+(q.direction==='right'?'→':q.direction==='left'?'←':'↑'),x,373);
  }
  if(d.key==='ring'&&s.offer){
   sign(c,A.champion.toUpperCase(),480,377,'#fdd49c',14);
   sign(c,'↑  Accept bout      ↓  Decline',480,407,'#ffe8bd',13);
  }
  c.restore();return true;
 }
 function texture(c,im,sx,sy,sw,sh,x,y,w,h){
  c.drawImage(im,sx*im.naturalWidth/960,sy*im.naturalHeight/540,
   sw*im.naturalWidth/960,sh*im.naturalHeight/540,x,y,w,h);
 }
 function cornerPost(c,im,x,foot,source){
  c.fillStyle='#15191e';c.beginPath();c.ellipse(x,foot+1,10,4,0,0,Math.PI*2);c.fill();
  c.save();c.beginPath();
  c.moveTo(x-6,foot-95);
  c.bezierCurveTo(x-7,foot-101,x+7,foot-101,x+7,foot-95);
  c.lineTo(x+7,foot-2);c.quadraticCurveTo(x,foot+2,x-6,foot-2);
  c.closePath();c.clip();
  texture(c,im,source.post,130,14,87,x-7,foot-101,15,103);
  c.restore();
 }
 function nearPad(c,im,x,y,source,row){
  c.save();c.beginPath();paddedShape(c,x,y-8,34,18);c.clip();
  texture(c,im,source.pad,[140,167,193][row],29,22,x,y-8,34,18);
  c.restore();
 }
 function foreground(c,g){
  if(!A.active(g)||!g.wrestlingArena.bout)return;
  const im=image('ringside');
  if(!im.naturalWidth)return;
  const left=62,right=898,foot=454;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  cornerPost(c,im,left,foot,rearCorners[0]);
  cornerPost(c,im,right,foot,rearCorners[1]);
  for(const [row,y] of [foot-89,foot-59,foot-30].entries()){
   c.beginPath();c.moveTo(left+7,y);c.quadraticCurveTo(480,y+7,right-7,y);
   c.lineWidth=4.4;c.strokeStyle='#111723';c.stroke();
   c.lineWidth=1.3;c.strokeStyle='#82909b';c.stroke();
   nearPad(c,im,left+7,y,rearCorners[0],row);
   nearPad(c,im,right-41,y,rearCorners[1],row);
  }
  c.restore();
 }
 function cheer(audio,strength=.5,boo=false){
  if(!audio)return;
  const length=.55+strength*.7,n=Math.floor(audio.sampleRate*length),t=audio.currentTime;
  const buf=audio.createBuffer(1,n,audio.sampleRate),samples=buf.getChannelData(0);
  let previous=0;
  for(let i=0;i<n;i++){
   previous=.57*previous+.43*(Math.random()*2-1);
   const t=i/audio.sampleRate;
   samples[i]=boo?.50*previous+.28*Math.sin(2*Math.PI*116*t+Math.sin(t*19))+.16*Math.sin(2*Math.PI*149*t):previous*(.85+.15*Math.sin(t*99));
  }
  const source=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter();
  source.buffer=buf;
  filter.type='bandpass';filter.frequency.value=boo?385:920;filter.Q.value=.55;
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(strength*.24,t+.08);
  gain.gain.linearRampToValueAtTime(0,t+length);
  source.connect(filter).connect(gain).connect(audio.destination);source.start();
 }
 root.WrestlingArenaView={ready,prepare,isReady,hotelRoute,hotelRouteLayout,scene,foreground,junction,cheer,fighter,fighterShadow,heroReaction,captions,dialogue,preloadVoice};
})(globalThis);
