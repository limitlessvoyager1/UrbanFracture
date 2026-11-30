'use strict';
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'uptown-rebuild.cjs'),source=fs.readFileSync(file,'utf8'),boundary=source.indexOf('(async () => {');
if(boundary<0)throw Error('Uptown fixture bootstrap changed');
const body=String.raw`
const hold=setInterval(()=>{},1000);
(async()=>{await sb.NeonUptown.ready;const U=sb.NeonUptown;
assert.equal(typeof U.rebuilt.water,'function','legacy rectangular clipping must fail this regression');
const g=new N.Brawler();assert(sb.NeonScenes71.start(g,'uptown-riverfront'));
const canvas=createCanvas(960,540),c=canvas.getContext('2d');
function sample(x,y){return c.getImageData(x,y,1,1).data[3];}
function paint(){c.clearRect(0,0,960,540);const before=JSON.stringify({time:g.time,camera:g.camera,env:g.environment156.reproduction()});U.rebuilt.water(c,g,p=>{p.fillStyle='red';p.fillRect(0,0,960,540)});assert.equal(JSON.stringify({time:g.time,camera:g.camera,env:g.environment156.reproduction()}),before);}
for(const camera of [26800,27570,26800]){g.camera=camera;paint();assert.equal(sample(100,300),0,'solid market facade occludes boats');assert.equal(sample(500,300),0,'front rail occludes boats');assert.equal(sample(500,420),0,'no traffic over combat floor');assert(sample(500,260)>240,'open water retains visible moving traffic');}
g.camera=30040;paint();assert.equal(sample(100,300),0,'dock shoreline remains solid');assert.equal(sample(600,300),0,'dock ship/facade region does not admit traffic');
let calls=0;const original=U.rebuilt.water;U.rebuilt.water=(...args)=>{calls++;return original(...args);};U.drawWorld(c,g,true);assert.equal(calls,1,'actual production scene uses the authored depth mask');U.rebuilt.water=original;
// Old source would both lack the helper and overlay a solid red facade here.
console.log('PASS Uptown water depth: native scene integration, open water visibility, market/rail/floor/dock occlusion, camera A-B-A and render immutability');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>clearInterval(hold));`;
const m=new Module(file);m.filename=file;m.paths=Module._nodeModulePaths(__dirname);m._compile(source.slice(0,boundary)+body,file);
