'use strict';
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),crypto=require('node:crypto'),A=require('node:assert/strict'),pins=require('./scene-regression-pins.json'),root=path.resolve(__dirname,'../..');
function source(rel){const b=fs.readFileSync(path.join(root,rel));A.equal(crypto.createHash('sha256').update(b).digest('hex'),pins[rel],'historical source preserved '+rel);return b.toString();}
function compile(rel,s){const file=path.join(root,rel),m=new Module(file);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));m._compile(s,file);return m.exports;}
function replace(s,a,b){A.equal(s.split(a).length,2,'exact fixture adapter anchor');return s.replace(a,b);}
async function broxton(){
 source('tests/broxton244-view.cjs');
 const historical=source('tests/broxton244-view.cjs'),bridge=compile('tools/routes445/broxton244-view.cjs',source('tools/routes445/broxton244-view.cjs'));A.throws(()=>bridge.prepare(historical+' '),'changed historical fixture rejected');const adapted=bridge.prepare(historical);compile('tests/broxton244-view.cjs',adapted);
 const {fixture}=require('../routes445/fixture.cjs'),f=await fixture('subway'),V=f.V,c=f.canvas.getContext('2d');let poses=0;
 A.equal(V.passengerScale244.adultHeight,195.5);A.equal(V.passengerScale244.depthScale,.85);A.equal(V.passengerScale244.soleY,432);
 for(let variant=0;variant<2;variant++)for(let frame=0;frame<10;frame++){
  const q=V.civilian445(variant,frame),row=V.civilianFrames445[variant],w=q.r-q.l+1,h=q.b-q.t+1;
  A.equal(q.scale,195.5/row.standingSourceHeight);A.equal(q.scale,V.civilian445(variant,8).scale);A(q.image.naturalWidth>0);c.clearRect(0,0,960,540);c.drawImage(q.image,q.l,q.t,w,h,480-w*q.scale/2,432-h*q.scale,w*q.scale,h*q.scale);
  A(c.getImageData(0,0,960,540).data.some((v,i)=>i%4===3&&v>0),'actual adult pose draws visible pixels');poses++;
 }
 console.log('PASS484 Broxton244 inherited dimensions/other-hero fallback/board mounts; '+poses+' actual Canvas passenger poses share calibrated adult scale');
}
function flintFixture(){let s=source('tools/repair477/fixture.cjs');s=replace(s,"manifest.renderModules.push('flint-grip.js');manifest.drawOwners.push('flint-grip.js');",`for(const key of ['renderModules','drawOwners']){A.equal(manifest[key].filter(x=>x==='flint-grip.js').length,1,'current canonical Flint owner already registered');manifest[key]=[...new Set([...manifest[key],'flint-grip.js'])];A.equal(manifest[key].filter(x=>x==='flint-grip.js').length,1);}`);return compile('tools/repair477/fixture.cjs',"const A=require('node:assert/strict');"+s);}
async function sprites(){
 const s=source('tools/repair477/capture.cjs'),fixture=flintFixture(),old=Module._load;
 process.env.REPAIR477_OUT??='reports484/repair477-visual';
 Module._load=function(id,parent,...args){if(id==='./fixture.cjs'&&parent.filename===path.join(root,'tools/repair477/capture.cjs'))return fixture;return old.call(this,id,parent,...args);};
 try{compile('tools/repair477/capture.cjs',s);}finally{Module._load=old;}
}
async function main(kind){if(kind==='broxton')await broxton();else if(kind==='sprites')await sprites();else throw Error('Unknown scene regression '+kind);}
module.exports={source,flintFixture,main};if(require.main===module)main(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1;});
