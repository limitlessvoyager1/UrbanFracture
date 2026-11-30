'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{load}=require('../tools/qa242/runtime.cjs');
function fixture(before=false){const read=fs.readFileSync;try{if(before)fs.readFileSync=function(file,...args){if(path.resolve(file)===path.resolve('dist/route74197.js'))return read(path.resolve('qa/system242/repair-references/fairways441/route74197.before.js'),...args);return read(file,...args);};return load(441);}finally{fs.readFileSync=read;}}
function setup(r,hero,camera,y){const g=new r.N.Brawler();g.selectHero(hero);r.N.Route74197.start(g,0);g.camera=camera;g.player.x=camera+170;g.player.hp=g.player.maxHp=10000;g.routeProgress197=10000;g.pending=[{type:'gus',at:0,y}];g.nextSpawn=0;r.N.Route74197.reinforce(g);g.pending=[];return {g,e:g.enemies[0]};}
const old=fixture(true),bad=setup(old,'reina',1903.33125,496);
assert(bad.e.entry.toX>2623.5&&bad.e.entry.toX<3016.5);assert.equal(bad.e.entry.toY,496);
for(let i=0;i<600;i++)bad.g.tick(1/120,{});
assert(bad.e.entry,'retained source reproduces the native impossible-entry destination');
const current=fixture();let cases=0;
for(const hero of Object.keys(current.N.HEROES))for(const hz of [30,60,120])for(const [camera,y]of [[823.33125,457],[1903.33125,496]]){
 const {g,e}=setup(current,hero,camera,y);assert(e.entry);const dest={...e.entry};
 assert(g.props.filter(q=>q.routeCar197&&q.solid).every(q=>Math.abs(dest.toX-q.x)>=(q.carWidth197||375)/2+9||Math.abs(dest.toY-q.y)>=18),'destination outside solid wreck');
 assert.equal(e.hp,115);assert.equal(e.inv,.9);assert.equal(dest.t,0);assert(dest.toY>=450&&dest.toY<=510);
 for(let i=0;i<hz*4;i++)g.tick(1/hz,{});
 assert(!e.entry,hero+' entry settles at '+hz+'Hz');assert.equal(e.inv,0,'entry protection expires through native clock');assert.equal(e.hp,115,'no invented damage or enemy removal');assert.equal(g.player.hp,10000);cases++;
}
console.log('PASS441',cases,'native heavy-entry cases: all current heroes, both wreck lanes,30/60/120Hz; real retained-source failure, legal destinations, finite entry/protection, unchanged stats');
