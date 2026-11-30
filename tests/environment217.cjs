const assert=require('node:assert/strict');require('../dist/environment156.js');let data={};global.localStorage={getItem:k=>data[k]||null,setItem:(k,v)=>data[k]=v};const H=require('../dist/environment217.js'),E=global.UrbanEnvironment156.Environment;
assert.equal(H.temperature(72,'C'),'22°C');assert.equal(H.temperature(32,'C'),'0°C');assert.equal(H.clock(0,'12'),'12:00 AM');assert.equal(H.clock(12,'12'),'12:00 PM');assert.equal(H.clock(16+35/60,'12'),'4:35 PM');assert.equal(H.clock(6.5,'24'),'06:30');assert.equal(H.clock(23.75,'24'),'23:45');
const a=new E('hud217'),b=new E('hud217');for(let i=0;i<360;i++){H.update({showWeather:i%2===0,showTime:i%3===0,temperatureUnit:i%2?'C':'F'});a.advance(1);b.advance(1);assert.deepEqual(a.effective(),b.effective());}assert.deepEqual(E.load(a.save()).effective(),a.effective());assert.ok(a.effective().windMph>0);a.setOverride({hour:23,weather:'thunderstorm',windMph:12,windDegrees:315,temperatureF:72});const s=a.effective();assert.equal(H.wind(s),'12 mph NW');assert.equal(H.clock(s.hour,'24'),'23:00');assert.equal(H.temperature(s.temperatureF,'F'),'72°F');assert.equal(s.weather,'thunderstorm');
let calls=0;const c={save(){},restore(){},fillText(){calls++},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){},fillRect(){}};for(const weather of [true,false])for(const time of [true,false]){calls=0;H.update({showWeather:weather,showTime:time});H.draw(c,{environment156:a});assert.equal(calls,(weather?3:0)+(time?1:0));}assert.equal(H.validate({showTime:'false'}).showTime,true);delete require.cache[require.resolve('../dist/environment217.js')];assert.deepEqual(require('../dist/environment217.js').preferences,H.preferences);console.log('Environment217: conversions, defaults, all visibility combinations, persistence, simulation independence, save/load and developer overrides PASS');
// Exercise the exact menu handler used by the existing DualSense poll loop.
let focused,paused=false;const selects=['temperatureUnit','timeFormat','showWeather','showTime'].map((key,i)=>({tagName:'SELECT',dataset:{pref:key},options:[{},{}],selectedIndex:0,focus(){focused=this},dispatchEvent(){this.onchange()}}));for(const el of selects)Object.defineProperty(el,'value',{get(){return (el.dataset.pref.startsWith('show')?['true','false']:el.dataset.pref==='timeFormat'?['24','12']:['F','C'])[el.selectedIndex]},set(v){el.selectedIndex=(el.dataset.pref.startsWith('show')?['true','false']:el.dataset.pref==='timeFormat'?['24','12']:['F','C']).indexOf(v)}});const back={tagName:'BUTTON',dataset:{},focus(){focused=this}},main={setAttribute(){},removeAttribute(){}},button={focus(){focused=this}},body={append(){}};let dialog;global.document={body,head:{append(){}},createElement(tag){if(tag==='section')return dialog={hidden:true,setAttribute(){},querySelectorAll(){return [...selects,back]}};return {setAttribute(){}};},querySelector(selector){return selector==='main'?main:selector==='#pause'?{after(){}}:button;},addEventListener(){}};const g={environmentPaused156:false};H.mount(g,v=>{paused=g.environmentPaused156=v});H.show();assert(H.open);assert(paused);const state=(pressed=[],held={})=>({pressed,held});H.pad(state(['right']));assert.equal(H.preferences.temperatureUnit,selects[0].value);H.pad(state([],{down:true}));assert.equal(focused,selects[1]);H.pad(state());H.pad(state([],{down:true}));assert.equal(focused,selects[2]);H.pad(state(['jump']));assert.equal(H.preferences.showWeather,selects[2].value==='true');H.pad(state(['dodge']));assert(!H.open);assert.equal(paused,false);console.log('Environment217 exact controller menu handler: focus, navigation, preference changes, cancel and prior pause restoration PASS');

// Pacing settings apply through the mounted menu model and persist independently.
g.environment156=new E('pace-menu');
g.environment156.advance(30);
const before=g.environment156.base();
H.update({clockSpeed:'fast',weatherPace:'long'});
assert.equal(g.environment156.clockDaySeconds(),4320);
assert.equal(g.environment156.weatherPace(),'long');
assert.equal(g.environment156.base().hour,before.hour);
assert.equal(g.environment156.base().nextScheduledAt,before.nextScheduledAt);
const persisted=JSON.parse(data['urban-fracture-player-settings']).environmentHUD;
assert.equal(persisted.clockSpeed,'fast');
assert.equal(persisted.weatherPace,'long');
assert.equal(H.validate({clockSpeed:'developer'}).clockSpeed,'normal');

// The developer panel updates the same persisted preference as player settings.
const fields=new Map(),changeListeners={};
const worldPanel={
 dataset:{},
 style:'',
 querySelector(selector){
  if(!fields.has(selector))fields.set(selector,{value:'',addEventListener(type,fn){changeListeners[selector+':'+type]=fn;}});
  return fields.get(selector);
 },
 querySelectorAll(){return [];},
 addEventListener(){}
};
const worldHost={querySelector(){return this.panel;},append(panel){this.panel=panel;}};
global.document.createElement=()=>worldPanel;
global.addEventListener=()=>{};
global.Environment217=H;
global.UrbanEnvironmentView156={settings:()=>({}),stats:()=>({})};
require('../dist/environment-ui156.js');
g.environment156.setOverride({hour:23.25});
const unchanged=g.environment156.reproduction();
global.UrbanEnvironmentUI156.mount(worldHost,g);
const format=fields.get('[data-clock-format]');
const changeFormat=changeListeners['[data-clock-format]:change'];
assert.match(worldPanel.innerHTML,/Clock format.*12-hour AM\/PM.*24-hour/);
format.value='12';changeFormat();
assert.equal(global.Environment217.clock(23.25),'11:15 PM');
assert.equal(JSON.parse(fields.get('[data-env-state]').textContent).worldTime,'11:15 PM');
assert.equal(JSON.parse(data['urban-fracture-player-settings']).environmentHUD.timeFormat,'12');
H.show();
assert.equal(selects[1].value,'12');
H.hide();
format.value='24';changeFormat();
assert.equal(JSON.parse(fields.get('[data-env-state]').textContent).worldTime,'23:15');
assert.deepEqual(g.environment156.reproduction(),unchanged);
console.log('Developer clock format: shared display, persisted preference and unchanged world clock PASS');
