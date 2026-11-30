/* Source-only browser QA. Not included by the shipping entry or deployment HTML. */
(()=>{'use strict';const panel=document.createElement('aside');panel.style='position:fixed;bottom:0;left:0;right:0;z-index:20000;padding:8px;background:#081e2e;color:white;font:14px system-ui';
const start=document.createElement('button');start.textContent='QA434: test sofa, stairs and balcony with synthetic keys';const status=document.createElement('span');status.id='qa434-status';status.textContent=' Select Reina and launch REINA’S HQ / HOME first.';panel.append(start,status);document.body.append(panel);
const held=new Set();function key(k,on){if(on===held.has(k))return;if(on)held.add(k);else held.delete(k);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,bubbles:true,cancelable:true}));}
function clear(){for(const k of [...held])key(k,false);}
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));let rows=[];
function record(step){rows.push({step,time:performance.now()});status.textContent=' '+step;}
async function until(fn,limit=12000){const start=performance.now();while(!fn()){if(performance.now()-start>limit)throw Error('Timed out: '+status.textContent);await frame();}}
start.onclick=async()=>{start.disabled=true;rows=[];try{const state=HomeUI327.navigation338(),g=state.game,H=NeonCombat.Home338,p=g.player,s=g.homeNav338;if(state.mode!=='home'||p.type!=='reina')throw Error('Select Reina and open the isolated home first.');
 const hp=p.hp,energy=p.defense;async function go(x,y,run=false){const start=performance.now();while(Math.hypot(x-p.x,y-p.y)>4){if(performance.now()-start>20000)throw Error('Unreachable '+x+','+y+' at '+p.x+','+p.y+' '+s.blocked);key('Shift',run);key('a',p.x>x+2);key('d',p.x<x-2);key('w',p.y>y+2);key('s',p.y<y-2);await frame();}clear();await frame();}
 async function press(k){key(k,true);await frame();key(k,false);await frame();}
 record('Walking to the front door');await go(1400,760,true);await go(1400,635);await press('e');await until(()=>s.area==='interior'&&!s.portal);
 record('Walking to the sofa');await go(2440,1015);await go(900,1015,true);await go(900,925);await press('e');await until(()=>!!s.interaction339);await press('Enter');await until(()=>s.seat339?.phase==='seated');record('Sofa seated');await frame();await press('Enter');await until(()=>!s.seat339);await press('Escape');await until(()=>!s.interaction339);
 record('Climbing both stair flights');await go(900,1015);await go(2670,1015,true);key('w',true);await until(()=>s.floor===1);clear();await go(2555,460);await go(2555,421);await press('e');await until(()=>s.area==='balcony');
 record('Walking on the balcony floor');await go(720,735,true);await press('e');await until(()=>s.chair434?.phase==='seated');record('Lounge fully reclined');await press('e');await until(()=>!s.chair434);record('Standing from chair');await go(116,735,true);await go(116,716);await press('e');await until(()=>s.area==='interior');
 if(p.hp!==hp||p.defense!==energy)throw Error('Unexpected resource change');record('PASS: sofa, stairs, balcony, lounge, return; resources unchanged. Synthetic input only.');panel.dataset.result='passed';panel.dataset.receipt=JSON.stringify(rows);
 }catch(e){record('FAIL: '+e.message);panel.dataset.result='failed';}finally{clear();start.disabled=false;}};
})();
