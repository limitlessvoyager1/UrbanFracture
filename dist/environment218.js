
(function(root){'use strict';const E=root.UrbanEnvironment156,P=E.Environment.prototype,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function temperature(e,s,t=e.elapsed){if(Number.isFinite(e.overrides.temperatureF))return clamp(e.overrides.temperatureF,-80,140);const phase=E.hash(e.seed+'|wind')/4294967296*Math.PI*2,h=E.wrapHour(E.worldHour(e,t,true));return 64+(e.config.climateOffsetF||0)+(e.climateOffset229||0)+12*Math.sin((h-9)/24*Math.PI*2)-s.cloud*5-s.rain*4+5*Math.sin(phase)+(E.hash(e.seed+'|climate')%5500)/100-40;}
function phase(s,temp){const moisture=s.rain||0,requested=s.weather;const freezingRain=temp>=26&&temp<32?clamp(s.glaze||0,0,moisture):0;let fraction=temp>=32?0:temp<=29?1:(32-temp)/3;if(requested==='wintryMix'&&temp<32)fraction=.5;const snow=(moisture-freezingRain)*fraction,rain=moisture-snow;let weather=requested;const tier=/heavy|severe|iceStorm/.test(requested)?'heavy':/moderate|^thunderstorm$/.test(requested)?'moderate':'light';if(moisture>.001){if(freezingRain>.003&&freezingRain>=moisture*.5)weather=requested==='iceStorm'?'iceStorm':'freezingRain';else if(snow>.001&&rain>.001)weather='wintryMix';else if(snow>.001)weather=tier+'Snow';else if(/Snow|wintryMix/.test(requested)||E.PROFILES[requested]?.glaze)weather=tier+'Rain';}return {rain,snow,weather,freezingRain,precipitationType:freezingRain>.003&&freezingRain>=moisture*.5?'freezingRain':snow>.001?(rain>.001?'mixed':'snow'):rain>.001?'rain':'none',precipitationIntensity:moisture};}
function surfaceConditions(surface,precipitation,airTemperature,oldSnow,newSnow,cloud){
 const previous=surface.temperatureF??airTemperature;
 const temp=previous+(airTemperature-previous)*.03;
 const {rain,freezingRain}=precipitation;
 const frozenPrecipitation=temp<32?freezingRain:0;
 const iceMelt=Math.min(surface.ice,Math.max(0,temp-32)/4200+ (temp>32?rain/650:0));
 const refreeze=temp<32?Math.min(surface.water,(32-temp)/5400):0;
 const rainPool=Math.max(0,rain-frozenPrecipitation-.30)/150;
 const runoff=(1-clamp(rain))*(.00035+Math.max(0,temp-32)*.000018+(1-cloud)*.00012);
 return {
  temperatureF:temp,
  ice:clamp(surface.ice+frozenPrecipitation/140+refreeze-iceMelt),
  water:clamp(surface.water+rainPool+iceMelt*.7+Math.max(0,oldSnow-newSnow)*.55-refreeze-runoff)
 };
}
function readSurface(value){
 return {
  temperatureF:Number.isFinite(value?.temperatureF)?clamp(value.temperatureF,-80,140):null,
  ice:clamp(Number.isFinite(value?.ice)?value.ice:0),
  water:clamp(Number.isFinite(value?.water)?value.water:0)
 };
}
const reproduction=P.reproduction;P.reproduction=function(){return {...reproduction.call(this),snowPreview229:this._snow218||0,windPreview229:this._windX229||0,windDepthPreview:this._windY229||0,surfacePreview:{...this._surfacePreview}};};
const effective=P.effective,reset=P._reset,wet=P._wetStep,save=P.save,load=E.Environment.load;
P._reset=function(){this._surface=readSurface();this._surfacePreview=readSurface();this._snow218=0;this._windX229=0;this._snowNatural229=0;this._windNatural229=0;this._windY229=0;this._windNaturalY229=0;this.climateOffset229=0;this.condition229=null;this.conditionCandidate229=null;this.conditionAge229=0;return reset.call(this)};
P._wetStep=function(w,at,dt){const result=wet.call(this,w,at,dt);if(dt===1){const raw=this._sample(at+.5),natural={seed:this.seed,config:this.config,origin:this.origin,overrides:{},clockHistory:this.clockHistory,climateOffset229:this.climateOffset229},naturalTemp=temperature(natural,raw,at+.5),naturalPhase=phase(raw,naturalTemp),naturalWind=E.windSample229?.(natural,raw,at+.5);
 const oldNaturalSnow=this._snowNatural229;this._snowNatural229=clamp((this._snowNatural229||0)+naturalPhase.snow/180-(naturalTemp>32?(naturalTemp-31)/18000+naturalPhase.rain/500:0));this._surface=surfaceConditions(this._surface,naturalPhase,naturalTemp,oldNaturalSnow,this._snowNatural229,raw.cloud);if(naturalWind){
  const vector=E.windVector(naturalWind.windDegrees),drift=naturalWind.windMph*1.4;
  this._windNatural229+=vector.x*drift;
  this._windNaturalY229+=vector.y*drift;
 }
 if(this.conditionCandidate229===naturalPhase.weather)this.conditionAge229++;else{this.conditionCandidate229=naturalPhase.weather;this.conditionAge229=0;}if(!this.condition229||this.conditionAge229>=2)this.condition229=naturalPhase.weather;
 let s=raw;const o=this.overrides||{};if(o.weather&&E.PROFILES[o.weather])s={...s,...E.PROFILES[o.weather],intensity:o.intensity??s.intensity,rain:E.PROFILES[o.weather].rain*(o.intensity??s.intensity),glaze:(E.PROFILES[o.weather].glaze||0)*E.PROFILES[o.weather].rain*(o.intensity??s.intensity)};if(o.transition){const v=o.transition,u=clamp((at+.5-v.start)/v.duration),weight=u*u*(3-2*u),p=E.PROFILES[v.weather];s={...s,rain:v.from.rain+(p.rain*s.intensity-v.from.rain)*weight,glaze:(v.from.glaze||0)*(1-weight)+p.rain*(p.glaze||0)*s.intensity*weight,cloud:v.from.cloud+(p.cloud-v.from.cloud)*weight,weather:weight>.5?v.weather:s.weather};}if(Number.isFinite(o.cloud))s.cloud=clamp(o.cloud);const temp=temperature(this,s,at+.5),q=phase(s,temp),wind=E.windSample229?.(this,s,at+.5);if(wind){
  const vector=E.windVector(wind.windDegrees),drift=wind.windMph*1.4;
  this._windX229+=vector.x*drift;
  this._windY229+=vector.y*drift;
 }const oldSnow=this._snow218;
 this._snow218=clamp(oldSnow+q.snow/180-(temp>32?(temp-31)/18000+q.rain/500:0));
 this._surfacePreview=surfaceConditions(this._surfacePreview,q,temp,oldSnow,this._snow218,s.cloud);
 const range=this.climateRange229,ambient=temperature({...natural,climateOffset229:0},raw,at+.5),target=range?clamp(ambient,range[0],range[1])-ambient:this.climateTarget229||0;this.climateOffset229+=(target-this.climateOffset229)*(1-Math.exp(-dt/120));}return result;};
P.effective=function(){const s=effective.call(this),q=phase(s,s.temperatureF),o=this.overrides;if(s.source==='dynamic'&&!o.weather&&!o.transition&&!Number.isFinite(o.temperatureF)&&this.condition229){q.weather=this.condition229;if((s.temperatureF>=32&&/Snow|wintryMix/.test(q.weather))||E.PROFILES[q.weather]?.glaze&&!q.freezingRain)q.weather=phase(s,s.temperatureF).weather;}const value={...s,...q,weatherName:E.weatherLabel(q.weather,s.hour),targetWeather:o.transition?.weather||o.weather||s.nextWeather,humidity:clamp(.35+s.cloud*.38+(q.rain+q.snow)*.24),cloudCoverage:s.cloud,visibility:clamp(1-s.fog*.5-(q.rain+q.snow)*.1,.35,1),stormIntensity:/Thunderstorm|thunderstorm/.test(q.weather)?Number.isFinite(o.stormIntensity)?clamp(o.stormIntensity):q.weather==='severeThunderstorm'?1:q.weather==='thunderstorm'?.65:.3:0,...E.celestial(s.hour,s.cloud),snowCover:Number.isFinite(o.snowCover)?clamp(o.snowCover):this._snow218||0};value.surfaceTemperatureF=this._surfacePreview.temperatureF??s.temperatureF;value.iceCover=Number.isFinite(o.iceCover)?clamp(o.iceCover):this._surfacePreview.ice;value.puddleCover=Number.isFinite(o.puddleCover)?clamp(o.puddleCover):this._surfacePreview.water;value.lightning=this.lightning(value);return value;};
P.save=function(){const data={...save.call(this),environmentVersion:229,continuation229:{current:this.current,previous:this.previous,next:this.next,intensity:this.intensity,nextIntensity:this.nextIntensity,index:this.index,segmentStart:this.segmentStart,holdUntil:this.holdUntil,end:this.end,blendSeconds:this.blendSeconds,rngState:this.rng.state,second:this._second,wet:this._wet,condition:this.condition229,candidate:this.conditionCandidate229,conditionAge:this.conditionAge229},climate229:{offset:this.climateOffset229||0,target:this.climateTarget229||0,allowed:this.allowedWeather229||null,range:this.climateRange229||null}};return {...data,snow218:this._snowNatural229||0,wind229:this._windNatural229||0,windDepth:this._windNaturalY229||0,surfaceConditions:{...this._surface}}};
E.Environment.load=function(data,options){const e=load.call(this,data,options),q=data.continuation229;if(q){if(![q.current,q.previous,q.next].every(w=>E.WEATHER.includes(w))||!['intensity','nextIntensity','index','segmentStart','holdUntil','end','blendSeconds','rngState','second','wet'].every(k=>Number.isFinite(q[k]))||q.end<=data.elapsed||q.blendSeconds<=0)throw Error('Invalid weather continuation');for(const k of['current','previous','next','intensity','nextIntensity','index','segmentStart','holdUntil','end','blendSeconds'])e[k]=q[k];e.condition229=E.WEATHER.includes(q.condition)?q.condition:null;e.conditionCandidate229=E.WEATHER.includes(q.candidate)?q.candidate:null;e.conditionAge229=Number.isFinite(q.conditionAge)?q.conditionAge:0;e.rng.state=q.rngState;e._second=q.second;e._wet=q.wet;e._cached=null;}if(data.climate229){e.climateOffset229=Number.isFinite(data.climate229.offset)?data.climate229.offset:0;e.climateTarget229=Number.isFinite(data.climate229.target)?data.climate229.target:0;e.climateRange229=Array.isArray(data.climate229.range)&&data.climate229.range.length===2&&data.climate229.range.every(Number.isFinite)?data.climate229.range:null;e.allowedWeather229=Array.isArray(data.climate229.allowed)?data.climate229.allowed.filter(w=>E.WEATHER.includes(w)):null;}if(Number.isFinite(data.snow218))e._snow218=e._snowNatural229=clamp(data.snow218);if(Number.isFinite(data.wind229))e._windX229=e._windNatural229=data.wind229;e._windY229=e._windNaturalY229=Number.isFinite(data.windDepth)?data.windDepth:0;e._surface=readSurface(data.surfaceConditions);
e._surfacePreview=readSurface(options?.replay?data.surfacePreview??data.surfaceConditions:data.surfaceConditions);
if(options?.replay){if(Number.isFinite(data.windDepthPreview))e._windY229=data.windDepthPreview;if(Number.isFinite(data.snowPreview229))e._snow218=clamp(data.snowPreview229);if(Number.isFinite(data.windPreview229))e._windX229=data.windPreview229;}return e;};
const dynamic=P.resetDynamic;P.resetDynamic=function(){dynamic.call(this);this._snow218=this._snowNatural229||0;this._windX229=this._windNatural229||0;this._windY229=this._windNaturalY229||0;this._surfacePreview={...this._surface};this._cached=null;return this;};
const boltRanges={lightThunderstorm:[25,50],thunderstorm:[15,35],severeThunderstorm:[8,20]};
P.lightning=function(s){const forced=this.overrides.testLightningAt,forcedThunder=this.overrides.testThunderAt,script=this.scripts.find(v=>v.lightning&&this.elapsed>=v.start&&this.elapsed<v.start+v.duration),tier=s.weather,range=boltRanges[tier];let at=-999,id='none',strength=0,delay=.8;if(range){const cache=(this._bolt229??={})[tier]??=((this._bolt229)[tier]={times:[0],rng:new E.Random(E.hash(this.seed+'|bolts229|'+tier))});while(cache.times.at(-1)<=this.elapsed+range[1])cache.times.push(cache.times.at(-1)+range[0]+cache.rng.next()*(range[1]-range[0]));let lo=0,hi=cache.times.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(cache.times[mid]<=this.elapsed)lo=mid;else hi=mid-1;}at=cache.times[lo];id=tier+':'+lo;strength=tier==='severeThunderstorm'?1:tier==='thunderstorm'?.7:.4;delay=.65+(E.hash(id+this.seed)%100)/100;}
 if(script){at=script.start;id=script.id;strength=.7;}if(Number.isFinite(forced)&&this.elapsed-forced<4){at=forced;id='test:'+forced;strength=.8;}const showBolt=!!script||id.startsWith('test:')||E.hash(id)%3===0;const age=this.elapsed-at,thunderAt=Number.isFinite(forcedThunder)&&this.elapsed-forcedThunder<4?forcedThunder:at+delay;return{id,at,thunderAt,flash:age>=0&&age<.32?Math.sin(age/.32*Math.PI)*(.12+strength*.1):0,thunder:this.elapsed>=thunderAt&&this.elapsed<thunderAt+.5,strength,interval:range||null,bolt:strength>0&&showBolt};};
P.temperatureAt229=function(t){const p=E.PROFILES[this.current]||E.PROFILES.clear;return temperature({seed:this.seed,config:this.config,origin:this.origin,overrides:{},clockHistory:this.clockHistory,climateOffset229:this.climateOffset229},{cloud:p.cloud,rain:p.rain*this.intensity},t);};
const masks=new WeakMap();let bytes=0;const entries=[];
function mask(im,rec){if(masks.has(im))return masks.get(im);try{const w=rec.w,h=rec.h;if(w*h*8>48*1024*1024){masks.set(im,null);return null;}const c=document.createElement('canvas');c.width=w;c.height=h;const p=c.getContext('2d',{willReadFrequently:true});p.drawImage(rec.base,0,0);const raw=p.getImageData(0,0,w,h),fol=p.createImageData(w,h),snow=p.createImageData(w,h),d=raw.data;const forest=/woods|lakeside|park|riverfront|route74|estates|promenade|mall|fairway/i.test(rec.src);for(let y=2;y<h-2;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4,r=d[i],g=d[i+1],b=d[i+2],row=/atlas|financial-(streets|crash-frontage)/.test(rec.src)?h/3:h,ny=(y%row)/row;
 const green=forest&&ny<.82&&g>r*1.12&&g>b*1.05&&g>35&&d[i+3]>200;
 if(green){for(let k=0;k<4;k++)fol.data[i+k]=d[i+k];}

 const above=i-w*4*2,contrast=Math.abs(r-d[above])+Math.abs(g-d[above+1])+Math.abs(b-d[above+2]);if(ny>.12&&ny<.85&&d[i+3]>200&&!(b>r*1.17&&b>g*1.07)&&contrast>75&&(green||Math.abs(r-g)<38&&Math.abs(g-b)<45)){snow.data[i]=225;snow.data[i+1]=235;snow.data[i+2]=244;snow.data[i+3]=200;}}
 const f=document.createElement('canvas'),n=document.createElement('canvas');f.width=n.width=w;f.height=n.height=h;f.getContext('2d').putImageData(fol,0,0);n.getContext('2d').putImageData(snow,0,0);const m={fol:f,snow:n,w,h};while(bytes+w*h*8>48*1024*1024&&entries.length){const old=entries.shift();masks.delete(old.im);bytes-=old.bytes;old.m.fol.width=old.m.snow.width=1;}if(w*h*8<=48*1024*1024){masks.set(im,m);entries.push({im,m,bytes:w*h*8});bytes+=w*h*8;}return m;}catch{masks.set(im,null);return null;}}
function windOffset(s,y=0){return 0+-Math.sin(s.windDegrees*Math.PI/180)*Math.min(4,s.windMph*.09)*(.65+.35*Math.sin(s.elapsed*2+y*.02))*(.7+.3*(s.windGust||0));}
function scenery(c,draw,im,rec,args,s){const prepared=root.Scenery230?.draw(c,draw,rec,args,s);const m=mask(im,rec);if(!m)return;let sx=0,sy=0,sw=m.w,sh=m.h,dx,dy,dw,dh;if(args.length===8)[sx,sy,sw,sh,dx,dy,dw,dh]=args;else{[dx,dy]=args;dw=args[2]??m.w;dh=args[3]??m.h;}if(dx+dw<0||dx>960||dy+dh<0||dy>540)return;c.save();c.beginPath();c.rect(dx,dy,dw,dh);c.clip();if(!prepared&&s.windMph>.1&&!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches){for(let y=0;y<sh;y+=24){const band=Math.min(24,sh-y),off=windOffset(s,sy+y);draw.call(c,m.fol,sx,sy+y,sw,band,dx+off,dy+y*dh/sh-Math.cos(s.windDegrees*Math.PI/180)*Math.min(1.5,s.windMph*.04)*(.65+.35*Math.sin(s.elapsed*2+(sy+y)*.02)),dw,band*dh/sh);}}const surfaceFrost=Math.max(s.snowCover||0,prepared?0:(s.iceCover||0)*.28);
if(surfaceFrost>.002){c.globalAlpha*=surfaceFrost;draw.call(c,m.snow,...args);}c.restore();}
function ground(c,g,p,s){if(!p.outdoor||s.snowCover<.002)return;const floor=p.floor||436;c.save();c.fillStyle='rgba(220,232,241,'+s.snowCover*.55+')';c.fillRect(0,floor,960,540-floor);c.fillStyle='rgba(242,247,250,'+s.snowCover*.85+')';for(let i=Math.floor(g.camera/73);i<Math.floor(g.camera/73)+15;i++){const x=i*73-g.camera;c.fillRect(x,floor+3+(E.hash(i)%70),30+E.hash('s'+i)%36,1+s.snowCover*3);}c.restore();}
function flakes(c,g,p,s,scale=1,quality='high',reduced=false){if(!p.outdoor||s.snow<=.001||scale<=0)return;c.save();c.fillStyle='#e9f2fa';c.globalAlpha=.75;const n=Math.floor((quality==='low'?48:quality==='medium'?90:160)*s.snow*scale),t=s.elapsed,drift=-Math.sin(s.windDegrees*Math.PI/180)*s.windMph*t*1.4;for(let i=0;i<n;i++){const z=.5+(E.hash('z'+i)%100)/100,x=((E.hash('sx'+i)%1100+drift*z+Math.sin(t*.7+i)*8-g.camera*.12)%1100+1100)%1100-70,y=(E.hash('sy'+i)%600+t*(18+z*18))%600-30;c.fillRect(x,y,z>1?2:1,z>1?2:1);}c.restore();}
function objects(c,g,p,s){if(!p.outdoor)return;const exposure=p.windExposure??1,wind=s.windMph*exposure;c.save();if(s.rain>.01)for(const r of p.runoffSurfaces||[]){c.strokeStyle='rgba(190,224,244,'+Math.min(.5,s.rain*.5)+')';c.lineWidth=.8;c.beginPath();for(let i=0;i<Math.max(1,(r.width||30)/12);i++){const x=r.x-g.camera+i*12,y=r.y+(s.elapsed*100+i*13)%12;c.moveTo(x,y);c.lineTo(x-Math.sin(s.windDegrees*Math.PI/180)*s.windMph*.06,y+6+s.rain*8);}c.stroke();}if(wind<1){c.restore();return;}for(const obj of p.windObjects||[]){if(typeof obj.draw!=='function'&&!obj.image)continue;c.save();c.translate(obj.x-g.camera,obj.y);c.rotate(-Math.sin(s.windDegrees*Math.PI/180)*(.7+.3*Math.sin(s.elapsed*1.8+(obj.phase||0)))*.003*Math.min(35,wind)*(obj.flexibility??1));if(obj.draw)obj.draw(c,s);else c.drawImage(obj.image,-(obj.anchorX||0),-(obj.anchorY||0));c.restore();}if(!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
 for(const debris of windDebris(g,p,s))paintDebris(c,debris);
}
c.restore();}
function windDebris(g,p,s){
 const exposure=p.windExposure??1,wind=s.windMph*exposure;
 if(!p.outdoor||wind<=6)return [];
 const results=[],count=Math.min(18,Math.floor(wind/2.5));
 const wrap=(value,size)=>((value%size)+size)%size;
 for(let i=0;i<count;i++){
  const location=E.hash(s.seed+'|debris|'+i),carry=exposure*(.75+((location>>>12)%40)/100);
  const x=wrap(location%1120+(s.windDrift||0)*carry-g.camera*.72,1120)-80;
  const y=(p.floor||436)-106+wrap((location>>>7)%115+(s.windDepthDrift||0)*carry*.65,115);
  const flutter=(s.elapsed*(3+i%3)+i*.7);
  results.push({x,y:y+Math.sin(flutter)*2.8,angle:Math.sin(flutter*.63)*.92,
   size:3+(location>>>20)%5,leaf:!!p.forest||i%4===0,shade:i%3});
 }
 return results;
}
function paintDebris(c,d){
 c.save();c.translate(d.x,d.y);c.rotate(d.angle);
 if(d.leaf){
  c.fillStyle=['#8f9c5b','#a27d48','#778744'][d.shade];
  c.beginPath();c.ellipse(0,0,d.size*.63,d.size*.25,.25,0,Math.PI*2);c.fill();
 }else{
  c.fillStyle=d.shade===0?'#c6ccbb':'#ebe0c4';
  c.fillRect(-d.size*.6,-2,d.size*1.2,4);
  c.fillStyle='#8a8a79';c.fillRect(-d.size*.4,-1,d.size*.6,1);
 }
 c.restore();
}
function iceRim(c,cover,x,y,width,depth=2){
 if(cover<.035||width<=0)return;
 c.save();c.globalAlpha*=clamp(cover*.58);
 c.fillStyle='#9cc9dc';c.strokeStyle='#e1f4ff';c.lineWidth=1;
 c.beginPath();c.ellipse(x,y,width/2,depth,0,0,Math.PI*2);c.fill();
 c.beginPath();c.moveTo(x-width*.44,y);c.lineTo(x+width*.36,y-.45);c.stroke();c.restore();
}
function propIce(c,g,prop,x,y,width,depth){
 if(prop.hp<=0||!E.scene(g).outdoor)return;
 iceRim(c,iceLevel(g),x,y,width,depth);
}

// Each scene can register exact drainage pockets as {x,y,rx,ry} in world
// coordinates. The fallback places stable pockets on the flat fighting plane.
function* surfacePatches(g,p,s,left,right){
 if(!p.outdoor||p.surfaceWater===false||left>right)return;
 const {min,max}=g.groundBounds??{min:p.floor||436,max:510};
 if(max-min<10)return;
 if(Array.isArray(p.surfacePatches)){
  for(const patch of p.surfacePatches){
   if(patch.x+patch.rx>=left&&patch.x-patch.rx<=right)yield patch;
  }
  return;
 }
 if(p.forest)return;
 const {start=-Infinity,end=Infinity}=g.zoneDefinition??{};
 const id=p.key??g.environmentSceneId??g.zone??'outside';
 for(let cell=Math.floor((left-48)/208);cell<=Math.floor((right+48)/208);cell++){
  const hash=E.hash(s.seed+'|surface|'+id+'|'+cell);
  const x=cell*208+48+(hash%104),y=min+4+((hash>>>9)%89)/100*(max-min-8);
  const rx=22+((hash>>>16)%22),ry=3+(hash>>>24)%4;
  if(x-rx>=start&&x+rx<=end&&x+rx>=left&&x-rx<=right)yield {x,y,rx,ry};
 }
}
function surfaceSize(cover){
 return .58+.42*cover;
}
function onSurface(g,p,s,x,y,cover){
 if(cover<.08)return false;
 const size=surfaceSize(cover);
 for(const patch of surfacePatches(g,p,s,x,x)){
  const width=(x-patch.x)/(patch.rx*size),depth=(y-patch.y)/(patch.ry*size);
  if(width*width+depth*depth<=1)return true;
 }
 return false;
}
function drawSurface(c,g,p,s,reduced=false){
 const ice=s.iceCover||0,water=s.puddleCover||0;
 if(!p.outdoor||Math.max(ice,water)<.025)return;
 c.save();
 for(const patch of surfacePatches(g,p,s,g.camera,g.camera+960)){
  const x=patch.x-g.camera,{y,rx,ry}=patch;
  if(water>=.025){
   const size=surfaceSize(water);
   c.globalAlpha=clamp(.28+water*.58);
   c.fillStyle='#263c48';
   c.beginPath();c.ellipse(x,y,rx*size,ry*size,0,0,Math.PI*2);c.fill();
   c.globalAlpha=clamp(water*.65);
   c.strokeStyle='#a3c8d3';c.lineWidth=1;
   c.beginPath();c.ellipse(x,y-.5,rx*size*.9,ry*size*.64,0,Math.PI*1.12,Math.PI*1.89);c.stroke();
   if(!reduced&&s.rain>.10&&ice<water){
    const ripple=(s.elapsed*1.5+patch.x/23)%1;
    c.globalAlpha=water*s.rain*(1-ripple)*.55;
    c.beginPath();c.ellipse(x,y,2+ripple*rx*size*.72,1+ripple*ry*size*.64,0,0,Math.PI*2);c.stroke();
   }
  }
  if(ice>=.025){
   const size=surfaceSize(ice);
   c.globalAlpha=clamp(.26+ice*.59);
   c.fillStyle='#6e9aaf';c.strokeStyle='#c5e4ef';c.lineWidth=1;
   c.beginPath();c.ellipse(x,y,rx*size,ry*size,0,0,Math.PI*2);c.fill();c.stroke();
   c.globalAlpha*=.72;
   c.beginPath();c.moveTo(x-rx*size*.64,y);c.lineTo(x-rx*size*.24,y-ry*size*.55);
   c.lineTo(x+rx*size*.28,y-ry*size*.48);c.stroke();
  }
 }
 c.restore();
}

function iceLevel(g){
 const e=g.environment156;
 return Number.isFinite(e?.overrides.iceCover)?clamp(e.overrides.iceCover):e?._surfacePreview?.ice??0;
}
const winds=new WeakMap();
function movementWind(env){
 let entry=winds.get(env);
 if(entry?.elapsed!==env.elapsed||entry?.revision!==env.revision){
  const {windMph,windDegrees}=env.effective();
  entry={elapsed:env.elapsed,revision:env.revision,mph:windMph,vector:E.windVector?.(windDegrees)};
  winds.set(env,entry);
 }
 return entry;
}
const windSpeeds=[9,15,25,35,45],headwind=[0,.02,.05,.08,.12],tailwind=[0,.02,.04,.06,.08];
function windFactor(mph,dot){
 if(mph<=windSpeeds[0]||!dot)return 1;
 const strengths=dot<0?headwind:tailwind;
 let i=1;
 while(i<windSpeeds.length-1&&mph>windSpeeds[i])i++;
 const mix=clamp((mph-windSpeeds[i-1])/(windSpeeds[i]-windSpeeds[i-1]));
 return 1+dot*(strengths[i-1]+(strengths[i]-strengths[i-1])*mix);
}
function locomotion(g,actor,dx,dy,dt,x=actor.x,y=actor.y){
 const env=g.environment156;
 if(!(dt>0)||!env||actor.act||actor.hold||actor.heldBy||actor.jump||actor.flight||actor.down||
  actor.stun||actor.blocking||actor.guarding||actor.entering||actor.entranceApproach||actor.liftEntry||
  actor.fleeing||actor.hp<=0||g.transition){
  if(actor.iceVelocity)delete actor.iceVelocity;
  return null;
 }
 const speed=Math.hypot(dx,dy/.65),ice=iceLevel(g);
 const wind=speed&&env.overrides?.windMovement!==false&&typeof env.effective==='function'?movementWind(env):null;
 if(ice<.08&&!(wind?.mph>9)){
  if(actor.iceVelocity)delete actor.iceVelocity;
  return null;
 }
 const p=E.scene(g);
 const exposure=p.outdoor?clamp(p.windExposure??1):0;
 let factor=1;
 if(exposure&&wind?.vector){
  const dot=(dx*wind.vector.x+(dy/.65)*wind.vector.y)/speed;
  factor=windFactor(wind.mph*exposure,dot);
 }
 dx*=factor;
 dy*=factor;
 if(!onSurface(g,p,{seed:env.seed},x,y,ice)){
  if(actor.iceVelocity)delete actor.iceVelocity;
  return factor===1?null:{x:dx,y:dy};
 }
 const velocity=actor.iceVelocity??={x:0,y:0};
 const blend=1-Math.exp(-dt/(.04+ice*.095));
 velocity.x+=(dx/dt-velocity.x)*blend;
 velocity.y+=(dy/dt-velocity.y)*blend;
 if(Math.abs(velocity.x)<.5)velocity.x=0;
 if(Math.abs(velocity.y)<.5)velocity.y=0;
 return {x:velocity.x*dt,y:velocity.y*dt};
}

root.Environment218={windDebris,windFactor,propIce,iceLevel,drawSurface,locomotion,onSurface,surfacePatches,objects,phase,temperature,windOffset,scenery,ground,flakes,stats:()=>({maskBytes:bytes,maskLimit:48*1024*1024})};
if(typeof module!=='undefined')module.exports=root.Environment218;
})(typeof window!=='undefined'?window:globalThis);
