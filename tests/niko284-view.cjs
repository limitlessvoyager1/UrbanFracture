'use strict';const fs=require('fs'),vm=require('vm'),A=require('node:assert/strict');const data=fs.readFileSync('dist/niko284-data.js','utf8'),ctx={console,Image:class{set src(s){this.path=s;this.onload()}},PolishedSprites:{ready:Promise.resolve(),hand269:()=>[1,2],draw:()=> 'native'},CombatView248:{weapon(c,kind){c.calls.push(kind)}}};vm.createContext(ctx);vm.runInContext(data,ctx);vm.runInContext(fs.readFileSync('dist/niko-view284.js','utf8'),ctx);let n=0;(async()=>{await ctx.NikoView284.ready;for(const running of[false,true])for(let i=0;i<8;i++)for(const kind of['knife','pipe']){const c=new Proxy({calls:[],drawImage(...args){this.calls.push(args)},translate(...xy){A.ok(xy.every(Number.isFinite));}},{get:(o,k)=>o[k]||(()=>{})}),f={type:'niko',walk:1,running,gaitPhase284:(i+.1)/8,heldWeapon248:{kind}};A.equal(ctx.PolishedSprites.draw(c,f,0,1),true);A.equal(f.gaitVisual284.frame,i+(running?8:0));A.deepEqual(f.weaponHand269,ctx.NikoGait284Data[i+(running?8:0)].hand);A.equal(c.calls.length,3);n+=4;}for(const field of['act','hold','heldBy','down','jump','stun','shock','flight','pairVisual','blocking']){A.equal(ctx.PolishedSprites.draw({}, {type:'niko',walk:1,[field]:true},0,1),'native');n++;}console.log('PASS284 VIEW',n,'gait frames, authored grip sockets, single body and synchronized-action exclusions');})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 await ctx.NikoView284.ready;
 const canvas={save(){},restore(){},drawImage(){}};
 const dash={kind185:'dashThrow',dashStride284:true,dashDistance284:0};
 const niko={type:'niko',act:dash};
 for(let i=0;i<8;i++){
  dash.dashDistance284=(i+.1)*15;
  A.equal(ctx.PolishedSprites.draw(canvas,niko,0,1),true);
  A.equal(niko.gaitVisual284.frame,8+i);
 }
 dash.dashStride284=false;
 A.equal(ctx.PolishedSprites.draw(canvas,niko,0,1),'native');
 console.log('PASS284 DASH VIEW: all eight running poses and native stop pose');
})().catch(e=>{console.error(e);process.exitCode=1});
