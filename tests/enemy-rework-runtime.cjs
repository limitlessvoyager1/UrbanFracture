// Boot the browserless gameplay layer in the published Downtown script order.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const browserOnly=new Set([
  // These registration redirects require the sprite data omitted by this fixture.
  'reina-registration502.js', 'reina-registration503.js',
  'ai-inspector288.js', 'airport-weather312.js', 'backup-voice375.js', 'baylor-data237.js',
  'broxton-bindings356.js', 'broxton-costume.js', 'broxton-body359.js', 'broxton-gait359.js', 'charge-walk149.js',
  'combat-audio.js', 'downtown-art345.js', 'downtown-rooms350.js', 'downtown345.js',
  'enemy-reactions290.js', 'environment217.js', 'environment218.js', 'fans-data237.js',
  'flint350-art.js', 'flint351-art.js', 'flint351.js', 'forest-downtown-art.js',
  'gamepad.js', 'home433-seating.js', 'home433.js', 'home434.js',
  'hospital314-materials.js', 'knife363.js', 'nightshade-art252.js', 'nightshade-art344.js',
  'nightshade-art349.js', 'nightshade-audio348.js', 'nightshade-combat349.js', 'nightshade-drone351.js',
  'nightshade-finish350.js', 'nightshade-fire348.js', 'nightshade-gait360.js', 'nightshade-repair353.js',
  'nightshade-skin360.js', 'nightshade-world350.js', 'nova-audio128.js', 'nova-costume.js',
  'panel-options288.js', 'phone323.js', 'reaction-templates289.js', 'reina-bindings354.js',
  'reina-costume.js', 'reina-pheasant432.js', 'reina291.js', 'reverse-art285.js',
  'review287-falls.js', 'scenery230.js', 'showstopper435.js', 'showstopper436.js',
  'showstopper437.js', 'showstopper438.js', 'sprites.js', 'stabilization241.js',
  'style310.js', 'subway-audio238.js', 'visual362.js', 'weapon-art248.js',
  'woods139.js',
]);
module.exports=function load(){
 const dist=path.resolve(__dirname,'../dist');
 const entry=fs.readFileSync(path.join(dist,'downtown360.html'),'utf8');
 const files=[...entry.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
 const boundary=files.indexOf('game360.js');
 if(boundary<0)throw Error('Downtown runtime entry is missing');
 const storage=new Map();
 const context=vm.createContext({
  console,performance,
  localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value))},
 });
 for(const file of files.slice(0,boundary)){
  if(browserOnly.has(file)||file.endsWith('-data.js')&&file!=='pcbi316-data.js'||file.includes('-view')||file.includes('-ui'))continue;
  vm.runInContext(fs.readFileSync(path.join(dist,file),'utf8'),context,{filename:file});
 }
 return {N:context.NeonCombat,context};
};
