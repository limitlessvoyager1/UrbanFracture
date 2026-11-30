'use strict';const A=require('assert/strict'),fs=require('fs'),cp=require('child_process');
const base='54f15a3519f116576bf5185da0d092c762493166',file='dist/industrial-plants428-view.js';
const changed=cp.execFileSync('git',['diff','--name-only',base,'--','dist'],{encoding:'utf8'}).trim().split(/\r?\n/).filter(Boolean);
A.deepEqual(changed,[file],'no gameplay modules or artwork changed');
const original=cp.execFileSync('git',['show',base+':'+file],{encoding:'utf8'}),current=fs.readFileSync(file,'utf8');
function outsideDoor(source){const a=source.indexOf(' function door(c,q,from,open){'),b=source.indexOf(' const stations={',a);A(a>=0&&b>a);return source.slice(0,a)+'<bounded door drawing>'+source.slice(b);}
A.equal(outsideDoor(current),outsideDoor(original),'all code outside the doorway drawing region unchanged');
for(const bad of [original.replace('const width=1440','const width=1441'),original.replace('function activeMachinery','function modifiedMachinery')])A.notEqual(outsideDoor(bad),outsideDoor(original),'unrelated renderer edits rejected');
console.log('PASS460 all gameplay/art bytes preserved; only bounded doorway drawing changed; negative edits rejected');
