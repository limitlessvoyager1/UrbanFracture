/* Whole-body, separately painted phone-call frames; no paper-doll animation. */
(function(r){'use strict';const S=r.PolishedSprites,N=r.NeonCombat,old=S.draw,im=new Image();const atlas='assets/broxton366/call.webp';const ready=new Promise((yes,no)=>{im.onload=yes;im.onerror=()=>no(Error('Missing Broxton phone atlas'));im.src='assets/broxton366/call-review.webp';});S.ready=Promise.all([S.ready,ready]);
const scratch=document.createElement('canvas');scratch.width=scratch.height=256;const c=scratch.getContext('2d');
function frame(a){const f=Math.max(0,a.t*60+1e-7);if(f<21)return Math.min(6,Math.floor(f/3));if(f<45)return 7+Math.min(5,Math.floor((f-21)/4));if(f<54)return 13+Math.min(1,Math.floor((f-45)/4.5));if(f<114)return 15; if(f<126)return 16+Math.min(1,Math.floor((f-114)/6));return Math.min(23,18+Math.floor((f-126)/2.5));}
function night(g){const h=g?.environment156?.effective?.()?.hour;if(!Number.isFinite(h))return .55;return h<6||h>=20?1:h<8?(8-h)/2:h>18?(h-18)/2:0;}
function draw(ctx,f,t,k){if(f.type!=='broxton'||!f.act?.backup365)return old.call(this,ctx,f,t,k);const a=f.act,n=frame(a);c.clearRect(0,0,256,256);if(!r.BroxtonCostume?.hooded(f)||!r.BroxtonCostume.paint(c,atlas,n,0,0))c.drawImage(im,n%6*256,Math.floor(n/6)*256,256,256,0,0,256,256);if(n>=7&&n<=19){const fade=n>17?(20-n)/3:Math.min(1,(n-6)/3),alpha=(.055+.065*Math.max(0,Math.min(1,night(r.DowntownRuntime345))))*fade;c.save();c.globalCompositeOperation='source-atop';const glow=c.createRadialGradient(165,49,2,165,49,53);glow.addColorStop(0,'rgba(150,222,255,'+alpha+')');glow.addColorStop(1,'rgba(130,210,255,0)');c.fillStyle=glow;c.fillRect(110,0,100,135);c.restore();}const scale=(r.BroxtonView497?.targetHeight??152)/240,width=1.10;ctx.drawImage(scratch,-128*scale*width,-248*scale,256*scale*width,256*scale);f.phone365={frame:n,phase:a.phase365,paintedGrip:true};return true;};
// One ground-anchored presentation policy for every Broxton state, including
// action-specific owners and the independent locomotion/phone atlases.
const bodyPolicy=N.Broxton179.bodyPolicy;
S.draw=function(ctx,f,t,k){if(f.type!=='broxton')return draw(ctx,f,t,k);ctx.save();ctx.scale(bodyPolicy.size*bodyPolicy.buildWidth,bodyPolicy.size*bodyPolicy.height);try{return draw(ctx,f,t,k);}finally{ctx.restore();f.body366={...bodyPolicy};}};
function prompt(g,action,index){
 if(!g.inputDevice239?.startsWith('gamepad:'))return action==='dodge'?'Esc':String(index+1);
 const state=g.backupPad537;
 const indexOnPad=state?.actionButtons?.[action];
 if(state?.layout==='custom')return Number.isInteger(indexOnPad)&&indexOnPad>=0?'Button '+(indexOnPad+1):'Unbound';
 const labels=state?.playstation||state?.layout==='sony'
  ?{attack:'□',special:'△',jump:'×',block:'L1',counter:'R1',dodge:'○'}
  :{attack:'X',special:'Y',jump:'A',block:'LB',counter:'RB',dodge:'B'};
 return labels[action];
}
function selector(ctx,g,B){
 const left=304,top=120,width=352;
 ctx.textAlign='left';
 ctx.fillStyle='rgba(7,15,24,.96)';ctx.fillRect(left,top,width,209);
 ctx.strokeStyle='#6ce6cc';ctx.strokeRect(left+.5,top+.5,width-1,208);
 ctx.fillStyle='#6ce6cc';ctx.font='bold 15px monospace';ctx.fillText('SYNDICATE BACKUP',left+15,top+24);
 B.contacts.forEach((contact,index)=>{
  const reason=B.contactBlock(g,contact.role),y=top+52+index*26;
  ctx.font='bold 13px monospace';ctx.fillStyle=reason?'#acb4c4':'#d6f4ff';
  ctx.fillText(prompt(g,contact.action,index),left+15,y);
  ctx.fillText(B.names[contact.role]+' · '+contact.label,left+94,y);
  if(reason){ctx.font='10px monospace';ctx.fillText(reason,left+95,y+11);}
 });
 ctx.font='11px monospace';ctx.fillStyle='#b4cdde';
 ctx.fillText('Release Unique Action, then choose · '+prompt(g,'dodge')+' cancels',left+15,top+193);
}
function hud(ctx,g){
 if(g.player.type!=='broxton')return;
 const B=N.SyndicateBackup365,s=B.state(g),w=960;
 ctx.save();
 if(s.menu){selector(ctx,g,B);ctx.restore();return;}
 const sub=s.subtitles.filter(q=>q.until>g.time).at(-1),notice=s.notice?.until>g.time?s.notice.text:null;
 const call=g.player.act?.backup365?g.player.act:null,q=s.request;
 const phase=q?.status==='active'?'ACTIVE · '+Math.max(0,Math.ceil(q.deadline-g.time))+'s'
  :q?.status==='departing'?'LEAVING':q?.status==='entering'?'ARRIVING':'EN ROUTE';
 const state=q?B.names[q.role]?.toUpperCase()+' · '+phase
  :call?B.names[call.role365]?.toUpperCase()+' · CONNECTING':null;
 ctx.font='bold 13px monospace';ctx.textAlign='center';
 const rows=[notice||state,sub?sub.speaker+': '+sub.text:null].filter(Boolean);
 if(!rows.length){
  const recovering=Object.entries(s.injury376||{}).filter(([,value])=>value>0);
  if(recovering.length)rows.push(recovering.map(([role,seconds])=>B.names[role].toUpperCase()+' RECOVERING '+Math.ceil(seconds)+'s').join(' · '));
 }
 rows.forEach((text,index)=>{
  const y=443+index*31,width=Math.min(w-30,ctx.measureText(text).width+30);
  ctx.fillStyle='rgba(7,15,24,.88)';ctx.fillRect((w-width)/2,y-19,width,29);
  ctx.fillStyle='#d6f4ff';ctx.fillText(text,w/2,y,width-12);
 });
 ctx.restore();
}
r.SyndicateBackupView365={ready,frame,hud,bodyPolicy,atlas,frames:24};
})(globalThis);
