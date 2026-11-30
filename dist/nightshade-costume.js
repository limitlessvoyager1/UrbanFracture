/* Outfit substitution on existing Nightshade frames. Combat and frame dispatch stay in their native renderers. */
(function (root) {
 'use strict';
 const sprites = root.PolishedSprites;
 const skin = root.NightshadeSkin360;
 const gait = root.NightshadeGait360;
 const data = root.Nightshade360Data;
 if (!sprites||!skin||!gait||!data||!root.NightshadeView251) return;
 const originalDraw = sprites.draw;
 const outfit = 'black-ops';
 const storageKey = 'urban-fracture-nightshade-costume';
 const sources = new WeakMap();
 const scoped = new WeakSet();
 const cache = new Map();
 const maxFrames = 48;
 let game, panel, select, preview;
 let selected = 'default';
 let idle;
 let spritesReady = false;
 try { if (localStorage.getItem(storageKey) === outfit) selected = outfit; } catch {}

 function register(sprite, rect) {
  if (!sprite) return;
  const frames = sources.get(sprite) ?? [];
  const [x,y,w,h] = rect.map(Math.round);
  frames.push({x,y,w,h});
  sources.set(sprite,frames);
  return frames.at(-1);
 }

 const ready = Promise.all([skin.ready,gait.ready]).then(() => {
  for (const frame of data.frames) {
   const image=skin.compiled.get(frame.path);
   const rect=register(image,frame.rect);
   if (rect&&frame.id==='heroBase347/0') idle={image,rect};
  }
  for (const [mode, atlas] of Object.entries(data.gaits)) {
   for (const frame of atlas.frames) register(gait.images[mode],frame.rect);
  }
  spritesReady = true;
  sync();
 });
 function alternate(actor) {
  return spritesReady && actor?.type === 'nightshade' && selected === outfit &&
    (actor === game?.player || actor.id === game?.player.id);
 }

 function bounds(bytes,w,h) {
  let left=w,right=-1,top=h,bottom=-1;
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
   if (bytes[(y*w+x)*4+3] < 110) continue;
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  return {left,right,top,bottom};
 }

 function changeFabric(image,frame) {
  if (cache.has(frame)) {
   const hit = cache.get(frame);
   cache.delete(frame);
   cache.set(frame,hit);
   return hit;
  }
  const {x,y,w,h} = frame;
  const canvas = document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.drawImage(image,x,y,w,h,0,0,w,h);
  const pixels=c.getImageData(0,0,w,h), bytes=pixels.data;
  const b=bounds(bytes,w,h), width=Math.max(1,b.right-b.left), height=Math.max(1,b.bottom-b.top);
  const upright=height > width*1.26;
  for (let py=b.top;py<=b.bottom;py++) for (let px=b.left;px<=b.right;px++) {
   const i=(py*w+px)*4;
   if (!bytes[i+3]) continue;
   const r=bytes[i],g=bytes[i+1],blue=bytes[i+2];
   const length=(py-b.top)/height, cross=(px-b.left)/width;
   const trim=r>g+19&&blue>g+9&&r>blue+8;
   const whiteCloth=length>.165&&length<.61&&cross>.12&&cross<.88&&
     Math.min(r,g,blue)>114&&Math.max(r,g,blue)-Math.min(r,g,blue)<35;
   const sleeve=upright&&length>.20&&length<.61&&r>90&&r>g+14&&g>blue+6&&
     r>blue+24&&g>50;
   if (!trim&&!whiteCloth&&!sleeve) continue;
   const l=r*.21+g*.57+blue*.22;
   const thread=(px+py)%5===0?2:0;
   const v=trim?18+l*.31:17+l*.255+thread;
   bytes[i]=v;
   bytes[i+1]=v+5;
   bytes[i+2]=v+10;
  }
  c.putImageData(pixels,0,0);
  cache.set(frame,canvas);
  if(cache.size>maxFrames)cache.delete(cache.keys().next().value);
  return canvas;
 }

 const highResolutionTints=new WeakMap();
 function highResolutionVariant(image,actor){
  if(selected!==outfit||actor&&!alternate(actor))return image;
  if(!highResolutionTints.has(image))highResolutionTints.set(image,changeFabric(image,{x:0,y:0,w:image.naturalWidth||image.width,h:image.naturalHeight||image.height}));
  return highResolutionTints.get(image);
 }
 function scope(c,draw) {
  if (scoped.has(c)) return draw();
  const original=c.drawImage;
  scoped.add(c);
  c.drawImage=function(image,...args) {
   const frames=sources.get(image);
   if (!frames) return original.call(this,image,...args);
   const cropped=args.length===8;
   const [x,y,w,h]=cropped?args:[0,0,image.width,image.height];
   const frame=frames.find(f=>x>=f.x-.5&&y>=f.y-.5&&x+w<=f.x+f.w+.5&&y+h<=f.y+f.h+.5);
   if (!frame) return original.call(this,image,...args);
   const alternateImage=changeFabric(image,frame);
   if (!cropped) return original.call(this,alternateImage,...args);
   return original.call(this,alternateImage,x-frame.x,y-frame.y,w,h,...args.slice(4));
  };
  try { return draw(); } finally {
   c.drawImage=original;
   scoped.delete(c);
  }
 }

 sprites.draw=function(c,actor,...args) {
  const draw=()=>originalDraw.call(this,c,actor,...args);
  return alternate(actor)?scope(c,draw):draw();
 };

 // Both costumes use the head from her current gameplay idle frame.
 function idlePose() {
  if (!idle) return null;
  if(skin.hdIdle){const hd=skin.hdIdle;return{image:highResolutionVariant(hd.image),x:hd.body[0],y:hd.body[1],w:hd.body[2],h:hd.body[3]};}
  const {image,rect}=idle;
  return selected===outfit
   ? {image:changeFabric(image,rect),x:0,y:0,w:rect.w,h:rect.h}
   : {image,...rect};
 }

 const defaultPortrait=root.NightshadeView251.portrait;
 root.NightshadeView251.portrait=function(c,x,y,size) {
  const hd=skin.hdIdle;if(hd){c.save();c.fillStyle='#172433';c.fillRect(x,y,size,size);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(highResolutionVariant(hd.image),...hd.head,x,y,size,size);c.restore();return;}

  const pose=idlePose();
  if (!pose) return defaultPortrait.call(this,c,x,y,size);
  const edge=pose.w*.47;
  c.save();
  c.fillStyle='#172433';
  c.fillRect(x,y,size,size);
  c.imageSmoothingEnabled=true;
  c.drawImage(pose.image,pose.x+pose.w*.26,pose.y,edge,edge,x,y,size,size);
  c.restore();
 };

 function drawPreview() {
  const pose=idlePose();
  if (!preview||!pose) return;
  const c=preview.getContext('2d');
  const k=Math.min((preview.width-6)/pose.w,(preview.height-6)/pose.h);
  const w=k*pose.w,h=k*pose.h;
  c.clearRect(0,0,preview.width,preview.height);
  c.imageSmoothingEnabled=true;
  c.drawImage(pose.image,pose.x,pose.y,pose.w,pose.h,(preview.width-w)/2,preview.height-h-3,w,h);
 }

 function sync() {
  if (!panel||!select) return;
  panel.hidden=game.selectedHero!=='nightshade'||game.playing;
  select.options[1].disabled=!idle;
  select.value=select.options[1].disabled?'default':selected;
  if (!panel.hidden) drawPreview();
 }

 function choose(value) {
  if (!game||game.selectedHero!=='nightshade'||game.playing||!idle) return;
  selected=value===outfit?outfit:'default';
  try { localStorage.setItem(storageKey,selected); } catch {}
  sync();
 }

 function mount(brawler) {
  game=brawler;
  panel=document.querySelector('#nightshadeCostumeChoice');
  select=document.querySelector('#nightshadeCostume');
  preview=document.querySelector('#heroPreview-nightshade');
  if (select) select.onchange=()=>choose(select.value);
  sync();
 }

 root.NightshadeCostume={mount,sync,highResolutionVariant,toggle:()=>choose(selected===outfit?'default':outfit),
  ready,get selected(){return selected;}};
})(globalThis);
