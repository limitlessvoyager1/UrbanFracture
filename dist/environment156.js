(function($23){'use strict';
const $28=1,$4=['clear','partlyCloudy','overcast','lightRain','heavyRain','thunderstorm','fog','lightSnow','heavySnow','mostlyClear','mostlyCloudy','moderateRain','lightThunderstorm','severeThunderstorm','moderateSnow','wintryMix','mist','windy','freezingRain','iceStorm'];
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),round=n=>Math.round(n*1e6)/1e6,clone=o=>JSON.parse(JSON.stringify(o)),smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
const $3={clear:{rain:0,cloud:0,fog:0},mostlyClear:{rain:0,cloud:.15,fog:0},partlyCloudy:{rain:0,cloud:.35,fog:0},mostlyCloudy:{rain:0,cloud:.68,fog:0},overcast:{rain:0,cloud:.95,fog:0},lightRain:{rain:.32,cloud:.88,fog:.05},moderateRain:{rain:.58,cloud:.94,fog:.07},heavyRain:{rain:.9,cloud:1,fog:.1},lightThunderstorm:{rain:.4,cloud:.94,fog:.08},thunderstorm:{rain:.68,cloud:1,fog:.1},severeThunderstorm:{rain:1,cloud:1,fog:.14},fog:{rain:0,cloud:.65,fog:.8},mist:{rain:0,cloud:.4,fog:.25},windy:{rain:0,cloud:.4,fog:.02},freezingRain:{rain:.48,cloud:.94,fog:.06,glaze:1},iceStorm:{rain:.88,cloud:1,fog:.15,glaze:1}};
for(const[name,$2]of[['lightSnow',.32],['moderateSnow',.58],['heavySnow',.9],['wintryMix',.48]])$3[name]={rain:$2,cloud:.9,fog:.06};
for(const[k,p]of Object.entries($3))p.wind=k==='windy'?24:k==='severeThunderstorm'?44:k==='thunderstorm'?28:k==='lightThunderstorm'?18:3+p.rain*24+p.cloud*4;
const $34={clear:'Clear',mostlyClear:'Mostly Clear',partlyCloudy:'Partly Cloudy',mostlyCloudy:'Mostly Cloudy',overcast:'Overcast',lightRain:'Light Rain',moderateRain:'Moderate Rain',heavyRain:'Heavy Rain',lightThunderstorm:'Light Thunderstorm',thunderstorm:'Moderate Thunderstorm',severeThunderstorm:'Severe Thunderstorm',lightSnow:'Light Snow',moderateSnow:'Moderate Snow',heavySnow:'Heavy Snow',wintryMix:'Wintry Mix',fog:'Fog',mist:'Mist',windy:'Windy',freezingRain:'Freezing Rain',iceStorm:'Ice Storm'};
const CLOCK_SPEEDS=Object.freeze({realtime:86400,slow:17280,normal:8640,fast:4320});
const WEATHER_PACES=Object.freeze({short:.5,standard:1,long:2});
const wrapHour=hour=>hour>=0&&hour<24?hour:((hour%24)+24)%24;
const historyAt=(history,elapsed)=>history?.findLast(entry=>entry.elapsed<=elapsed);
function worldHour(environment,elapsed,preview=false){
 const anchor=historyAt(environment.clockHistory,elapsed);
 const rate=24/(anchor?.daySeconds??environment.config.daySeconds);
 const normal=(anchor?.totalHours??environment.origin.hour)+(elapsed-(anchor?.elapsed??0))*rate;
 const overrides=environment.overrides;
 if(!preview||!overrides?.clockAnchor)return normal;
 const view=overrides.clockAnchor;
 const start=view.totalHours??(Math.floor(worldHour(environment,view.elapsed)/24)*24+view.hour);
 return start+(overrides.clockPaused?0:(worldHour(environment,elapsed)-worldHour(environment,view.elapsed))*(overrides.clockRate??1));
}
function remember(history,entry){
 while(history.length&&history.at(-1).elapsed>=entry.elapsed)history.pop();
 history.push(entry);
}
function restoreHistory(entries,max,key,valid){
 if(entries===undefined)return [];
 if(!Array.isArray(entries)||entries.some((entry,index)=>!entry||!Number.isFinite(entry.elapsed)||
  entry.elapsed<0||entry.elapsed>max||(index>0&&entry.elapsed<=entries[index-1].elapsed)||!valid(entry)))throw Error('Invalid '+key+' history');
 return clone(entries);
}
const $18={daySeconds:CLOCK_SPEEDS.normal,minWeatherSeconds:900,maxWeatherSeconds:1800,weatherPace:'standard',transitionSeconds:45,wettingSeconds:90,dryingSeconds:360,climateOffsetF:0,initialWeights:[24,23,16,12,9,6,10,0,0,10,10,8,3,1,0,0,5,4,0,0],transitions:{clear:{mostlyClear:7,mist:1},mostlyClear:{clear:3,partlyCloudy:6},partlyCloudy:{mostlyClear:3,mostlyCloudy:5,windy:1,mist:1},mostlyCloudy:{partlyCloudy:3,overcast:6},overcast:{mostlyCloudy:4,lightRain:5,fog:1,freezingRain:2},lightRain:{overcast:4,moderateRain:5},moderateRain:{lightRain:4,heavyRain:4,lightThunderstorm:1,freezingRain:2},heavyRain:{moderateRain:5,lightThunderstorm:3},lightThunderstorm:{moderateRain:5,thunderstorm:3},thunderstorm:{heavyRain:6,severeThunderstorm:2},severeThunderstorm:{thunderstorm:6,heavyRain:3},fog:{mist:5,mostlyCloudy:2},mist:{mostlyClear:3,partlyCloudy:3,fog:2},windy:{partlyCloudy:3,mostlyCloudy:3,overcast:2},lightSnow:{overcast:4,moderateSnow:5},moderateSnow:{lightSnow:4,heavySnow:4},heavySnow:{moderateSnow:5,overcast:2},wintryMix:{lightRain:2,moderateRain:2,lightSnow:2,freezingRain:3},freezingRain:{lightRain:3,iceStorm:3,wintryMix:2,overcast:2},iceStorm:{freezingRain:5,moderateSnow:2,overcast:1}}};
function blendDuration(a,b,$19){if(/Snow/.test(a)!==/Snow/.test(b)&&$3[a].rain&&$3[b].rain)return Math.max(120,$19);if(/Thunderstorm|thunderstorm/.test(a))return Math.max(75,$19);if(a==='clear'&&$3[b].cloud>.7)return Math.max(90,$19);if(/heavy|severe/.test(b))return Math.max(60,$19);return $19;}
function hash(s){let h=2166136261;for(const ch of String(s)){h^=ch.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0;}
class Random{constructor($15){this.state=$15>>>0;}next(){let t=this.state=(this.state+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}}
let $29=0;function randomSeed(){const $22=new Uint32Array(2);if($23.crypto?.getRandomValues)$23.crypto.getRandomValues($22);else{$22[0]=hash(Date.now()+':'+(++$29));$22[1]=hash(($23.performance?.now?.()||0)+':'+$29);}return'UF-'+$22[0].toString(36)+'-'+$22[1].toString(36);}
function configuration(c={}){const v={...clone($18),...clone(c)};if([7,9,18].includes(v.initialWeights?.length))v.initialWeights.push(...Array($4.length-v.initialWeights.length).fill(0));v.transitions={...clone($18.transitions),...v.transitions};for(const[k,min,max]of[['daySeconds',60,864000],['minWeatherSeconds',1,3600],['maxWeatherSeconds',1,7200],['transitionSeconds',1,300],['wettingSeconds',1,7200],['dryingSeconds',1,86400]]){if(!Number.isFinite(v[k]))throw Error('Invalid environment configuration: '+k);v[k]=clamp(v[k],min,max);}v.weatherPace=Object.hasOwn(WEATHER_PACES,v.weatherPace)?v.weatherPace:'standard';v.transitionSeconds=Math.round(v.transitionSeconds);v.maxWeatherSeconds=Math.max(v.maxWeatherSeconds,v.minWeatherSeconds);if(!Array.isArray(v.initialWeights)||v.initialWeights.length!==$4.length||v.initialWeights.some(n=>!Number.isFinite(n)||n<0)||!v.initialWeights.some(n=>n>0))throw Error('Invalid initial weather weights');for(const w of $4){if(!v.transitions[w]||!Object.entries(v.transitions[w]).some(([k,n])=>$4.includes(k)&&n>0)||Object.entries(v.transitions[w]).some(([k,n])=>!$4.includes(k)||!Number.isFinite(n)||n<0))throw Error('Invalid transition weights: '+w);}for(const w of $4)Object.freeze(v.transitions[w]);Object.freeze(v.transitions);Object.freeze(v.initialWeights);return Object.freeze(v);}
function weighted(r,$7){let sum=0;for(const[,w]of $7)sum+=w;let n=r.next()*sum;for(const[key,w]of $7){n-=w;if(n<0)return key;}return $7[$7.length-1][0];}
function phase(h){return h<3?'Midnight':h<4.5?'Pre-dawn':h<5.5?'Dawn':h<6.5?'Sunrise':h<11?'Morning':h<13?'Midday':h<16?'Afternoon':h<17?'Late afternoon':h<18?'Golden hour':h<18.75?'Sunset':h<19.5?'Dusk':h<20.5?'Twilight':'Night';}
function celestial(hour,cloud){
 const solarProgress=(hour-6)/12,lunarProgress=wrapHour(hour+6)/12;
 const altitude=Math.sin(solarProgress*Math.PI);
 const cloudTransmission=1-smooth(cloud/.87);
 function body(progress){
  const elevation=progress>0&&progress<1?Math.sin(progress*Math.PI):0;
  const opacity=smooth(elevation/.12)*cloudTransmission;
  return {progress:clamp(progress),elevation:Math.max(0,elevation),visible:opacity>0,opacity};
 }
 return {
  sunPosition:body(solarProgress),moonPosition:body(lunarProgress),
  starVisibility:(1-smooth((altitude+.29)/.36))*(1-smooth(cloud/.8)),
  ambientIllumination:.30+.70*smooth((altitude+.16)/.84)*(1-cloud*.35)
 };
}
class Environment{
constructor(seed=randomSeed(),config={},initial=null){this.seed=String(seed);this.config=configuration(config);const r=new Random(hash(this.seed+'|weather'));this.origin=initial?clone(initial):{hour:new Random(hash(this.seed+'|clock')).next()*24,weather:weighted(r,$4.map((w,i)=>[w,this.config.initialWeights[i]])),intensity:.65+r.next()*.35,wetness:0,rng:0};if(!initial){this.origin.wetness=$3[this.origin.weather].rain*this.origin.intensity*.55;this.origin.rng=r.state;}if(!$4.includes(this.origin.weather)||!Number.isFinite(this.origin.hour)||!Number.isFinite(this.origin.rng)||!Number.isFinite(this.origin.intensity)||!Number.isFinite(this.origin.wetness))throw Error('Invalid initial environment');this.origin.hour=((this.origin.hour%24)+24)%24;this.origin.intensity=clamp(this.origin.intensity);this.origin.wetness=clamp(this.origin.wetness);this.overrides={};this.scripts=[];this.revision=0;this.clockHistory=[];this.weatherHistory=[];this._reset();}
setClockSpeed(mode){
 if(!Object.hasOwn(CLOCK_SPEEDS,mode))return false;
 const daySeconds=CLOCK_SPEEDS[mode];
 if(daySeconds===(historyAt(this.clockHistory,this.elapsed)?.daySeconds??this.config.daySeconds))return true;
 remember(this.clockHistory,{elapsed:this.elapsed,totalHours:worldHour(this,this.elapsed),daySeconds});
 this.revision++;
 return true;
}
setWeatherPace(mode){
 if(!Object.hasOwn(WEATHER_PACES,mode))return false;
 if(mode!==(historyAt(this.weatherHistory,this.elapsed)?.mode??this.config.weatherPace)){
  remember(this.weatherHistory,{elapsed:this.elapsed,mode});
  this.revision++;
 }
 return true;
}
clockDaySeconds(){return historyAt(this.clockHistory,this.elapsed)?.daySeconds??this.config.daySeconds;}
weatherPace(){return historyAt(this.weatherHistory,this.elapsed)?.mode??this.config.weatherPace;}
_reset(){this._cached=null;this.elapsed=0;this._sum=0;this._comp=0;this._second=0;this._wet=this.origin.wetness;this.rng=new Random(this.origin.rng);this.previous=this.origin.weather;this.current=this.origin.weather;this.intensity=this.origin.intensity;this.index=0;this.segmentStart=0;this.segmentIntensity=this.intensity;this.holdUntil=0;this.end=0;this.next=null;this.nextIntensity=0;this._schedule(0);}
_schedule(at){this.segmentStart=at;const pace=WEATHER_PACES[historyAt(this.weatherHistory,at)?.mode??this.config.weatherPace];
const hold=this.config.minWeatherSeconds+this.rng.next()*(this.config.maxWeatherSeconds-this.config.minWeatherSeconds);
const sustained=this.config.minWeatherSeconds===900&&this.config.maxWeatherSeconds===1800&&['clear','mostlyClear','overcast','heavyRain','heavySnow'].includes(this.current);
this.holdUntil=at+Math.max(1,Math.round(hold*pace*(sustained?1.3:1)));let $16=Object.entries(this.config.transitions[this.current]);const $21=this.temperatureAt229?.(at);const eligible=weather=>{
 if(this.allowedWeather229&&!this.allowedWeather229.includes(weather))return false;
 if($3[weather].glaze)return Number.isFinite($21)&&$21>=26&&$21<32;
 return !Number.isFinite($21)||$21<32||!/Snow|wintryMix/.test(weather);
};$16=$16.filter(([w])=>eligible(w));if(!$16.some(([,w])=>w>0))$16=[[(this.allowedWeather229||[]).find(eligible)||'overcast',1]];this.next=weighted(this.rng,$16);const $12={clear:{partlyCloudy:'mostlyClear'},partlyCloudy:{overcast:'mostlyCloudy'},lightRain:{heavyRain:'moderateRain'},heavyRain:{lightRain:'moderateRain',thunderstorm:'lightThunderstorm'},lightSnow:{heavySnow:'moderateSnow'},heavySnow:{lightSnow:'moderateSnow'}}[this.current]?.[this.next];if($12&&(!this.allowedWeather229||this.allowedWeather229.includes($12)))this.next=$12;this.nextIntensity=.65+this.rng.next()*.35;this.blendSeconds=blendDuration(this.current,this.next,this.config.transitionSeconds);this.end=this.holdUntil+this.blendSeconds;}
_locate(t){while(t>=this.end){const at=this.end;this.previous=this.current;this.current=this.next;this.intensity=this.nextIntensity;this.index++;this._schedule(at);}}
_sample(t){this._locate(t);const $13=clamp((t-this.holdUntil)/this.blendSeconds),u=smooth($13),a=$3[this.current],b=$3[this.next],$0=this.intensity+(this.nextIntensity-this.intensity)*u;return{weather:$13>=.5?this.next:this.current,previousWeather:$13>=.5?this.current:this.previous,fromWeather:this.current,nextWeather:this.next,intensity:$0,transitionProgress:$13,transitionStart:this.holdUntil,transitionEnd:this.end,nextScheduledAt:this.holdUntil,windSpeedTarget:a.wind+(b.wind-a.wind)*u,rain:(a.rain+(b.rain-a.rain)*u)*$0,glaze:(a.rain*(a.glaze||0)*(1-u)+b.rain*(b.glaze||0)*u)*$0,cloud:a.cloud+(b.cloud-a.cloud)*u,fog:(a.fog+(b.fog-a.fog)*u)*$0,scheduleId:this.index,rngState:this.rng.state};}
_wetStep(wet,at,$5){const $2=this._sample(at+$5*.5).rain,$30=$2/this.config.wettingSeconds,dry=(1-$2)/this.config.dryingSeconds,$31=$30+dry;return $31?clamp($30/$31+(wet-$30/$31)*Math.exp(-$31*$5)):wet;}
_advanceTo(t){const second=Math.floor(t);while(this._second<second){this._wet=this._wetStep(this._wet,this._second,1);this._second++;}this.elapsed=t;this._locate(t);}
advance($5){if(!Number.isFinite($5)||$5<0)throw Error('Invalid elapsed time');const y=$5-this._comp,t=this._sum+y;this._comp=(t-this._sum)-y;this._sum=t;this._advanceTo(round(t));return this;}
seek($5){if(!Number.isFinite($5)||$5<0||$5>31536000)throw Error('Seek must be 0–31536000 seconds');this._reset();this._sum=round($5);this._advanceTo(this._sum);this.revision++;return this;}
base(){const s=this._sample(this.elapsed),$24=this.elapsed-this._second,totalHours=worldHour(this,this.elapsed);return{...s,seed:this.seed,elapsed:this.elapsed,hour:wrapHour(totalHours),day:Math.floor(totalHours/24),wetness:$24?this._wetStep(this._wet,this._second,$24):this._wet};}
setOverride($17){const before=this.effective();this.overrides={...this.overrides,...clone($17)};if('hour'in $17||'clockPaused'in $17||'clockRate'in $17){const hour=Number.isFinite($17.hour)?wrapHour($17.hour):before.hour;
 this.overrides.clockAnchor={elapsed:this.elapsed,hour,totalHours:(before.day??0)*24+hour};}this.revision++;return this;}
clearOverride(...keys){for(const k of keys)delete this.overrides[k];this.revision++;return this;}
forceTransition($1,duration=null){if(!$4.includes($1))throw Error('Invalid weather');const $14=this.effective();duration??=blendDuration($14.weather,$1,this.config.transitionSeconds);this.clearOverride('weather','intensity');this.overrides.transition={from:{rain:$14.precipitationIntensity??$14.rain,glaze:$14.freezingRain||0,cloud:$14.cloud,fog:$14.fog,intensity:$14.intensity,windSpeedTarget:$14.windSpeedTarget},weather:$1,start:this.elapsed,duration:Math.max(.1,duration)};this.revision++;return this;}
resetDynamic(){this.overrides={};this.revision++;return this;}
script($8){for(const k of['duration','fadeIn','fadeOut'])if(k in $8&&(!Number.isFinite($8[k])||$8[k]<0))throw Error('Invalid script duration');const s={id:$8.id||'script-'+this.scripts.length,start:this.elapsed,duration:Math.max(.1,$8.duration||5),fadeIn:Math.max(.01,$8.fadeIn??.6),fadeOut:Math.max(.01,$8.fadeOut??4),...clone($8)};if(s.weather&&!$4.includes(s.weather))throw Error('Invalid scripted weather');this.scripts.push(s);this.revision++;return s.id;}
endScript(id){const s=this.scripts.find(s=>s.id===id);if(s){s.duration=Math.min(s.duration,Math.max(0,this.elapsed-s.start));this.revision++;}}
effective(){const $25=this.elapsed+':'+this.revision;if(this._cached?.key===$25)return this._cached.value;const s=this.base(),o=this.overrides;let $26='dynamic';const $33=[];const apply=(v,$9)=>{if(v.weather&&$3[v.weather]){const q=$3[v.weather],$0=clamp(v.intensity??s.intensity);s.windSpeedTarget+=(q.wind-s.windSpeedTarget)*$9;s.rain+=(q.rain*$0-s.rain)*$9;s.glaze+=(q.rain*(q.glaze||0)*$0-s.glaze)*$9;s.cloud+=(q.cloud-s.cloud)*$9;s.fog+=(q.fog*$0-s.fog)*$9;if($9>.5)s.weather=v.weather;}if(Number.isFinite(v.intensity)){const k=clamp(v.intensity);if(!v.weather){const p=$3[s.weather];s.rain=p.rain*k;s.glaze=p.rain*(p.glaze||0)*k;s.fog=p.fog*k;}s.intensity+=(k-s.intensity)*$9;}if(Number.isFinite(v.wetness))s.wetness+=(clamp(v.wetness)-s.wetness)*$9;if(Number.isFinite(v.hour))s.hour=(s.hour+(((v.hour-s.hour+36)%24)-12)*$9+24)%24;};
for(const v of this.scripts){const age=this.elapsed-v.start;if(age<0||age>v.duration+v.fadeOut)continue;const w=age<v.duration?smooth(age/v.fadeIn):1-smooth((age-v.duration)/v.fadeOut);apply(v,w);$33.push({...v,weight:w});$26='script';}apply(o,1);if(o.transition){const v=o.transition,u=smooth((this.elapsed-v.start)/v.duration),q=$3[v.weather];for(const k of['rain','cloud','fog'])s[k]=v.from[k]+(q[k]*(k==='cloud'?1:s.intensity)-v.from[k])*u;s.glaze=(v.from.glaze||0)*(1-u)+q.rain*(q.glaze||0)*s.intensity*u;s.transitionProgress=clamp((this.elapsed-v.start)/v.duration);s.transitionStart=v.start;s.transitionEnd=v.start+v.duration;s.nextWeather=v.weather;s.windSpeedTarget=(v.from.windSpeedTarget??s.windSpeedTarget)+(q.wind-(v.from.windSpeedTarget??s.windSpeedTarget))*u;if(u>.5)s.weather=v.weather;}if(o.clockAnchor){const t=worldHour(this,this.elapsed,true);s.hour=wrapHour(t);s.day=Math.floor(t/24);}s.phase=phase(s.hour);s.source=Object.keys(o).length?'developer':$26;s.scriptedOverrides=$33;s.developerOverrides=clone(o);const $10=this.lightning(s);s.lightning=$10;this._cached={key:$25,value:s};return s;}
lightning(s){const t=this.elapsed,r=new Random(hash(this.seed+'|lightning|'+Math.floor(t/20))),at=Math.floor(t/20)*20+3+r.next()*12,age=t-at,$32=s.weather==='thunderstorm'&&s.rain>.4,$11=(Number.isFinite(this.overrides.testLightningAt)&&t-this.overrides.testLightningAt<1?{id:'developer-lightning-'+this.overrides.testLightningAt,start:this.overrides.testLightningAt}:null)||this.scripts.find(v=>v.lightning&&t>=v.start&&t<v.start+v.duration),$35=$11?$11.start:at,a=t-$35;return{id:$11?$11.id:Math.floor(t/20),at:$35,flash:($32||$11)&&a>=0&&a<.45?Math.sin(a/.45*Math.PI)*.13:0,thunder:($32||$11)&&a>=.65&&a<.85,strength:$32?s.intensity:$11?.7:0};}
save(){const b=this.base();return{schema:$28,seed:this.seed,config:clone(this.config),origin:clone(this.origin),elapsed:this.elapsed,clockHistory:clone(this.clockHistory.filter(q=>q.elapsed<=this.elapsed)),weatherHistory:clone(this.weatherHistory.filter(q=>q.elapsed<=this.elapsed)),state:{...b,rngState:this.rng.state,completedSecond:this._second,wetnessAtCompletedSecond:this._wet,current:this.current,previous:this.previous,next:this.next,nextIntensity:this.nextIntensity,transition:{start:this.holdUntil,end:this.end,progress:b.transitionProgress},scheduleId:this.index},scripts:clone(this.scripts)};}
reproduction(){return{...this.save(),developerOverrides:clone(this.overrides)};}
static load($20,{replay=false}={}){if($20?.schema!==$28||typeof $20.seed!=='string')throw Error('Unsupported environment save');const e=new Environment($20.seed,$20.config,$20.origin);e.clockHistory=restoreHistory($20.clockHistory,$20.elapsed,'clock',q=>Number.isFinite(q.totalHours)&&Number.isFinite(q.daySeconds)&&q.daySeconds>=60);
 e.weatherHistory=restoreHistory($20.weatherHistory,$20.elapsed,'weather',q=>Object.hasOwn(WEATHER_PACES,q.mode));
 e.seek($20.elapsed);e.scripts=clone($20.scripts||[]);if(replay)e.overrides=clone($20.developerOverrides||{});return e;}
}
const $27={5:[[422,809,20,31],[447,809,18,31],[470,809,20,31],[511,809,21,31],[537,809,18,31],[560,809,20,31]],6:[[155,1160,38,28],[199,1160,37,28],[459,1160,39,29],[504,1160,37,29],[459,1196,39,29],[504,1196,37,29],[792,1160,33,29],[831,1160,32,29],[792,1196,33,29],[831,1196,32,29]]};
const $6=new Map();function registerScene(key,profile){$6.set(key,{outdoor:true,...profile});}
function scene(g){const key=g.environmentSceneId||((g.uptown?'uptown:':'district:')+g.zone+(g.hotelRoute?':hotel':''));if($6.has(key))return $6.get(key);if(g.uptown)return{key,outdoor:![5,6].includes(g.zone),forest:[2,3,4].includes(g.zone),windows:!g.uptownReview&&!$23.NeonUptown?.rebuilt&&$27[g.zone]?{origin:(g.zoneDefinition?.end||0)-1800,row:g.zone===5?2:3,panes:$27[g.zone]}:null,floor:g.zone===2?410:g.zone>=3?438:396};if(g.hotelRoute&&[3,5,6].includes(g.zone))return{key,outdoor:false};const z=g.zoneDefinition||$23.NeonCombat?.ZONES?.[g.zone]||{};return{key,outdoor:z.outdoor!==false&&!(z.interior||z.indoor),floor:g.zone>=7?443:436,nightArt:g.zone<7||g.hotelRoute&&g.zone===7};}
function crowdVisible161(g,index=0){if(!g?.environment156||!g.uptown&&[4,5].includes(g.zone))return true;const h=g.environment156.effective().hour,night=h>=21||h<5?1:h>=18?(h-18)/3:h<8?(8-h)/3:0,density=1-.68*night;return(index%3)/3<density;}
$23.UrbanEnvironment156={Environment,Random,hash,randomSeed,configuration,DEFAULTS:$18,WEATHER:$4,PROFILES:$3,NAMES:$34,CLOCK_SPEEDS,WEATHER_PACES,worldHour,wrapHour,celestial,weatherLabel:(id,hour)=>id==='clear'&&hour>=6&&hour<18?'Sunny':$34[id],phase,scene,registerScene,sceneRegistry:$6,crowdVisible161};
// A forecast runs the actual engine on an isolated snapshot; never advance the live world.
function* forecastSteps556(source){
 if(!source?.effective||!source?.rng)throw Error('World weather is not ready');
 const preview=Object.create(Object.getPrototypeOf(source));
 for(const [key,value]of Object.entries(source))preview[key]=key==='config'?value:value&&typeof value==='object'?clone(value):value;
 preview.rng=new Random(source.rng.state);preview._cached=null;
 const current=preview.effective(),startHour=current.hour,startDay=current.day||0;
 const held=!!preview.overrides.clockPaused||preview.overrides.clockRate===0;
 if(held)preview.setOverride({clockPaused:false,clockRate:1});
 const rate=preview.overrides.clockRate>0?preview.overrides.clockRate:1;
 const perHour=preview.clockDaySeconds()/24/rate;
 const rows=[];
 for(let i=0;i<=24;i++){
  if(i){for(let left=perHour;left>1e-8;){const dt=Math.min(60,left);preview.advance(dt);left-=dt;yield null;}}
  const e=preview.effective();
  rows.push({offset:i,hour:e.hour,dayOffset:(e.day||0)-startDay,weather:e.weather,
   label:$23.UrbanEnvironment156.weatherLabel(e.weather,e.hour),temperatureF:e.temperatureF??null,
   windMph:e.windMph??e.windSpeedTarget??0,rain:e.rain||0,snow:e.snow||0,cloud:e.cloud,humidity:e.humidity??null});
 }
 const first=rows[0],next=rows.find(q=>q.weather!==first.weather),temps=rows.map(q=>q.temperatureF).filter(Number.isFinite);
 const wet=first.snow>.05?'Snow may make exposed surfaces slippery.':first.rain>.05?'Rain is falling across exposed streets.':first.windMph>=25?'Strong winds outside; expect gusty conditions.':'Conditions are calm across the city.';
 return {rows,current:first,sunrise:6,sunset:18,daylightHours:12,heldClock:held,
  high:temps.length?Math.max(...temps):null,low:temps.length?Math.min(...temps):null,
  summary:wet+(next?' '+next.label+' is expected in about '+next.offset+' in-game hour'+(next.offset===1?'':'s')+'.':' '+first.label+' continues through the next 24 in-game hours.'),
  note:'Based on the current world state. Story events and changed weather settings may alter the outlook.'};
}
$23.UrbanEnvironment156.forecast555=function(source){const job=forecastSteps556(source);let q;do{q=job.next();}while(!q.done);return q.value;};
$23.UrbanEnvironment156.forecastAsync556=async function(source,{yieldControl=()=>new Promise(done=>$23.setTimeout(done,0))}={}){
 const job=forecastSteps556(source);let q;do{q=job.next();if(!q.done)await yieldControl();}while(!q.done);return q.value;
};
if(typeof module!=='undefined')module.exports=$23.UrbanEnvironment156;
})(typeof window!=='undefined'?window:globalThis);
