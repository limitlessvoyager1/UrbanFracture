'use strict';

const assert=require('node:assert/strict');
const {test}=require('node:test');
const {Environment, CLOCK_SPEEDS, WEATHER_PACES, weatherLabel}=require('../dist/environment156.js');

const start={hour:5,weather:'heavyRain',intensity:1,wetness:0,rng:1937};
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`Expected ${a} to equal ${b}`);
const episode=e=>[e.current,e.next,e.segmentStart,e.holdUntil,e.end,e.index,e.rng.state];

test('All four clock modes produce the specified 10- and 30-minute deltas at fixed rate',()=>{
 for(const [mode,factor] of Object.entries({realtime:1,slow:5,normal:10,fast:20})){
  const e=new Environment('rates',{},start);
  assert(e.setClockSpeed(mode));
  assert.equal(e.clockDaySeconds(),CLOCK_SPEEDS[mode]);
  for(let frame=1;frame<=108000;frame++){
   e.advance(1/60);
   if(frame===36000||frame===108000)near((e.base().hour-start.hour)*60,factor*frame/3600);
  }
 }
 assert.equal(new Environment('default').clockDaySeconds(),8640);
});

test('A natural rain episode spans dawn through sunset at the developer acceleration',()=>{
 const e=new Environment('rain',{},start);
 const initial=episode(e);
 const frozen=new Environment('rain',{},start);
 frozen.setOverride({clockPaused:true});
 e.setOverride({clockRate:30});
 e.advance(180);
 frozen.advance(180);
 assert(e.effective().hour>=18&&e.effective().hour<24);
 assert.equal(frozen.effective().hour,5);
 assert.equal(e.effective().weather,'heavyRain');
 assert.deepEqual(episode(e),initial);
 assert.deepEqual(episode(e),episode(frozen));
});

test('Player preferences preserve the current schedule and change subsequent weather holds only',()=>{
 const e=new Environment('episode',{minWeatherSeconds:120,maxWeatherSeconds:120},start);
 const before=episode(e);
 e.advance(5);
 assert(e.setWeatherPace('long'));
 assert(e.setClockSpeed('fast'));
 assert.deepEqual(episode(e),before);
 const expectedHour=5+5*24/8640;
 near(e.effective().hour,expectedHour);
 e.advance(e.end-e.elapsed);
 assert.equal(e.holdUntil-e.segmentStart,120*WEATHER_PACES.long);
 assert.equal(e.weatherPace(),'long');
 assert.equal(e.setClockSpeed('alternate'),false);
 assert.equal(e.setWeatherPace('alternate'),false);
});

test('Steady and prolonged Standard episodes use their planned active-time ranges',()=>{
 for(const weather of ['partlyCloudy','windy','lightRain','clear','overcast','heavyRain','heavySnow']){
  for(let seed=0;seed<30;seed++){
   const e=new Environment(seed,{}, {...start,weather,rng:seed});
   const sustained=['clear','overcast','heavyRain','heavySnow'].includes(weather);
   assert(e.holdUntil>=(sustained?1170:900));
   assert(e.holdUntil<=(sustained?2340:1800));
   e.advance(e.holdUntil+e.blendSeconds*.25);
   assert.equal(e.effective().transitionProgress,.25);
  }
 }
});

test('Save/load and developer replay retain distinct time, episode, and weather pace histories',()=>{
 const e=new Environment('reload',{minWeatherSeconds:60,maxWeatherSeconds:60},{...start,hour:23.9});
 e.advance(15);
 e.setClockSpeed('fast');
 e.setWeatherPace('long');
 e.advance(19);
 assert.equal(e.effective().day,1);
 e.setOverride({hour:16,clockPaused:true,weather:'clear'});
 const ordinary=Environment.load(JSON.parse(JSON.stringify(e.save())));
 const preview=Environment.load(JSON.parse(JSON.stringify(e.reproduction())),{replay:true});
 assert.deepEqual(ordinary.base(),e.base());
 assert.deepEqual(preview.effective(),e.effective());
 assert.equal(ordinary.clockDaySeconds(),4320);
 assert.equal(ordinary.weatherPace(),'long');
 assert.equal(ordinary.effective().day,1);
 assert.equal(preview.effective().hour,16);
 for(const dt of [61,149,610]){
  e.advance(dt);
  ordinary.advance(dt);
  preview.advance(dt);
  assert.deepEqual(ordinary.base(),e.base());
  assert.deepEqual(preview.effective(),e.effective());
 }
 const legacy=new Environment('legacy',{daySeconds:3600,minWeatherSeconds:180,maxWeatherSeconds:480},start).seek(490);
 const old=legacy.save();
 delete old.clockHistory;
 delete old.weatherHistory;
 delete old.config.weatherPace;
 assert.deepEqual(Environment.load(old).base(),legacy.base());
});

test('Clear displays as Sunny during daylight and keeps its saved weather ID',()=>{
 for(const [hour,label] of [[0,'Clear'],[5.99,'Clear'],[6,'Sunny'],[14,'Sunny'],[17.99,'Sunny'],[18,'Clear'],[23,'Clear']]){
  assert.equal(weatherLabel('clear',hour),label);
  const e=new Environment('labels',{}, {...start,hour,weather:'clear'});
  assert.equal(e.effective().weather,'clear');
  assert.equal(e.save().origin.weather,'clear');
 }
 assert.equal(weatherLabel('lightRain',12),'Light Rain');
});
