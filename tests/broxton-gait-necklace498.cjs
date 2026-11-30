'use strict';
// Real gait draw-owner test; source correction and fixed foot geometry, not dynamic art signoff.
const fs=require('fs'),path=require('path'),vm=require('vm'),A=require('assert/strict');
const {createCanvas,Image,loadImage}=require('../tools/fighter-render/prerequisites.cjs').requireCanvas();
const root=path.resolve(__dirname,'..'),metadata=require('../source-art/broxton498/patch-metadata.json');
const sb={PolishedSprites:{draw(){throw Error('Unexpected fallback');},ready:Promise.resolve()},document:{createElement(){return createCanvas(1,1);}}};
sb.Image=class extends Image{set src(value){super.src=fs.readFileSync(path.join(root,'dist',value.split('?')[0]));}};
vm.createContext(sb);for(const file of ['broxton-necklace-view498.js','broxton359-data.js','broxton-gait359.js'])vm.runInContext(fs.readFileSync(path.join(root,'dist',file),'utf8'),sb,{filename:file});
(async()=>{await sb.PolishedSprites.ready;const gait=sb.BroxtonGait359,D=sb.Broxton359Data,beforeData=JSON.stringify(D);let draws=0,corrected=0;
 // Compare identical source carriers: Canvas for corrected atlases, decoded Image for untouched ones.
 // Image-versus-Canvas subpixel interpolation can differ by one alpha unit; source alpha is checked separately byte for byte.
 for(const mode of ['walk','run']){const decoded=await loadImage(path.join(root,'dist',D.gaits[mode].src)),original=createCanvas(decoded.width,decoded.height);original.getContext('2d').drawImage(decoded,0,0);const originalContext=original.getContext('2d');originalContext.putImageData(originalContext.getImageData(0,0,original.width,original.height),0,0);const entries=metadata.entries.filter(q=>q.source===D.gaits[mode].src);if(entries.length)A.notEqual(gait.images[mode],original);for(let frame=0;frame<12;frame++)for(const dir of [-1,1]){
  const actor={type:'broxton',hp:100,x:42,y:450,dir,walk:1,running:mode==='run'},native=JSON.stringify(actor),a=createCanvas(400,400),b=createCanvas(400,400),ac=a.getContext('2d'),bc=b.getContext('2d'),z=D.gaits[mode].scale||151.8/416,source=D.gaits[mode].frames[frame].rect;
  for(const c of [ac,bc]){c.translate(200,330);c.scale(dir,1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';}ac.drawImage(entries.length?original:decoded,...source,-256*z,-460*z,512*z,512*z);
  let actual=false;const real=bc.drawImage;bc.drawImage=function(image,...args){if(image===gait.images[mode]){actual=true;A.deepEqual(args.slice(-4),[-256*z,-460*z,512*z,512*z],'fixed ground/root geometry');}return real.call(this,image,...args);};
  A(gait.body(bc,actor,{mode,frame},7.5));A(actual,'actual gait source owner');delete actor.look356;A.equal(JSON.stringify(actor),native,'native actor fields untouched');const first=bc.getImageData(0,0,400,400).data,old=ac.getImageData(0,0,400,400).data;let rgb=0;for(let i=0;i<old.length;i+=4){A.equal(first[i+3],old[i+3],'same body alpha/foot silhouette '+mode+'/'+frame+'/'+dir);if(first[i]!==old[i]||first[i+1]!==old[i+1]||first[i+2]!==old[i+2])rgb++;}const expected=entries.some(q=>q.id==='navy/gait369/'+mode+'/'+frame);A.equal(rgb>0,expected,'only reviewed frame shows corrected actual pixels');if(expected)corrected++;draws++;
 }}A.equal(JSON.stringify(D),beforeData,'frame rectangles, hand sockets and gait scale untouched');console.log('PASS498 real gait owner '+draws+' facing/frame draws; '+corrected+' reviewed-frame draws; native fields/foot alpha exact; dynamic signoff OPEN');
})().catch(error=>{console.error(error);process.exitCode=1;});





