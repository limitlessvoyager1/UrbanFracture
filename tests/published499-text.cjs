'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {authoredFunction}=require('../tools/forest499/published-render.cjs'),{requireCanvas}=require('../tools/fighter-render/prerequisites.cjs');
test('authored game360 text uses real Canvas monospace, shadow, foreground and exact native cue coordinates',()=>{
 const {createCanvas}=requireCanvas(),c=createCanvas(180,100),ctx=c.getContext('2d'),calls=[],fill=ctx.fillText.bind(ctx);ctx.fillText=(text,x,y)=>{calls.push({text,x,y,font:ctx.font,color:ctx.fillStyle});return fill(text,x,y);};const sb={ctx};vm.createContext(sb);const source=authoredFunction(fs.readFileSync(path.resolve(__dirname,'../dist/game360.js'),'utf8'),'text'),draw=vm.runInContext('('+source+')',sb);draw('!',80.3,60.2,'#ffbd78',14,'center');A.equal(calls.length,2);A.deepEqual(calls.map(q=>[q.x,q.y]),[[81,62],[80,60]]);A(calls.every(q=>q.font==='bold 14px monospace'));A.equal(ctx.textAlign,'left');A(c.getContext('2d').getImageData(0,0,180,100).data.some((v,i)=>i%4===3&&v>0));
});
