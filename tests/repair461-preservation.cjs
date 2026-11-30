'use strict';const A=require('assert/strict'),fs=require('fs'),cp=require('child_process');
const base='919b558a752f8469b58aba1e73779d4d987e2053',file='dist/industrial-plants428-view.js';
A.deepEqual(cp.execFileSync('git',['diff','--name-only',base,'--','dist'],{encoding:'utf8'}).trim().split(/\r?\n/).filter(Boolean),[file]);
const original=cp.execFileSync('git',['show',base+':'+file],{encoding:'utf8'}),current=fs.readFileSync(file,'utf8');
function outside(s){const a=s.indexOf(' function door(c,q,from,open){'),b=s.indexOf(' const stations={',a);A(a>=0&&b>a);return s.slice(0,a)+'<door presentation>'+s.slice(b);}
A.equal(outside(current),outside(original));A.notEqual(outside(original.replace('const width=1440','const width=1400')),outside(original));
console.log('PASS461 current arena/gameplay/art preserved; only bounded plant doorway presentation changed');
