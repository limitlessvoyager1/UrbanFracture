from pathlib import Path
import json
p=Path('dist/enemy-feedback-view497.js');s=p.read_text(encoding='utf-8');assert 'const kevin544Data=' not in s
data=json.loads(Path('source-art/repair544/import.json').read_text())
block='''
// Authored realistic Kevin families544; all clocks, weapon ownership and AI remain Native.
const kevin544Data=DATA,kevin544Images={},ready544=Promise.all(Object.entries(kevin544Data).map(([key,d])=>new Promise(done=>{const im=kevin544Images[key]=new Image();im.onload=()=>done(true);im.onerror=()=>done(false);im.src=d.src;})));S.ready=Promise.all([S.ready,ready544]);
function kevinEligible544(f){return !!(f?.type==='knifeThug'&&!f.npcIdentity&&!f.aidan204&&!f.aidanVariant221&&!f.labWorker166&&!f.scientist166&&!f.ethan166&&!f.nora166&&!f.prisonGuard224&&!f.casinoSecurity192&&!f.sterlingGuard152&&!N.Workers233?.is(f));}
function paintKevin544(c,f,family,index,time=0){const im=kevin544Images[family],q=kevin544Data[family]?.frames[index];if(!q||!im?.naturalWidth)return false;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,...q.rect,q.x,q.y,q.w,q.h);if(q.hand&&f.weapon==='knife'&&!f.heldWeapon248&&r.CombatView248){c.save();c.translate(...q.hand);r.CombatView248.weapon(c,'knife',.2,false,time);c.restore();}c.restore();f.realistic544={identity:'Kevin',family,index,source:kevin544Data[family].src,weapon:f.weapon||null};return true;}
function kevinState544(f,time){if(!kevinEligible544(f)||f.heldBy||f.hold||f.pairVisual||f.grappleSession119?.active||f.forestLock125||f.leg286||f.reverse285||f.niko283||f.legGround286||f.reverseGround285||f.nikoGround283||f.poolState193||f.pitFall202||f.dormant||f.fleeing)return null;
 if(f.flight)return{family:'reaction',index:f.flight.t<f.flight.total*.5?2:3};
 if(f.down||f.hp<=0){if(f.hookGround275||f.nightshadeProne262)return null;const left=f.down??0;if(f.hp<=0||left>.6)return{family:'reaction',index:4};return{family:'reaction',index:left>.4?5:left>.16?6:7};}
 if(f.stun||f.shock)return{family:'reaction',index:1};
 if(f.blocking||f.guarding||f.jump||f.act?.name==='knifeThrow')return null;
 const a=f.act;if(a?.street209&&a.name==='knife'&&f.weapon==='knife')return{family:'combat',index:r.EnemyView281.attackFrame(a)};
 if(a?.kevinRetreatProgress!==undefined)return{family:'walk',index:7-Math.min(7,Math.floor(a.kevinRetreatProgress*8))};
 if(f.walk&&(!a||a.step209))return{family:'walk',index:Math.floor((((f.walkPhase||0)%1)+1)%1*8)};
 if(a)return null;if(f.injuries185?.arm?.until>time||f.injuries185?.leg?.until>time)return null;return{family:'combat',index:0};}
function kevinDraw544(c,f,time){const state=kevinState544(f,time);return state?paintKevin544(c,f,state.family,state.index,time):false;}
'''.replace('DATA',json.dumps(data,separators=(',',':')))
s=s.replace('S.draw=function(c,f,t,k){\n delete f.canonicalBody539;',block+'\nS.draw=function(c,f,t,k){\n delete f.canonicalBody539;')
assert 'const kevin544Data=' in s
s=s.replace('()=>r.LegThrowView286?.recoveryBody543(c,injured||f)||','()=>kevinDraw544(c,injured||f,t)||r.LegThrowView286?.recoveryBody543(c,injured||f)||')
s=s.replace('r.EnemyFeedbackView497={','r.EnemyFeedbackView497={kevin544Data,kevin544Images,ready544,kevinEligible544,paintKevin544,kevinState544,')
# The earlier541 provider must not turn the red-shirt Aidan variants green.
s=s.replace("f.type==='knifeThug'&&!f.npcIdentity&&!f.labWorker166", "f.type==='knifeThug'&&!f.npcIdentity&&!f.aidan204&&!f.aidanVariant221&&!f.sterlingGuard152&&!f.labWorker166")
p.write_text(s,encoding='utf-8',newline='\r\n')
