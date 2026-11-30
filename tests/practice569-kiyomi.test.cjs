'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {N}=require('./enemy-rework-runtime.cjs')();
const source=fs.readFileSync('dist/game360.js','utf8');
test('actual Practice bridge exposes every registered hero including Kiyomi without changing campaign selection',()=>{
 const start=source.indexOf('globalThis.NeonPracticeBridge278={'),end=source.indexOf(';globalThis.NeonDeveloperBridge288=',start);
 A(start>=0&&end>start);const sb={NeonCombat:N,downtownHeroes:['reina'],pause(){}};vm.createContext(sb);vm.runInContext(source.slice(start,end),sb);
 A.deepEqual(Array.from(sb.NeonPracticeBridge278.heroes),Object.keys(N.HEROES));A(sb.NeonPracticeBridge278.heroes.includes('kiyomi'));
 A(source.includes("const downtownHeroes = ['reina', 'broxton', 'nova', 'forest', 'niko', 'orion', 'jack', 'nightshade'];"),'campaign title roster retained');
});
test('actual launch selection accepts Kiyomi and rejects inherited or unknown hero names',()=>{
 const code=source.match(/ const hero=params\.get\('hero278'\);\s*if\([^\n]+\)game\.selectHero\(hero\);/)[0];
 for(const id of ['kiyomi','niko','not-a-hero','toString']){const selected=[];const sb={params:new URLSearchParams({hero278:id}),NeonCombat:N,game:{selectHero:x=>selected.push(x)}};vm.createContext(sb);vm.runInContext(code,sb);A.deepEqual(selected,Object.hasOwn(N.HEROES,id)?[id]:[]);}
});
test('Kiyomi retains the native Practice kit, enemy factory and reset behavior',()=>{
 const g=new N.Brawler();g.selectHero('kiyomi');N.Practice282.setup(g,{id:'thug'});A.equal(g.player.type,'kiyomi');A.equal(g.selectedHero,'kiyomi');A.equal(g.enemies.length,1);A.equal(g.enemies[0].type,'thug');
 Object.assign(g.player,{cd:0,inv:0});A(g.command('attack',{}));A.equal(g.player.act.name,'kiyomiPunch');
 const cfg=N.Practice282.config(g);g.reset(0);N.Practice282.setup(g,cfg);A.equal(g.player.type,'kiyomi');A.equal(g.enemies.length,1);A(!g.player.hold);A(!g.player.heldBy);
});
