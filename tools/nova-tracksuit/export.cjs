'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createCanvas,Image} = require('../fighter-render/prerequisites.cjs').requireCanvas();
const target = process.argv[2];
if (!target) throw Error('Pass the scratch directory for the exported native poses.');
fs.mkdirSync(target,{recursive:true});

const source = fs.readFileSync('dist/sprites.js','utf8');
const isolateStart = source.indexOf('function isolate(');
const isolate = source.slice(isolateStart,source.indexOf('const ready=Promise.all',isolateStart));
const novaLoaders = source.slice(source.indexOf('let $1='),source.indexOf('function drawNova'));
const scope = {
  document:{createElement: () => createCanvas(1,1)},
  Image:class extends Image {
    set src(url) { super.src = fs.readFileSync('dist/'+url.split('?')[0]); }
  },
  PolishedSprites:{ready:Promise.resolve(),draw(){}}
};
scope.window = scope;
vm.createContext(scope);
vm.runInContext(isolate+novaLoaders+'globalThis.nova={frames:$1,ready:novaReady};',scope);
for (const file of ['nova128-data.js','nova-view128.js','reactions130-data.js','reactions-view130.js']) {
  vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),scope,{filename:file});
}

function bounds(image) {
  const {width,height} = image;
  const {data} = image.getContext('2d').getImageData(0,0,width,height);
  let left = width, top = height, right = 0, bottom = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (data[(y*width+x)*4+3] <= 64) continue;
    left = Math.min(left,x);
    right = Math.max(right,x+1);
    top = Math.min(top,y);
    bottom = Math.max(bottom,y+1);
  }
  return [left,top,right,bottom];
}

async function main() {
  const results = await Promise.all([
    scope.nova.ready,scope.NeonNovaView128.ready,scope.NeonReactionsView130.ready
  ]);
  if (!results.flat().every(Boolean)) throw Error('A native sprite sheet failed to load.');
  const frames = {
    ...scope.nova.frames,
    exploding:scope.NeonNovaView128.frames(),
    shock:scope.NeonReactionsView130.sheets.shock.frames
  };
  const order = [
    'gait97','motion','idle83','attack','air94','special97','reactions102','recovery83',
    'flex89','knees93','clinch83','grapple','acro','belly92','face91','ddt90',
    'backthrow105','hurricanrana85','exploding','shock'
  ];
  const allPoses = order.flatMap(name => frames[name].map(({image},i) => ({id:name+'-'+i,image})));
  const manifest = [];
  for (let start = 0; start < allPoses.length; start += 9) {
    const page = Math.floor(start/9);
    const sheet = createCanvas(1200,1200);
    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#424651';
    ctx.fillRect(0,0,sheet.width,sheet.height);
    allPoses.slice(start,start+9).forEach(({id,image},index) => {
      const [left,top,right,bottom] = bounds(image);
      const width = right-left, height = bottom-top;
      if (width <= 0 || height <= 0) throw Error(id+' is empty.');
      const scale = Math.min(360/width,354/height);
      const drawWidth = width*scale, drawHeight = height*scale;
      const x = (index%3)*400+(400-drawWidth)/2;
      const y = Math.floor(index/3)*400+(400-drawHeight)/2;
      ctx.drawImage(image,left,top,width,height,x,y,drawWidth,drawHeight);
      fs.writeFileSync(path.join(target,id+'.png'),image.toBuffer('image/png'));
      manifest.push({
        id,page,index,width:image.width,height:image.height,bounds:[left,top,right,bottom],
        reference:[x,y,drawWidth,drawHeight]
      });
    });
    fs.writeFileSync(path.join(target,'input-'+page+'.png'),sheet.toBuffer('image/png'));
  }
  fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify(manifest));
  console.log(allPoses.length,'source poses',Math.ceil(allPoses.length/9),'plates');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
