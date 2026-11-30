(function($27){'use strict';const E=$27.UrbanEnvironment156,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));const $31=new WeakMap(),lru=new Map(),$63=new WeakSet();let $15=0,$46=0,$61=0,$3=1,$1='high',$9=false;
const eligible=/\/(districts-atlas|downtown-night-stage|downtown-extension|velvet-exterior|service-alley|hotel-back-alley|hotel-nightlife|financial-(alt|crash-frontage|streets)|uptown-(promenade|park|mall|block)|mall-[ab]155|lakeside140|deep-woods147|woods139|riverfront160|riverfront151|riverfront-dock152)/;
const nightSource=/districts-atlas|downtown-night-stage|downtown-extension|velvet-exterior|service-alley|hotel-back-alley|hotel-nightlife/;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function parkLamp161(x,ny,w){if(ny<.20||ny>.34)return false;return w>4000?[158,3058,3242].some(a=>Math.abs(x-a*w/5100)<45*w/5100):Math.abs(x/w-.075)<.025;}
function skyLimit161(src){return/uptown-park|lakeside140|deep-woods147/.test(src)?0:.53;}
function sourceOf(im){return im.environmentSource156||im.src||'';}
function isScenery(im,src=sourceOf(im)){if(im.environmentSprite161)return false;return eligible.test(src)||!!im.environmentScenery156||!!src&&!/(sprites|traffic|portrait|workers|trail-log|occlusion|arthur)/i.test(src)&&(im.naturalWidth||im.width)*(im.naturalHeight||im.height)>200000;}
function prepare(im,force=false){if(!im)return null;if($31.has(im)){const hit=$31.get(im);if(hit){lru.delete(im);lru.set(im,hit);}return hit;}const src=sourceOf(im);if(!force&&!isScenery(im,src))return null;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h||im.complete===false)return null;try{const $47=canvas(w,h),p=$47.getContext('2d',{willReadFrequently:true});p.drawImage(im,0,0);const raw=p.getImageData(0,0,w,h),$5=raw.data,$51=p.createImageData(w,h),sky=p.createImageData(w,h),$19=nightSource.test(src),$73=/districts-atlas/.test(src),$40=/financial-(crash-frontage|streets)/.test(src),$41=$73?h/3:$40?h/3:h,$52=$73?w/2:w;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4,r=$5[j],g=$5[j+1],b=$5[j+2],lum=(r+g+b)/3,ny=(y%$41)/$41,warm=r>g*1.08&&g>b*1.13&&r>128,$78=(Math.max(r,g,b)-Math.min(r,g,b)>95)&&Math.max(r,g,b)>175;if(ny<.79&&(!/uptown-park/.test(src)||parkLamp161(x,ny,w))&&(warm||$19&&$78)){$51.data[j]=r;$51.data[j+1]=g;$51.data[j+2]=b;$51.data[j+3]=Math.round(clamp((Math.max(r,g,b)-115)/100)*$5[j+3]*.72);}if($19){const $2=ny>.83,gamma=v=>Math.pow(v/255,.6)*255;let rr=gamma(r)*1.08,gg=gamma(g)*1.03,bb=gamma(b)*.92;if(warm||$78){rr*=.79;gg*=.83;bb*=.9;}if($2){const l=clamp(lum,15,100),$32=56+l*.65;rr=$32*1.05;gg=$32*1.02;bb=$32;}$5[j]=clamp(rr,0,255);$5[j+1]=clamp(gg,0,255);$5[j+2]=clamp(bb,0,255);}else if($40&&ny>.83){const $32=58+clamp(lum,15,105)*.65;$5[j]=$32*1.04;$5[j+1]=$32*1.02;$5[j+2]=$32;}}
const $58=[],$79=new Uint8Array(w*h),$74=new Int32Array(w*h);let $69=0,$70=0;
const offer=(x,y,x0,x1,y0,y1)=>{if(x<x0||x>=x1||y<y0||y>=y1)return;const i=y*w+x;if($40){const row=Math.floor(y/$41),fy=(y%$41)/$41;if(row===0&&(x<w*.55||fy>.30)||row===1&&fy>.18||row===2&&(x<w*.67||fy>.30))return;}if($79[i])return;const j=i*4,r=$5[j],g=$5[j+1],b=$5[j+2];if(!(b>r*1.17&&b>g*1.07&&g>100||r>190&&g>195&&b>=r+2&&b>=g))return;$79[i]=1;$74[$70++]=i;};
for(let y0=0;y0<h;y0+=Math.round($41))for(let x0=0;x0<w;x0+=Math.round($52)){$69=$70=0;let $62=w,$64=h,$65=-1,$71=-1;const x1=Math.min(w,x0+Math.round($52)),y1=Math.min(h,y0+Math.round($41*skyLimit161(src)));for(let x=x0;x<x1;x++)offer(x,y0,x0,x1,y0,y1);while($69<$70){const i=$74[$69++],x=i%w,y=Math.floor(i/w);$62=Math.min($62,x);$65=Math.max($65,x);$64=Math.min($64,y);$71=Math.max($71,y);sky.data[i*4+3]=$5[i*4+3];offer(x-1,y,x0,x1,y0,y1);offer(x+1,y,x0,x1,y0,y1);offer(x,y+1,x0,x1,y0,y1);}if($65>=$62)$58.push([$62,$64,$65-$62+1,$71-$64+1,x0,y0,$52,$41]);}
const cropAlpha443=src.includes('/district-joins443/')?Uint8Array.from({length:w*h},(_,i)=>raw.data[i*4+3]):null;const $16=$27.Scenery230?.prepare(raw,w,h,src,$47);if($16){const blendedSky=$27.Scenery230.recipe(src)?.continuousSky;for(let i=0;i<w*h;i++){const alpha=i*4+3;sky.data[alpha]=Math.round($16.sky[i]*(cropAlpha443?cropAlpha443[i]/255:1));if(blendedSky)$51.data[alpha]*=Math.max(0,1-$16.sky[i]/104);}}p.putImageData(raw,0,0);const $33=canvas(w,h),$48=canvas(w,h);$33.getContext('2d').putImageData($51,0,0);$48.getContext('2d').putImageData(sky,0,0);const $25=$58.map(([x,y,rw,rh,cellX,cellY,$52,cellH])=>{const m=canvas(rw,rh);m.getContext('2d').drawImage($48,x,y,rw,rh,0,0,rw,rh);return{x,y,w:rw,h:rh,fullW:$52,fullH:cellH,cellX,cellY,mask:m,sky:canvas(rw,rh),skyKey:null};});const $53={base:$47,emission:$33,mask:$48,sky:canvas(1,1),regions:$25,src,w,h,scenery230:$16,skyPixels230:$16?.skyPixels||0};const $43=($16?.bytes||0)+w*h*12+4+$25.reduce((sum,r)=>sum+r.w*r.h*8,0);$53.bytes=$43;while($15+$43>128*1024*1024&&lru.size){const[old,rec]=lru.entries().next().value;lru.delete(old);$31.delete(old);$15-=rec.bytes;$27.Scenery230?.release(rec);for(const key of['base','emission','mask','sky']){rec[key].width=1;rec[key].height=1;}for(const r of rec.regions||[])for(const key of['mask','sky']){r[key].width=1;r[key].height=1;}}$31.set(im,$53);lru.set(im,$53);$15+=$43;$46++;return $53;}catch(err){$61++;$31.set(im,null);return null;}}
function warm(im){if(!im||$63.has(im)||$31.has(im))return;$63.add(im);const run=()=>prepare(im);if($27.requestIdleCallback)requestIdleCallback(run,{timeout:700});else setTimeout(run,0);}
const $44=[[0,[10,17,39],[40,54,80],.76],[4,[27,34,60],[107,87,105],.62],[6,[104,151,189],[245,181,130],.22],[9,[81,168,223],[189,220,231],0],[13,[66,161,222],[193,225,235],0],[17,[118,167,193],[246,178,113],.13],[18.5,[77,89,139],[217,112,104],.40],[20.5,[18,33,64],[76,81,117],.72],[24,[10,17,39],[40,54,80],.76]];
const soften=t=>{const value=clamp(t);return value*value*(3-2*value);};
function lighting(s){
 let early=$44[0],late=$44[1];
 for(let i=1;i<$44.length;i++){
  early=$44[i-1];late=$44[i];
  if(s.hour<=late[0])break;
 }
 const progress=clamp((s.hour-early[0])/(late[0]-early[0]));
 const mix=(from,to)=>from.map((value,i)=>Math.round((value+(to[i]-value)*progress)*(1-s.cloud*.4)+(90+i*7)*s.cloud*.4));
 const sky=E.celestial(s.hour,s.cloud);
 const warm=Math.max(soften((s.hour-4.0)/1.5)*(1-soften((s.hour-6)/2)),
  soften((s.hour-15.5)/2)*(1-soften((s.hour-18.4)/1.8)))*(1-s.cloud*.74);
 return {
  top:mix(early[1],late[1]),bottom:mix(early[2],late[2]),
  night:early[3]+(late[3]-early[3])*progress,
  sun:Math.cos(sky.sunPosition.progress*Math.PI),warm,sky
 };
}
function celestial217(c,s,w,h,ox=0,oy=0){
 const sky=E.celestial(s.hour,s.cloud);
 c.save();
 if(sky.starVisibility>.002){
  c.fillStyle='#e0ebff';
  for(let i=0;i<64;i++){
   c.globalAlpha=sky.starVisibility*(.35+(i%7)*.085);
   const size=i%11===0?1.6:.9;
   c.fillRect(ox+(i*131.7)%w,oy+h*((i*17%71)/100),size,size);
  }
 }
 for(const [body,color,radius] of [[sky.sunPosition,'#ffe4ab',10],[sky.moonPosition,'#e4edfa',7]]){
  if(!body.visible)continue;
  const x=ox+w*(.12+.76*body.progress),y=oy+h*(.76-.64*body.elevation);
  c.globalAlpha=body.opacity*.2;
  c.fillStyle=color;
  c.beginPath();c.arc(x,y,radius*1.65,0,Math.PI*2);c.fill();
  c.globalAlpha=body.opacity;
  c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill();
 }
 c.restore();
}
const reducedMotion=$27.matchMedia?.('(prefers-reduced-motion: reduce)');
function strike(s,reduced=false){
 return $9||reduced||reducedMotion?.matches?0:s.lightning?.flash||0;
}
function boltKey(s){
 const exposure=strike(s);
 return exposure&&s.lightning.bolt?s.lightning.id+':'+Math.round(exposure*40):'';
}
function strikePosition(s){
 return .20+(E.hash(s.seed+'|strike|'+s.lightning.id)%601)/1000;
}
function skyBolt(c,s,width,height,ox=0,oy=0){
 const flash=strike(s);
 if(!flash||!s.lightning.bolt)return;
 const x=ox+width*strikePosition(s);
 const rng=new E.Random(E.hash(s.seed+'|bolt|'+s.lightning.id));
 const points=Array.from({length:11},(_,i)=>[x+(i===0?0:(rng.next()-.5)*width*.052),oy+i*height*.074]);
 c.save();c.lineJoin='round';
 c.beginPath();
 for(const [i,[px,py]] of points.entries()){if(i===0)c.moveTo(px,py);else c.lineTo(px,py);}
 c.globalAlpha=clamp(flash*2.5);c.lineWidth=5;c.strokeStyle='#829eff';c.stroke();
 c.globalAlpha=clamp(flash*5);c.lineWidth=1.6;c.strokeStyle='#f0f5ff';c.stroke();
 const [bx,by]=points[4];
 c.beginPath();c.moveTo(bx,by);c.lineTo(bx-width*.022,by+height*.115);c.lineTo(bx-width*.019,by+height*.18);c.stroke();
 c.restore();
}
function skyTexture(rec,s,L){const $14=Math.round(s.hour*240)/240,$4=Math.round(s.cloud*100)/100,$54=Math.floor(s.elapsed*4)/4,key=[$14,$4,$54,$1,boltKey(s)].join(':');if(key===rec.skyKey)return rec.sky;rec.skyKey=key;s={...s,hour:$14,cloud:$4,elapsed:$54};L=lighting(s);const c=rec.sky.getContext('2d');c.globalCompositeOperation='source-over';const gr=c.createLinearGradient(0,(rec.cellY||0)-(rec.y||0),0,(rec.cellY||0)+rec.fullH*.55-(rec.y||0));gr.addColorStop(0,'rgb('+L.top+')');gr.addColorStop(1,'rgb('+L.bottom+')');c.fillStyle=gr;c.fillRect(0,0,rec.w,rec.h);celestial217(c,s,rec.fullW,rec.fullH*.40,(rec.cellX||0)-(rec.x||0),(rec.cellY||0)-(rec.y||0));if($1!=='low'&&s.cloud>.02){c.fillStyle='rgba(225,232,238,'+(.12+s.cloud*.45)+')';for(let i=0;i<12;i++){const x=((i*241+(s.windDrift??s.elapsed*3)*.3)%(rec.fullW+250))-125+(rec.cellX||0)-(rec.x||0),y=(rec.cellY||0)+rec.fullH*(.04+(i%4)*.045)-(rec.y||0);c.beginPath();c.ellipse(x,y,70+(i%3)*23,12+i%3*3,0,0,Math.PI*2);c.fill();}}skyBolt(c,s,rec.fullW,rec.fullH*.4,(rec.cellX||0)-(rec.x||0),(rec.cellY||0)-(rec.y||0));c.globalCompositeOperation='destination-in';c.drawImage(rec.mask,0,0);c.globalCompositeOperation='source-over';return rec.sky;}
let $17=null,$21=null,$59='';
function screenSky230(s,L){$17??=canvas(960,540);const realistic445=!!($10?.g&&($10.g.forestRoad||$10.g.route74197||$10.g.slums202||$10.g.prison224||$10.g.subway238||$10.g.mall236||$10.g.hospital314||$10.g.financialReview446||$10.g.yacht195||$10.g.docks231||$10.g.industrial317||$10.g.hydro243||$10.g.stadium237||$10.g.uptown)),key=[Math.round(s.hour*240),Math.round(s.cloud*100),Math.floor(s.elapsed*4),$1,realistic445,boltKey(s)].join(':');if(key===$59)return $17;$59=key;const p=$17.getContext('2d'),g=p.createLinearGradient(0,0,0,300);g.addColorStop(0,'rgb('+L.top+')');g.addColorStop(1,'rgb('+L.bottom+')');p.fillStyle=g;p.fillRect(0,0,960,540);celestial217(p,s,960,230);if(realistic445&&s.cloud>.02){p.save();const color=L.night>.4?'137,153,174':'226,233,239',opacity=(.07+s.cloud*.27)*(1-L.night*.3);for(let i=0;i<($1==='low'?4:$1==='medium'?7:10);i++){const seed=E.hash('level-cloud445-'+i),x=((i*223+(s.windDrift||0)*.16)%1350+1350)%1350-175,y=28+i%4*31;for(let j=0;j<4;j++){const radius=38+(seed>>(j*3)&31),dx=(j-1.5)*radius*.65,dy=((seed>>(j*2)&7)-3)*2;p.save();p.translate(x+dx,y+dy);p.scale(1,.26+(j%2)*.07);const mist=p.createRadialGradient(0,0,0,0,0,radius);mist.addColorStop(0,'rgba('+color+','+opacity+')');mist.addColorStop(.48,'rgba('+color+','+opacity*.45+')');mist.addColorStop(1,'rgba('+color+',0)');p.fillStyle=mist;p.fillRect(-radius,-radius,radius*2,radius*2);p.restore();}}p.restore();}else if(s.cloud>.02){p.fillStyle='rgba(221,231,240,'+(.1+s.cloud*.5)+')';for(let i=0;i<12;i++){const x=((i*211+(s.windDrift||0)*.16)%1250+1250)%1250-145,y=38+i%4*30;p.beginPath();p.ellipse(x,y,65+i%3*25,10+i%3*4,0,0,Math.PI*2);p.fill();}}skyBolt(p,s,960,230);return $17;}
function drawSky(c,$11,rec,$37,s,L){if(rec.scenery230?!rec.skyPixels230:!rec.regions.length)return;$21??=canvas(960,540);const q=$21.getContext('2d'),m=c.getTransform(),$28=c.canvas.width/960;
// Draw the transformed mask directly into the compositing surface. The former
// intermediate surface was cleared, painted, then copied here at identical size.
q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,960,540);q.setTransform(m.a/$28,m.b/$28,m.c/$28,m.d/$28,m.e/$28,m.f/$28);q.drawImage(rec.mask,...$37);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-in';q.drawImage(screenSky230(s,L),0,0);q.globalCompositeOperation='source-over';c.save();c.setTransform($28,0,0,$28,0,0);c.globalCompositeOperation='source-over';$11.call(c,$21,0,0);c.restore();}

