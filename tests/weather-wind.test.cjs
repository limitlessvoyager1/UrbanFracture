'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const scope=vm.createContext({performance});
function install(context,names){
 for(const name of names)vm.runInContext(readFileSync(`dist/${name}.js`,'utf8'),context);
}
install(scope,['environment156','environment217','environment218','scenery230']);
const E=scope.UrbanEnvironment156,V=scope.Environment218;
const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-7,`${actual} should be ${expected}`);
const state=(mph,degrees)=>({windMph:mph,windDegrees:degrees,weather:'clear',temperatureF:65,iceCover:0});

test('Wind modifiers are continuous, directional and capped',()=>{
 for(const [mph,against,withWind] of [[0,1,1],[9,1,1],[15,.98,1.02],[25,.95,1.04],
  [35,.92,1.06],[45,.88,1.08],[100,.88,1.08]]){
  near(V.windFactor(mph,-1),against);
  near(V.windFactor(mph,1),withWind);
  near(V.windFactor(mph,0),1);
  if(mph>=9)assert(Math.abs(V.windFactor(mph+.001,1)-withWind)<.00001);
 }
 near(E.windVector(270).x,1);
 near(E.windVector(180).y,-1);
});

test('Native grounded player and enemy movement respond to wind at the same rate',()=>{
 const fixture=require('./orion228-fixture.cjs');
 install(fixture.sb,['environment217','environment218']);
 const world=fixture.sb.UrbanEnvironment156;
 world.registerScene('windswept',{outdoor:true,windExposure:1,floor:436});
 world.registerScene('sheltered',{outdoor:false});
 const step=(mph,degrees,profile='windswept',opt={})=>{
  const {g,p,e}=fixture.make();
  g.environmentSceneId=profile;
  g.environmentLevel162={id:profile,outdoor:profile==='windswept'};
  g.environment156.setOverride({...state(mph,degrees),...opt});
  g.ai=actor=>{actor.x+=1;actor.walk=1;};
  const px=p.x,ex=e.x;
  fixture.run(g,1/60,{right:true});
  return [p.x-px,e.x-ex];
 };
 const calm=step(0,270);
 for(const [windDegrees,factor] of [[270,1.08],[90,.88],[0,1]]){
  const result=step(45,windDegrees);
  for(let i=0;i<2;i++)near(result[i],calm[i]*factor);
 }
 assert.deepEqual(step(45,270,'sheltered'),calm);
 assert.deepEqual(step(45,270,'windswept',{windMovement:false}),calm);
});

test('Wind movement leaves committed combat and inactive positions alone',()=>{
 const environment156=new E.Environment('actions');
 environment156.setOverride(state(55,270));
 E.registerScene('combat',{outdoor:true});
 const g={environment156,environmentSceneId:'combat'};
 const actor={hp:80,x:120,y:480};
 assert.equal(V.locomotion(g,actor,0,0,1/60),null);
 for(const flag of ['act','hold','heldBy','jump','flight','down','stun','blocking','entering']){
  assert.equal(V.locomotion(g,{...actor,[flag]:true},2,0,1/60),null);
 }
});

test('Wind moves debris on both axes and respects shelter',()=>{
 const e=new E.Environment('paper');
 const g={camera:150},p={outdoor:true,floor:436};
 e.setOverride(state(25,270));
 const before=V.windDebris(g,p,e.effective());
 e.advance(1);
 const after=V.windDebris(g,p,e.effective());
 assert(before.length>0);
 const wrapped=(difference,size)=>((difference%size)+size)%size;
 assert(after.every((d,i)=>wrapped(d.x-before[i].x,1120)>10&&wrapped(d.x-before[i].x,1120)<50));
 e.setOverride(state(25,0));
 const start=V.windDebris(g,p,e.effective());
 e.advance(1);
 const end=V.windDebris(g,p,e.effective());
 for(let i=0;i<end.length;i++){
  const progress=wrapped(end[i].y-start[i].y,115);
  assert(progress>5&&progress<35);
 }
 assert.equal(V.windDebris(g,{...p,windExposure:0},e.effective()).length,0);
 assert.equal(V.windDebris(g,{...p,outdoor:false},e.effective()).length,0);
 const replay=E.Environment.load(JSON.parse(JSON.stringify(e.reproduction())),{replay:true});
 near(replay.effective().windDepthDrift,e.effective().windDepthDrift);
});

test('Ice follows scenery edges and the top of supported outdoor props only',()=>{
 const e=new E.Environment('rim');
 e.setOverride({iceCover:.6});
 E.registerScene('icy-yard',{outdoor:true});
 E.registerScene('icy-room',{outdoor:false});
 const g={environment156:e,environmentSceneId:'icy-yard'};
 const calls=[];
 const canvas={globalAlpha:1,save(){},restore(){},beginPath(){},rect(){},clip(){},translate(){},
  scale(){},fill(){},stroke(){calls.push('stroke');},ellipse(...args){calls.push(args);},moveTo(){},lineTo(){}};
 V.propIce(canvas,g,{hp:20},0,-31,31,1.5);
 assert.deepEqual(calls[0].slice(0,4),[0,-31,15.5,1.5]);
 calls.length=0;
 g.environmentSceneId='icy-room';
 V.propIce(canvas,g,{hp:20},0,-31,31,1.5);
 assert.equal(calls.length,0);
 const scenery=scope.Scenery230;
 const frost={name:'frost'},base={name:'branch'};
 const rec={scenery230:{w:960,h:540,
  segments:[{x:14,y:15,right:24,bottom:25,w:10,h:10,kind:'branch',image:base,frost}],
  profile:{roofs:[[.2,.3,.6,.3]]}}};
 const samples=[];
 canvas.globalAlpha=1;
 scenery.draw(canvas,function(image){samples.push([image,this.globalAlpha]);},rec,[0,0],
  {...e.effective(),snowCover:0,windMph:0,rain:0});
 assert(samples.some(([img,alpha])=>img===frost&&alpha>0&&alpha<.4));
 assert(calls.includes('stroke'));
});
