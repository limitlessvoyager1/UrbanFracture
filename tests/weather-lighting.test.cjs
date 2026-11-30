'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const scope=vm.createContext({performance});
for(const file of ['environment156','environment217','environment218','environment-view156']){
 vm.runInContext(fs.readFileSync('dist/'+file+'.js','utf8'),scope);
}
const E=scope.UrbanEnvironment156,V=scope.UrbanEnvironmentView156;

test('Stars and solar lighting fade smoothly through dawn and dusk under the same clock',()=>{
 const e=new E.Environment('twilight');
 const at=hour=>{e.setOverride({hour,cloud:0,weather:'clear'});return e.effective();};
 const dawn=[4.7,5.3,5.99,6.01,6.3].map(at),dusk=[17.7,17.99,18.01,18.7,19.3].map(at);
 assert(dawn.every((s,i)=>i===0||s.starVisibility<=dawn[i-1].starVisibility));
 assert(dusk.every((s,i)=>i===0||s.starVisibility>=dusk[i-1].starVisibility));
 assert(dawn[2].starVisibility>0&&dawn[2].starVisibility<.5);
 assert(Math.abs(dawn[2].starVisibility-dawn[3].starVisibility)<.03);
 assert(Math.abs(dusk[2].starVisibility-dusk[1].starVisibility)<.03);
 assert(V.lighting(at(5.7)).warm>V.lighting(at(12)).warm);
 assert(V.lighting(at(17.7)).warm>V.lighting(at(12)).warm);
 assert.equal(at(0).moonPosition.opacity,1);
 assert.equal(at(12).sunPosition.opacity,1);
 e.setOverride({cloud:1});
 assert.equal(e.effective().sunPosition.opacity,0);
 at(0);
 e.setOverride({cloud:1});
 assert.equal(e.effective().starVisibility,0);
});

test('Lightning reaches the world layer, is gated indoors and respects reduced flashes',()=>{
 E.registerScene('light-outdoors',{outdoor:true,floor:436});
 E.registerScene('light-indoors',{outdoor:false});
 const e=new E.Environment('test-strike');
 e.setOverride({hour:12,weather:'thunderstorm',temperatureF:64,testLightningAt:0});
 e.advance(.14);
 assert(e.effective().lightning.bolt);
 const gradient={addColorStop(){}},calls=[];
 const c={save(){},restore(){},createRadialGradient(){return gradient;},fillRect(...args){calls.push([this.globalCompositeOperation,...args]);}};
 const g={environment156:e,environmentSceneId:'light-outdoors'};
 V.beginFrame(g);V.worldLight(c,g);
 assert.deepEqual(calls,[['screen',0,0,960,540]]);
 calls.length=0;
 V.worldLight(c,g,true);
 assert.equal(calls.length,0);
 V.settings({reducedFlash:true});
 V.worldLight(c,g);
 assert.equal(calls.length,0);
 V.settings({reducedFlash:false});
 g.environmentSceneId='light-indoors';
 V.beginFrame(g);V.worldLight(c,g);
 assert.equal(calls.length,0);
 assert(e.effective().lightning.thunderAt>e.elapsed);
});

test('Both campaign entry points apply world light after scene props and before the HUD',()=>{
 for(const game of ['game','game360']){
  const source=fs.readFileSync('dist/'+game+'.js','utf8');
  assert.match(source,/\.foreground\(ctx,game,reduced,true\)/);
  assert.match(source,/WrestlingArenaView\?\.foreground\(ctx,game\);globalThis\.UrbanEnvironmentView156\?\.worldLight\(ctx,game,reduced\);hud\(\)/);
 }
});