const $12=new Float32Array(512*4);for(let i=0;i<512;i++){$12[i*4]=(E.hash('px229'+i)%10000)/10000;$12[i*4+1]=(E.hash('py229'+i)%10000)/10000;$12[i*4+2]=.65+(E.hash('pz229'+i)%1000)/1000;$12[i*4+3]=(E.hash('pt229'+i)%1000)/1000;}
let $6=0,$18=0,$30=1;
function precipitation(c,g,p,s,$72,reduced=false){if(!p.outdoor||$3<=0)return;const $35=s.rain+(s.snow||0);if($35<.001)return;const start=performance.now(),actors=[g.player,...g.enemies],$47=$1==='low'?240:$1==='medium'?360:480,n=Math.min(512,Math.floor($47*$35*$3)),snowFraction=(s.snow||0)/$35,t=s.elapsed,angle=s.windDegrees*Math.PI/180;
c.save();c.beginPath();c.rect(0,68,960,472);c.clip();let $49=0;for(let i=0;i<n;i++){const $8=i%10<4?0:i%10<9?1:2;if($72==='back'&&$8!==0||$72==='front'&&$8===0||$8===0&&i%Math.max(1,Math.round(1/$30)))continue;const k=i*4,z=$12[k+2],$55=$12[k+3]<snowFraction,$66=$8===0?.55:$8===1?1:1.4,x=(($12[k]*1100+(s.windDrift||0)*$66*(p.windExposure??1)-g.camera*($8===0?.15:.3)+($55?Math.sin(t*.65+i)*7:0))%1100+1100)%1100-70,y=($12[k+1]*600+t*($55?18+z*16:190+z*115)*$66)%600-30;if($8===2&&actors.some(e=>e.hp>0&&Math.abs(e.x-g.camera-x)<45&&y>e.y-170&&y<e.y+8)&&i%3)continue;
c.globalAlpha=($8===0?.36:$8===1?.63:.45)*Math.min(1,$35/.1);if($55){const $56=$8===2?2.5:$8===1?1.6:1;c.fillStyle='#50697e';c.fillRect(x-1,y-1,$56+2,$56+2);c.fillStyle='#f1f7ff';c.fillRect(x,y,$56,$56);}else{const len=($8===0?5:$8===1?9:14)*(1+z*.3),dx=-Math.sin(angle)*s.windMph*.15*$66*(p.windExposure??1);c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+len);c.strokeStyle='#152e43';c.lineWidth=2;c.stroke();c.strokeStyle='#c9e7ff';c.lineWidth=$8===2?1.2:.85;c.stroke();}$49++;}c.restore();if($72==='back')$6=$49;else $6+=$49;$18=$18*.95+(performance.now()-start)*.05;$30=$18>6?.5:$18>3?.75:1;}
const $26=new Set();const $29=[];let $57=null,$24=null;const $20=new Float32Array(160*4);for(let i=0;i<160;i++){$20[i*4]=(E.hash('rainx'+i)%10000)/10000;$20[i*4+1]=(E.hash('rainy'+i)%10000)/10000;$20[i*4+2]=.7+(E.hash('rainv'+i)%1000)/1000;$20[i*4+3]=(E.hash('rainl'+i)%1000)/1000;}
let $10=null,$36=0;
function beginFrame(g){$6=0;const s=g.environment156.effective();$36++;return $10={g,env:g.environment156,elapsed:g.environment156.elapsed,time:g.time,zone:g.zone,profile:E.scene(g),s,L:lighting(s)};}
function sample(g){return $10&&$10.g===g&&$10.env===g.environment156&&$10.elapsed===g.environment156.elapsed&&$10.time===g.time&&$10.zone===g.zone?$10:beginFrame(g);}
  let glassPaint444=null,glassMask444=null,glassKey445=null,glassStats445={paintPixels:0,maskRebuilds:0};
  function windowWeather(c,g,$0,masked444=false,known445=null){const w=known445||(g.practice278?.scene284==='hq-training431'&&$27.HomeTraining431View?.windows?$27.HomeTraining431View.windows(g):g.uptown&&$27.NeonUptown?.rebuilt?.windows?$27.NeonUptown.rebuilt.windows(g):g.downtown345&&g.hotelRoute&&g.zone===3&&!g.hotelKitchen&&!g.downtownRoom345&&!g.cacheRoom336&&$27.DowntownView348?.windows?$27.DowntownView348.windows(g):g.prison224&&$27.PrisonArt?.windows?$27.PrisonArt.windows(g):g.government182&&$27.GovernmentArt?.windows?$27.GovernmentArt.windows(g):g.docks231&&$27.DocksArt?$27.DocksArt.windows(g):g.casino192&&$27.CasinoArt?$27.CasinoArt.windows(g):g.chinatown235&&$27.ChinatownArt?$27.ChinatownArt.windows(g):g.slums202&&$27.SlumsArt?$27.SlumsArt.windows(g):g.hospital314&&$27.HospitalRebuild?$27.HospitalRebuild.windows(g):g.feds316&&$27.FedsRebuild?$27.FedsRebuild.windows(g):g.airport309&&$27.AirportRebuild?$27.AirportRebuild.windows(g):g.hydro243&&$27.HydroRebuild?$27.HydroRebuild.windows(g):g.stadium237&&$27.StadiumRebuild?$27.StadiumRebuild.windows(g):$0.windows);if(!w)return;
   if(w.stencils&&!masked444){
    const visible=w.stencils.filter(q=>Math.min(q.x+q.width,q.clipRight)>Math.max(q.x,q.clipLeft,g.camera)&&Math.max(q.x,q.clipLeft)<g.camera+960);
    if(!visible.length){glassStats445.paintPixels=0;return;}
    const left=Math.max(0,Math.floor(Math.min(...visible.map(q=>Math.max(q.x,q.clipLeft)))-g.camera)),top=Math.max(0,Math.floor(Math.min(...visible.map(q=>q.y)))),right=Math.min(960,Math.ceil(Math.max(...visible.map(q=>Math.min(q.x+q.width,q.clipRight)))-g.camera)),bottom=Math.min(540,Math.ceil(Math.max(...visible.map(q=>q.y+q.height)))),width=right-left,height=bottom-top;if(width<=0||height<=0)return;
    glassPaint444??=canvas(960,540);glassMask444??=canvas(960,540);const resize=false;
    // Keep original full-frame raster coordinates: cropped scratch surfaces change Skia edge rounding.
    const p=glassPaint444.getContext('2d'),m=glassMask444.getContext('2d'),key=[g.environment156,g.zone,g.camera,left,top,width,height,...visible.flatMap(q=>[q.image,q.x,q.y,q.width,q.height,q.clipLeft,q.clipRight,!!q.mirror])],same=!resize&&glassKey445&&key.length===glassKey445.length&&key.every((q,i)=>q===glassKey445[i]);
    p.clearRect(0,0,960,540);windowWeather(p,g,$0,true,w);
    if(!same){m.clearRect(0,0,960,540);m.save();for(const q of visible){m.save();m.beginPath();m.rect(q.clipLeft-g.camera,0,q.clipRight-q.clipLeft,540);m.clip();if(q.mirror){m.translate(q.x-g.camera+q.width,q.y);m.scale(-1,1);m.drawImage(q.image,0,0,q.width,q.height);}else m.drawImage(q.image,q.x-g.camera,q.y,q.width,q.height);m.restore();}m.restore();glassKey445=key;glassStats445.maskRebuilds++;}
    p.globalCompositeOperation='destination-in';p.drawImage(glassMask444,0,0);p.globalCompositeOperation='source-over';c.drawImage(glassPaint444,0,0);glassStats445.paintPixels=width*height;return;
 }const{s,L}=sample(g),batched=[];
 function panePath(p,x,y,sx,sy,pw,ph){if(p[4]?.length){for(const [i,[px,py]]of p[4].entries()){if(i===0)c.moveTo(x+px*sx,y+py*sy);else c.lineTo(x+px*sx,y+py*sy);}c.closePath();}else c.rect(x,y,pw,ph);}
 for(const p of w.panes){const sx=(w.worldWidth||1800)/(w.sourceWidth||1086),sy=(w.worldHeight||540)/(w.rowHeight||362),x=w.origin+p[0]*sx-g.camera,y=(w.offsetY||0)+(p[1]-(w.row||0)*(w.rowHeight||362))*sy,pw=p[2]*sx,ph=p[3]*sy;
  if(x+pw<0||x>960||$27.NeonCombat?.Lab149?.wallCovered(g,g.camera+x+pw/2,y+ph/2))continue;
  c.save();c.beginPath();panePath(p,x,y,sx,sy,pw,ph);c.clip();
  if(w.dayTint){c.fillStyle='rgba('+L.top+','+(w.dayTint*(1-L.night))+')';c.fillRect(x,y,pw,ph);}
  c.fillStyle='rgba(15,30,58,'+(w.clearGlass?0:Math.min(.76,L.night*.88+s.cloud*.08))+')';c.fillRect(x,y,pw,ph);
  if(strike(s)>0){c.fillStyle='rgba(206,222,255,'+strike(s)*.48+')';c.fillRect(x,y,pw,ph);}
  if(s.fog>.1){c.fillStyle='rgba(205,216,218,'+s.fog*.35+')';c.fillRect(x,y,pw,ph);}
  if(!w.batchPrecipitation&&s.snow>.001&&$3>0){precipitation(c,g,{outdoor:true},s,'back');precipitation(c,g,{outdoor:true},s,'front');}
  if(!w.batchPrecipitation&&s.rain>.01&&$3>0){c.strokeStyle='rgba(202,224,238,'+s.rain*.5+')';c.lineWidth=.7;c.beginPath();for(let i=0;i<8;i++){const px=x+((i*17+s.elapsed*13)%Math.max(1,pw)),py=y+((i*13+s.elapsed*65)%Math.max(1,ph));c.moveTo(px,py);c.lineTo(px-2,py+5);}c.stroke();}
  c.restore();if(w.batchPrecipitation)batched.push([p,x,y,sx,sy,pw,ph]);
 }
 // Opt-in for authored pane grids; old scene profiles keep their rendering.
 if(w.batchPrecipitation&&batched.length&&$3>0&&(s.snow>.001||s.rain>.01)){c.save();c.beginPath();for(const args of batched)panePath(...args);c.clip();precipitation(c,g,{outdoor:true},s,'back');precipitation(c,g,{outdoor:true},s,'front');c.restore();}
}
let $22=null;
function ambientAlpha164(g,s,L){return Math.min(g.uptown&&g.zone===2?.70:.53,L.night*(g.uptown&&g.zone===2?.90:.64)+s.cloud*.09);}
function ambient164(c,g,$76,s,L){if(!$76.length)return;$22??=canvas(960,540);const p=$22.getContext('2d');p.setTransform(1,0,0,1,0,0);p.globalAlpha=1;p.globalCompositeOperation='source-over';p.clearRect(0,0,960,540);for(const $50 of $76)$50(p);p.globalCompositeOperation='source-atop';p.fillStyle='rgba(13,27,54,'+ambientAlpha164(g,s,L)+')';p.fillRect(0,0,960,540);p.globalCompositeOperation='source-over';c.drawImage($22,0,0);}
function background(c,g,$68){const $75=beginFrame(g),$0=$75.profile;if(!$0.outdoor){const prior=c.environmentDefer164,actors=[];c.environmentDefer164=paint=>actors.push(paint);try{$68();windowWeather(c,g,$0);if(g.casino192)$27.CasinoArt?.glassForeground?.(c,g);}finally{if(prior)c.environmentDefer164=prior;else delete c.environmentDefer164;}for(const paint of actors)paint(c);return;}const{s,L}=$75,windSample=$0.windExposure==null?s:{...s,windMph:s.windMph*$0.windExposure},$11=c.drawImage,$45=[],$60=[],$38=c.environmentDeferActor176,$39=Object.prototype.hasOwnProperty.call(c,'environmentDefer164')?c.environmentDefer164:null;c.environmentDefer164=$50=>$45.push($50);c.environmentDeferActor176=$50=>$60.push($50);$29.length=0;c.drawImage=function(im,...$37){const src=sourceOf(im);let rec=$31.get(im);if(rec){lru.delete(im);lru.set(im,rec);}if(rec===undefined&&isScenery(im,src))rec=prepare(im);if(!rec)return $11.call(c,im,...$37);if(!rec.scenery230&&!rec.regions.length&&$26.size<64)$26.add(rec.src);$11.call(c,rec.base,...$37);drawSky(c,$11,rec,$37,s,L);$27.Environment218?.scenery(c,$11,im,rec,$37,windSample);if($29.length<40)$29.push([rec.emission,$37,c.getTransform(),c.globalAlpha,c.globalCompositeOperation]);};try{$68();}finally{if($38)c.environmentDeferActor176=$38;else delete c.environmentDeferActor176;c.drawImage=$11;if($39)c.environmentDefer164=$39;else delete c.environmentDefer164;}
c.save();c.fillStyle='rgba(13,27,54,'+ambientAlpha164(g,s,L)+')';c.fillRect(0,0,960,540);c.restore();
if(L.night>.08){c.save();for(const[im,$37,m,alpha,op]of $29){c.setTransform(m);c.globalAlpha=alpha*L.night;c.globalCompositeOperation='screen';$11.call(c,im,...$37);}c.restore();}
const $2=$0.floor||436;if(s.wetness>.01){c.save();c.beginPath();c.rect(0,$2,960,540-$2);c.clip();c.fillStyle='rgba(26,46,60,'+(s.wetness*.16)+')';c.fillRect(0,$2,960,540-$2);if($1!=='low'&&!$0.forest){$57??=canvas(480,100);$24??=$57.getContext('2d');$24.clearRect(0,0,480,100);$24.drawImage(c.canvas,0,180*(c.canvas.height/540),c.canvas.width,210*(c.canvas.height/540),0,0,480,100);c.globalAlpha=s.wetness*(.1+L.night*.09);c.translate(0,$2+61);c.scale(2,-.7);c.drawImage($57,0,0);c.restore();c.save();c.beginPath();c.rect(0,$2,960,540-$2);c.clip();}
c.restore();}
$27.Environment218?.ground(c,g,$0,s);$27.Environment218?.drawSurface?.(c,g,$0,s,$1==='low');cloudShadows(c,g,$0,s,L);if(s.fog>.01){c.save();const fog=c.createLinearGradient(0,68,0,470);fog.addColorStop(0,'rgba(196,210,213,0)');fog.addColorStop(.30,'rgba(196,210,213,'+s.fog*.38+')');fog.addColorStop(1,'rgba(196,210,213,0)');c.fillStyle=fog;c.fillRect(0,68,960,402);c.fillStyle='rgba(199,216,221,'+s.fog*.045+')';for(let i=0;i<4;i++){const x=((i*347+(s.windDrift||0)*.15)%1400+1400)%1400-220;c.fillRect(x,130+i*64+Math.sin(s.elapsed*.2+i)*4,240+i*30,9+i*3);}c.restore();}$27.Environment218?.objects(c,g,$0,s);precipitation(c,g,$0,s,'back');ambient164(c,g,$45,s,L);for(const $50 of $60)$50(c);}
function foreground(c,g,reduced=false,deferWorldLight=false){const{profile:$0,s,L}=sample(g);if(!$0.outdoor)return;c.save();if(L.night>.12){c.fillStyle='rgba(28,44,77,'+Math.min(.09,L.night*.1)+')';c.fillRect(0,68,960,472);}precipitation(c,g,$0,s,'front',reduced);if(s.puddleCover>=.08&&$3>0&&!reduced){
  c.strokeStyle='#c8e3e777';
  for(const f of [g.player,...g.enemies]){
   if(!f.walk||f.jump||f.down||f.flight||f.heldBy)continue;
   if(!$27.Environment218?.onSurface?.(g,$0,s,f.x,f.y,s.puddleCover))continue;
   const u=(s.elapsed*6+f.id*.37)%1;
   if(u>.28)continue;
   const x=f.x-g.camera,y=f.y;
   c.beginPath();c.moveTo(x-3,y);c.lineTo(x-7-u*6,y-1-u*6);
   c.moveTo(x+3,y);c.lineTo(x+7+u*6,y-1-u*5);c.stroke();
  }
 }
if(s.fog>.05){c.fillStyle='rgba(200,216,219,'+Math.min(.065,s.fog*.07)+')';c.fillRect(0,68,960,472);}c.restore();if(!deferWorldLight)worldLight(c,g,reduced);}
function cloudShadows(c,g,p,s,L){
 const strength=soften((s.cloud-.18)/.38)*(1-soften((s.cloud-.76)/.24))*L.sky.sunPosition.elevation*.20;
 if(strength<.002||$1==='low')return;
 const floor=p.floor||436,depth=540-floor;
 if(depth<8)return;
 c.save();c.beginPath();c.rect(0,floor,960,depth);c.clip();
 const offset=(s.windDrift??0)*.24-g.camera;
 const seed=E.hash(s.seed+'|cloud-shadow')%760;
 const first=Math.floor((-offset-seed)/445)-1;
 for(let i=first;i<=first+4;i++){
  const x=seed+i*445+offset,y=floor+depth*.60,radius=100+E.hash(s.seed+'|cloud|'+i)%90;
  c.save();c.translate(x,y);c.scale(1,depth/radius*.63);
  const shade=c.createRadialGradient(0,0,0,0,0,radius);
  shade.addColorStop(0,'rgba(20,32,48,'+strength+')');
  shade.addColorStop(1,'rgba(20,32,48,0)');
  c.fillStyle=shade;c.fillRect(-radius,-radius,radius*2,radius*2);c.restore();
 }
 c.restore();
}
function worldLight(c,g,reduced=false){
 const {profile,s,L}=sample(g);
 if(!profile.outdoor)return;
 const flash=strike(s,reduced);
 if(!flash&&L.warm<.002)return;
 c.save();
 if(L.warm>=.002){
  c.globalCompositeOperation='soft-light';
  c.fillStyle='rgba(242,151,96,'+L.warm*.31+')';
  c.fillRect(0,0,960,540);
 }
 if(flash){
  const x=960*strikePosition(s);
  c.globalCompositeOperation='screen';
  const light=c.createRadialGradient(x,75,0,x,75,960);
  light.addColorStop(0,'rgba(206,224,255,'+Math.min(.52,flash*2.5)+')');
  light.addColorStop(1,'rgba(167,191,242,'+flash*.82+')');
  c.fillStyle=light;c.fillRect(0,0,960,540);
 }
 c.restore();
}
function shadow(c,g,f,x,y,z,$77){const{profile:$0,s,L}=sample(g);if(!$0.outdoor)return false;const $23=18+(1-L.night)*(1-s.cloud)*Math.abs(L.sun)*19;c.save();c.globalAlpha=f.hp<=0?f.fade:.85;c.fillStyle='rgba(8,17,29,'+(.24+(1-s.cloud)*.18)+')';c.beginPath();c.ellipse(x-L.sun*($23-18)*.5,y+2,$23*$77,4.5,0,0,Math.PI*2);c.fill();c.restore();return true;}
function settings(v){if('particles'in v)$3=clamp(+v.particles);if(['low','medium','high'].includes(v.quality))$1=v.quality;if('reducedFlash'in v)$9=!!v.reducedFlash;return{particles:$3,quality:$1,reducedFlash:$9};}
$27.UrbanEnvironmentView156={precipitation,celestial217,beginFrame,background,foreground,worldLight,flashAt:strike,shadow,prepare,warm,settings,lighting,stats:()=>({glass445:{...glassStats445},prepared:$46,cachedBytes:$15,failed:$61,particleLimit:512,particleCount:$6,particleBytes:$12.byteLength,renderMilliseconds:$18,adaptiveDetail:$30,quality:$1,samples169:$36,staticSkyAssets:[...$26],assetPreparation:$27.Scenery230?.stats(),skyScratchBytes:($17?960*540*4:0)+($21?960*540*4:0)})};
})(typeof window!=='undefined'?window:globalThis);
