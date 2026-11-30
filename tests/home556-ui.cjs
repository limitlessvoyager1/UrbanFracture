'use strict';const fs=require('fs'),path=require('path'),{createRequire}=require('module');
const file=path.resolve('tests/home338-ui.cjs'),source=fs.readFileSync(file,'utf8');
const extra=`
g.selectHero('reina');ok(sb.HomeUI327.test(),'434 home UI opens');const q434=sb.HomeUI327.navigation338().game;Object.assign(q434.player,{x:800,y:760});
sb.HomeUI327.key({key:'d',preventDefault(){}});for(let i=0;i<30;i++)homeFrame338();listeners.keyup({key:'d'});const walked434=q434.player.x-800;
Object.assign(q434.player,{x:800,y:760});sb.HomeUI327.key({key:'Shift',preventDefault(){}});sb.HomeUI327.key({key:'d',preventDefault(){}});for(let i=0;i<30;i++)homeFrame338();listeners.keyup({key:'Shift'});listeners.keyup({key:'d'});ok(q434.player.x-800>walked434*1.5,'Shift runs faster through real UI ticks');
sb.HomeUI327.pad({connected:true,changed:true,held:{},pressed:[],rawButtons:[]});sb.HomeUI327.pad({connected:true,held:{},pressed:[],rawButtons:[]});Object.assign(q434.player,{x:800,y:760});sb.HomeUI327.pad({connected:true,held:{right:true,run:true},pressed:['right','run'],rawButtons:[7]});for(let i=0;i<30;i++)homeFrame338();ok(q434.player.x-800>walked434*1.5&&q434.player.running,'R2 mapped held.run uses run state');
sb.HomeUI327.pad({connected:true,held:{},pressed:[],rawButtons:[]});const still434=q434.player.x;for(let i=0;i<30;i++)homeFrame338();eq(q434.player.x,still434,'released pad stays idle');ok(!q434.player.running,'released run stops');
const canvas434=hb338.querySelector('canvas');canvas434.getBoundingClientRect=()=>({width:1200,height:675});sb.devicePixelRatio=2;homeFrame338();eq(canvas434.width,2400,'home canvas resolves large high-DPI display');eq(canvas434.height,1350,'backing keeps16:9');
sb.HomeUI327.key({key:'p',preventDefault(){}});const elapsed434=q434.environment156.elapsed;for(let i=0;i<30;i++)homeFrame338();eq(q434.environment156.elapsed,elapsed434,'home pause freezes environment advancement');sb.HomeUI327.key({key:'p',preventDefault(){}});
const live556=q434.environment156,original556=JSON.stringify(live556.reproduction());
hb338.querySelectorAll('button').find(b=>b.textContent==='Window preview').click();
for(const [label,hour,wet]of [['Day clear preview',12,false],['Night clear preview',23,false],['Day rain preview',12,true],['Night rain preview',23,true]]){
 hb338.querySelectorAll('button').find(b=>b.textContent===label).click();const e=q434.environment156.effective();eq(e.hour,hour,'preview clock '+label);eq(e.rain>0,wet,'preview rain '+label);eq(JSON.stringify(live556.reproduction()),original556,'original world never changes');
}
hb338.querySelectorAll('button').find(b=>b.textContent==='Restore live world').click();eq(q434.environment156,live556,'same world object restored');eq(JSON.stringify(live556.reproduction()),original556,'exact world restored');
hb338.querySelectorAll('button').find(b=>b.textContent==='Return to title').click();ok(!sb.HomeUI327.openState,'preview ends with isolated home');
console.log('PASS556 real home UI day/night/rain previews restore exact original world');
console.log('PASS434 UI Shift/R2 run, release/idle, high-DPI canvas and pause');
`;
new Function('require','__filename','__dirname',source+extra)(createRequire(file),file,path.dirname(file));
