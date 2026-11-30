'use strict';
// Read-only current-renderer diagnostics for obsolete presentation receipts.
const fs=require('node:fs');
(async()=>{
 const {N,sb,createCanvas}=await require('../style310/load.cjs').load(393),c=createCanvas(960,600).getContext('2d'),rows=[];
 const calls=[],drawImage=c.drawImage.bind(c);c.drawImage=(...args)=>{calls.push({src:args[0].src||args[0].renderSource||'[canvas]',rect:args.slice(1,5)});return drawImage(...args);};
 const receipt=p=>Object.fromEntries(['styleRender310','attackVisual297','hitRender306','grappleRender301','render382','render383','design354','weaponHand269'].map(k=>[k,p[k]]));
 function draw(p,g){calls.length=0;c.resetTransform();c.clearRect(0,0,960,600);c.translate(450,500);sb.PolishedSprites.draw(c,p,g.time,1);}
 {
 const g=new N.Brawler();N.Mall236.start(g,5);g.ai=g.reinforce=()=>{};g.enemies=[];g.pending=[];const p=g.player,e=N.actor('cop',p.x+70,p.y);g.enemies=[e];p.inv=0;g.damage(p,9,-1,false,{attacker:e});
 for(let f=0;f<15;f++){draw(p,g);rows.push({scenario:'recoil',f,time:g.time,stun:p.stun,reaction:p.reaction274,...receipt(p)});g.tick(1/60,{});}
 }
 {
 const g=new N.Brawler();g.selectHero('reina');N.Practice282.setup(g,{id:'thug',scene284:'restaurant'});g.ai=()=>{};g.props=[];g.pending=[];g.encounters222Enabled=false;g.encounter222=null;g.reinforce=g.reinforceFinancial=()=>{};const p=g.player,e=g.enemies[0];Object.assign(p,{x:350,y:470,dir:1,inv:0,cd:0});Object.assign(e,{x:405,y:470,dir:-1,inv:0,wakeInv:0,wakeArmor:0,cd:0,activeAt:0,entry:null,entering:false});
 for(let f=0;f<100;f++){const a=p.act;if(!f||a?.reina134&&a.combo<3&&!a.queue134)g.command('attack',{});const hp=e.hp;g.tick(1/60,{});draw(p,g);if(e.hp<hp)rows.push({scenario:'combo-contact',f,time:g.time,damage:hp-e.hp,...receipt(p)});}
 }
 for(const move of ['german','reap']){
 const {g,p}=require('../grapples301/fixture.cjs').fixture(N,move,'thug');
 for(let f=0;f<100;f++){draw(p,g);if(p.grapplePose301&&(f%10===0||!p.restoredChoreography312))rows.push({scenario:move,f,time:g.time,mode:p.grapplePose301.mode,calls:[...calls],...receipt(p)});g.tick(1/60,{});}
 }
 const p=N.actor('reina',350,470);Object.assign(p,{heldWeapon248:{kind:'knife',category:'short',uses:5},walk:1,walkPhase:.5});draw(p,{time:1});rows.push({scenario:'armed-walk',...receipt(p)});p.walk=0;draw(p,{time:1});rows.push({scenario:'armed-idle',...receipt(p)});p.shock=1;draw(p,{time:1});rows.push({scenario:'shock',calls:[...calls],...receipt(p)});
 fs.writeFileSync('reports393/presentation-probe.json',JSON.stringify(rows,null,2));console.log('Wrote',rows.length,'current presentation receipts');
})().catch(e=>{console.error(e);process.exitCode=1;});
