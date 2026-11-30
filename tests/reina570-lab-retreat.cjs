'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const candidate=process.argv.includes('--candidate'),read=fs.readFileSync,actual=path.resolve('dist/lab-workers166.js');
if(candidate)fs.readFileSync=function(p,...args){return read.call(this,path.resolve(String(p))===actual?path.resolve('tools/reina570/lab-retreat-candidate.js'):p,...args);};
let r;try{r=require('../tools/publish570/published-runtime.cjs').load(570);}finally{fs.readFileSync=read;}
const N=r.N;
function fixture(type,dir,corner){const g=new N.Brawler();g.selectHero('reina');N.Practice282.setup(g,{id:type});g.pending=[];g.props=[];g.reinforce=g.reinforceFinancial=()=>{};const p=g.player,e=g.enemies[0];const x=corner?(dir>0?865:95):500;Object.assign(p,{x,y:480,prevX:x,prevY:480,dir,inv:0,cd:0});Object.assign(e,{x:x+dir*40,prevX:x+dir*40,y:480,prevY:480,dir:-dir,activeAt:0,cd:0});N.PlayerResources340.set(g,'health',true);return{g,p,e};}
for(const type of['ethan','nora'])for(const dir of[-1,1])for(const corner of[false,true])test(type+' chooses a real attack after a close blocked retreat '+dir+' corner='+corner,()=>{
 const {g,p,e}=fixture(type,dir,corner),seen=new Set();let previous=e.x;
 for(let f=0;f<720;f++){g.tick(1/60,{});if(e.act)seen.add(e.act.name);A(Math.abs(e.x-previous)<6,'retreat uses native movement speed, no teleport');previous=e.x;A(e.x>=g.bounds.min&&e.x<=g.bounds.max);const d=N.Director148.debug(g);A(d.reserved<=3&&d.reservations.length<=2,'Director admission retained');}
 A([...seen].some(s=>s==='labFlask166'||s==='labMelee166'),'actual native AI must reach a flask/melee choice instead of permanent close-range idle');A.equal(p.type,'reina');
});
test('mandatory worker recovery and one-time attack ownership are preserved',()=>{const{g,e}=fixture('ethan',1,true);g.enemyAct(e,'labMelee166',.76,.30,{labMelee166:true,damage:12,reach:92,counterable:true});const a=e.act,x=e.x;A(a);N.LabFighters166.ai(g,e,1/60);A.equal(e.act,a);A.equal(e.x,x);});
