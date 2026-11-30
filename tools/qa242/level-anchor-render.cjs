'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto'),A=require('node:assert/strict');
async function render(out='reports-level-anchors'){
 const {N,sb}=require('./runtime.cjs').load(440),{createCanvas,Image}=require('../fighter-render/prerequisites.cjs').requireCanvas(),inputs=['downtown-rooms350.js','downtown345.js','downtown-art345.js','item319-data.js','item-view319.js','downtown-view351.js'];
 const hashes=Object.fromEntries(inputs.map(f=>['dist/'+f,crypto.createHash('sha256').update(fs.readFileSync('dist/'+f)).digest('hex')]));
 sb.document={createElement:()=>createCanvas(1,1)};sb.PolishedSprites={draw(){},ready:Promise.resolve()};sb.Image=class extends Image{set src(v){super.src=fs.readFileSync(path.resolve('dist',v));}};
 for(const f of inputs)vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),sb,{filename:f});await sb.PolishedSprites.ready;fs.mkdirSync(out,{recursive:true});
 const g=new N.Brawler();g.downtown345=true;g.items=[];g.pending=[];Object.defineProperty(g,'bounds',{value:{min:0,max:16000},configurable:true});const rows=[];
 for(const q of N.Downtown345.windows){Object.assign(g,{zone:q.zone,hotelRoute:!!q.hotel,camera:q.x-480,items:[],downtownWindows345:null});N.Downtown345.update(g);const item=g.items.find(i=>i.window345===q.id);A.ok(item);const paintedY=item.y-item.windowElevation345+7;A.equal(paintedY,q.displayY362??item.y);const cv=createCanvas(960,540),c=cv.getContext('2d');sb.DowntownView348.scene(c,g);fs.writeFileSync(path.join(out,q.id+'.png'),cv.toBuffer('image/png'));rows.push({id:q.id,worldX:item.x,collisionY:item.y,paintedY,anchor:q.displayY362!=null?'authored retail window shelf':'native collection ground',screenshot:q.id+'.png'});}
 // Capture actual shipping foreground text at two cameras; the marker must translate
 // with the exit rather than remain a camera-attached marker over arbitrary scenery.
 for(const camera of [2600,2700]){Object.assign(g,{zone:1,hotelRoute:false,camera,zoneClear:true,awaiting:true,pending:[],transition:null,downtownRoom345:null,cacheRoom336:null,items:[]});const cv=createCanvas(960,540),c=cv.getContext('2d'),texts=[],fill=c.fillText.bind(c);c.fillText=(text,x,y,...rest)=>{texts.push({text,x,y});return fill(text,x,y,...rest);};sb.DowntownView348.scene(c,g);sb.DowntownView348.foreground(c,g);A.ok(texts.some(t=>t.text==='GO →'&&t.x===g.zoneDefinition.end-95-camera));fs.writeFileSync(path.join(out,'exit-'+camera+'.png'),cv.toBuffer('image/png'));}
 const receipt={sourceHashes:hashes,rows,status:'passed',scope:'current scene/item/foreground renderer; no fighter rendering, full native traversal, artistic approval or level certification',certified:false};fs.writeFileSync(path.join(out,'render.json'),JSON.stringify(receipt,null,2)+'\n');return receipt;
}
if(require.main===module){const keep=setInterval(()=>{},1000);render(process.argv[2]).then(q=>console.log(JSON.stringify(q))).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>clearInterval(keep));}
module.exports={render};
