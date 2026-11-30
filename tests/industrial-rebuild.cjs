'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../tools/qa242/runtime.cjs');
const {requireCanvas}=require('../tools/fighter-render/prerequisites.cjs');
const {N,sb}=load(427);
const H=N.Industrial317;

function importFile(file){
 vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
}

function game(key){
 const g=new N.Brawler();
 g.selectHero('orion');
 g.downtown345=g.uptownReview=true;
 const scene=sb.NeonScenes71.scenes.find(scene=>scene.id==='industrial-'+key);
 assert(N.Downtown345.playtestScene(scene),key+' is selectable in the playtest');
 assert(sb.NeonScenes71.start(g,scene.id));
 assert.equal(H.definition(g).key,key);
 return g;
}

function pixelCentroid(pixels){
 let intensity=0,weightedX=0;
 for(let i=3;i<pixels.length;i+=4){
  intensity+=pixels[i];
  weightedX+=pixels[i]*(((i-3)/4)%960);
 }
 assert(intensity>18000,'smoke must be visible');
 return weightedX/intensity;
}

async function run(){
 const {createCanvas,Image}=requireCanvas(),assets=new Map();
 sb.window=sb;
 sb.Image=class LocalImage extends Image{
  set src(path){
   this.path=path;
   super.src=fs.readFileSync('dist/'+path.split('?')[0]);
   assets.set(path,this);
  }
  get src(){return this.path;}
 };
 sb.document={
  createElement:()=>createCanvas(1,1),
  documentElement:{hasAttribute:name=>name==='data-bundled-scenery'}
 };
 sb.matchMedia=()=>({matches:false});
 sb.PolishedSprites={ready:Promise.resolve()};
 N.Practice278??={options:()=>[]};
 for(const file of ['downtown345.js','stage-panels.js','scenery230.js','environment-view156.js',
  'industrial317-data.js','industrial-art-view.js','industrial-view317.js'])importFile(file);

 const view=sb.IndustrialView317,art=sb.IndustrialRebuild,weather=sb.UrbanEnvironmentView156;
 await view.ready;
 assert.equal([...assets.keys()].filter(path=>path.startsWith('assets/industrial-rebuild/')).length,13);
 const c=createCanvas(960,540).getContext('2d');
 function draw(g,paint){
  c.clearRect(0,0,960,540);
  paint(c,g);
  return c.getImageData(0,0,960,540).data;
 }

 let positions=0,frames=0,stacks=0;
 const district=H.levels.filter(d=>art.layout(d.key));
 for(const d of district){
  const g=game(d.key),plan=art.layout(d.key),max=d.end-960;
  for(const tile of plan){
   const image=assets.get('assets/industrial-rebuild/'+tile.name+'-rust.avif');
   assert(image.naturalWidth>=tile.width&&image.naturalHeight>=540);
  }
  for(let x=0;x<=max;x++){
   let edge=x;
   for(const tile of plan){
    if(edge<tile.x-0.0001)break;
    edge=Math.max(edge,tile.x+tile.visibleWidth);
   }
   assert(edge>=x+960-0.0001,d.key+' covers the camera at '+x);
   positions++;
  }
  for(const camera of new Set([0,max,Math.round(max/2),...plan.slice(1).map(p=>Math.round(p.x-420)).filter(x=>x>=0&&x<=max)])){
   g.camera=camera;
   const pixels=draw(g,view.scene),top=new Set(),ground=new Set();
   for(let p=0;p<pixels.length;p+=4){
    if(pixels[p+3]!==255)assert.fail(d.key+' transparent background at camera '+camera);
    const rgb=pixels[p]*65536+pixels[p+1]*256+pixels[p+2];
    if(p<960*30*4)top.add(rgb);
    if(p>960*480*4)ground.add(rgb);
   }
   assert(top.size>130&&ground.size>130,d.key+' requires textured edges');
   frames++;
  }
  const sources=art.emitters(g);
  if(!d.outdoor)assert.equal(sources.length,0);
  for(const origin of sources){
   assert(origin.x>0&&origin.x<d.end&&origin.y>20&&origin.y<275);
   stacks++;
  }
 }
 assert(stacks>=20,'the district has authored stacks across the outdoor routes');

 const g=game('outskirts');
 const environmentalState=g.environment156;
 let elapsed=2;
 g.environment156.setOverride({windMph:0,windDegrees:90});
 g.environment156={effective:()=>({...environmentalState.effective(),elapsed,windGust:.5})};
 const calm=draw(g,art.smoke);
 const center=pixelCentroid(calm);
 g.environment156=environmentalState;
 environmentalState.setOverride({windMph:40,windDegrees:90});
 g.environment156={effective:()=>({...environmentalState.effective(),elapsed,windGust:.5})};
 assert(pixelCentroid(draw(g,art.smoke))<center-45,'east wind carries the plume to screen left');
 g.environment156=environmentalState;
 environmentalState.setOverride({windMph:40,windDegrees:270});
 g.environment156={effective:()=>({...environmentalState.effective(),elapsed,windGust:.5})};
 const right=draw(g,art.smoke);
 assert(pixelCentroid(right)>center+45,'west wind carries the plume to screen right');
 const reduced=draw(g,(c,g)=>art.smoke(c,g,true));
 elapsed+=.75;
 assert.notDeepEqual(draw(g,art.smoke),right,'smoke billows over time');
 assert.deepEqual(draw(g,(c,g)=>art.smoke(c,g,true)),reduced,'reduced motion holds the puff pattern');

 const indoor=game('power');
 const outdoor=game('factory-road');
 const drawWeather=(c,g)=>weather.background(c,g,()=>view.scene(c,g));
 for(const location of [indoor,outdoor]){
  location.environment156.setOverride({hour:12,weather:'clear',windMph:0});
  const dry=draw(location,drawWeather);
  location.environment156.setOverride({hour:23,weather:'heavyRain',windMph:28});
  const night=draw(location,drawWeather);
  if(location===indoor)assert.deepEqual(night,dry,'substation stays sheltered');
  else assert.notDeepEqual(night,dry,'light and weather change in exterior scenes');
 }

 const yard=game('railyard');
 yard.time=8;
 const movingFrame=()=>draw(yard,view.scene).slice(323*960*4,415*960*4);
 const train=movingFrame();
 yard.time+=1;
 assert.notDeepEqual(movingFrame(),train,'freight rolls across the Railyard');
 console.log('PASS Industrial District',district.length,'scenes,',positions,'camera positions,',frames,
  'renders,',stacks,'anchored stacks, opposing winds, reduced motion, sheltered interiors, outdoor lighting and freight motion');
}

run().catch(error=>{console.error(error);process.exitCode=1;});
