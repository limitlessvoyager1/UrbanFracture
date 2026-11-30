'use strict';
const fs=require('fs'),vm=require('vm'),cp=require('child_process'),A=require('assert/strict'),path=require('path'),{fixture}=require('../tools/levels449/fixture.cjs');
const source='dist/industrial-plants428-view.js',base='919b558a752f8469b58aba1e73779d4d987e2053';
async function probe(old){const read=fs.readFileSync,prior=old?cp.execFileSync('git',['show',base+':'+source],{encoding:'utf8'}):null;let f;
 if(old)fs.readFileSync=function(p,...a){if(String(p).replaceAll('\\','/').endsWith(source))return a[0]==='utf8'?prior:Buffer.from(prior);return read.call(this,p,...a);};
 try{f=await fixture('industrial');}finally{fs.readFileSync=read;}
 const rows=[];for(const key of Object.keys(f.sb.IndustrialPlants428Data.floors)){
 const g=new f.N.Brawler();g.selectHero('reina');g.downtown345=g.uptownReview=true;A(f.sb.NeonScenes71.start(g,'industrial-'+key));g.camera=0;g.time=2;g.environment156.setOverride({hour:13,weather:'clear'});
 const physical=JSON.stringify([g.player,g.zoneDefinition,f.H.portals(g,true)]),env=g.environment156.reproduction();f.render(g,true);A.equal(JSON.stringify([g.player,g.zoneDefinition,f.H.portals(g,true)]),physical);A.deepEqual(g.environment156.reproduction(),env);
 const bytes=Buffer.from(f.c.getImageData(0,0,960,540).data),portals=f.H.portals,room=f.sb.IndustrialPlants428Data.floors[key];
 const intervals=portals(g,true).filter(q=>!f.sb.IndustrialPlants428Data.lift(key,q.to)&&room.level!=='catwalk'&&!(q.direction==='up'&&f.sb.IndustrialPlants428Data.floors[q.to]?.level==='catwalk')).map(q=>[q.x-82,q.x+82]);
 f.H.portals=()=>[];try{f.render(g,true);}finally{f.H.portals=portals;}const clean=Buffer.from(f.c.getImageData(0,0,960,540).data);let upper=0;
 for(let y=0;y<250;y++)for(let x=0;x<960;x++)if(intervals.some(([l,r])=>x>=l&&x<=r)){const p=(y*960+x)*4;if(!bytes.subarray(p,p+4).equals(clean.subarray(p,p+4)))upper++;}
 rows.push({key,bytes,upper,intervals,physical});if(!old&&process.env.REPAIR461_OUT){fs.mkdirSync(process.env.REPAIR461_OUT,{recursive:true});f.render(g,true);fs.writeFileSync(path.join(process.env.REPAIR461_OUT,key+'.png'),f.c.canvas.toBuffer('image/png'));}}
 return rows;
}
(async()=>{const old=await probe(true),now=await probe(false);let repaired=0;for(let n=0;n<now.length;n++){const a=old[n],b=now[n];A.equal(a.physical,b.physical);if(!b.key.startsWith('assembly')&&b.intervals.some(([l,r])=>r>=0&&l<960)){A(a.upper>10000,'reject actual old blue tower '+b.key);A.equal(b.upper,0,'no factory occlusion above service fence '+b.key);repaired++;}else A(a.bytes.equals(b.bytes),'lift/catwalk/existing assembly unchanged '+b.key);
 for(let y=0;y<540;y++)for(let x=0;x<960;x++)if(y>=430||!b.intervals.some(([l,r])=>x>=l&&x<=r)){const p=(y*960+x)*4;A(a.bytes.subarray(p,p+4).equals(b.bytes.subarray(p,p+4)),'outside bounded portal '+b.key);}}
 A(repaired>=2);console.log(JSON.stringify({suite:'repair461-gates',scenes:now.length,verifiedServiceExits:repaired,physicalAndWorldUnchanged:true}));})().catch(e=>{console.error(e);process.exitCode=1;});
