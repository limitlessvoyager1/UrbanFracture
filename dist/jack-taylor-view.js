(function (root) {
  'use strict';
  const N=root.NeonCombat, art=root.JackTaylorArt;
  const atlas=(globalThis.UFStartupArtwork?.createImage() ?? new Image()), face=(globalThis.UFStartupArtwork?.createImage() ?? new Image());
  const ready=Promise.all([atlas,face].map((image,index)=>new Promise(resolve=>{
    image.onload=()=>resolve(true);
    image.onerror=()=>resolve(false);
    image.src=index?'jack-taylor-portrait.webp':'jack-taylor-atlas.webp';
  })));
  const poses={
    armor:[[0,'guard'],[11,'overhead'],[22,'idle']],
    shield:[[0,'guard'],[16,'idle']],
    phantomShift:[[0,'guard'],[2,'runA'],[8,'runC'],[13,'dash'],[18,'guard']],
    protocolSword:[[0,'guard'],[4,'slash'],[9,'guard'],[11,'cross'],[16,'guard'],[18,'dash'],[25,'idle']],
    blitz:[[0,'runB'],[8,'kick'],[13,'spin'],[22,'crouch'],[32,'idle']],
    dash:[[0,'guard'],[6,'dash'],[28,'slash'],[36,'idle']],
    burst:[[0,'guard'],[8,'overhead'],[20,'smash'],[38,'crouch'],[47,'idle']],
    shock:[[0,'grip'],[10,'lift'],[21,'punch'],[25,'lift'],[32,'cross'],[36,'lift'],[43,'punch'],[47,'lift'],
      [54,'cross'],[58,'lift'],[65,'punch'],[69,'lift'],[82,'cross'],[90,'idle']],
    suplex:[[0,'grip'],[10,'lift'],[20,'suplex'],[34,'roll'],[43,'crouch'],[57,'idle']],
    knife:[[0,'grip'],[10,'slash'],[23,'crouch'],[32,'stab'],[38,'crouch'],[42,'stab'],[48,'crouch'],
      [52,'stab'],[58,'crouch'],[63,'stab'],[71,'crouch'],[78,'idle']],
    vault:[[0,'grip'],[9,'vault'],[19,'flip'],[28,'dive'],[37,'smash'],[47,'crouch'],[55,'idle']],
    bolts:[[0,'grip'],[11,'suplex'],[21,'roll'],[33,'wrist'],[66,'crouch'],[75,'idle']],
    heel:[[0,'grip'],[10,'overhead'],[32,'dive'],[43,'smash'],[55,'vault'],[62,'flip'],[72,'heel'],[80,'crouch'],[95,'idle']],
    arm:[[0,'grip'],[10,'slash'],[25,'grip'],[41,'slash'],[49,'idle']],
    leg:[[0,'grip'],[12,'slash'],[25,'grip'],[42,'slash'],[51,'idle']],
    steal:[[0,'grip'],[13,'punch'],[21,'guard']],
    dropkick:[[0,'vault'],[4,'dropkick'],[21,'crouch']],
    airSword:[[0,'vault'],[4,'dive'],[14,'slash'],[22,'crouch']],
    dive:[[0,'vault'],[4,'dive'],[22,'crouch']]
  };
  function sprite(c,name,bob=0){
    const [x,y,w,h,ax,ay]=art[name];
    c.drawImage(atlas,x,y,w,h,-ax,-ay+bob,w,h);
  }
  function gait(f){
    if(f.running)return ['runA','runC','runB','runC'][Math.floor((f.runPhase||0)*4)%4];
    return ['walkA','idle','walkB','idle'][Math.floor((f.walkPhase||0)*4)%4];
  }
  function pose(f){
    const a=f.act, frame=(a?.t||0)*60;
    if(f.flight)return 'vault';
    if(f.down || f.hp<=0)return f.downAge>.95&&f.hp>0?'crouch':'down';
    if(a?.weapon248){
      if(a.weapon248==='pickup')return frame<20?'crouch':'guard';
      if(a.weapon248==='throw')return frame<11?'guard':frame<22?'slash':'idle';
      return N.JackTaylor.weaponPose(a);
    }
    if(a?.jack==='combo'){
      const d=N.JackTaylor.combo[a.index];
      return frame<d.frame-3?'guard':frame<d.frame+7?d.pose:'idle';
    }
    if(a?.jack)return poses[a.jack]?.findLast(([at])=>frame>=at)?.[1]||'idle';
    if(a?.name==='chargeHold130'||f.blocking||f.jackCounter)return 'guard';
    if(a?.grip124&&f.gripPose124?.phase==='PIVOT STEP')return f.gripPose124.stepFrame<3?'walkA':'walkB';
    if(f.hold||a?.name==='grabStart')return 'grip';
    if(a?.name==='roll')return 'flip';
    if(f.jump)return 'vault';
    if(f.stun>0)return 'guard';
    return f.walk?gait(f):'idle';
  }
  function projection(c,x,y,angle,length,wide=2) {
    const gradient=c.createLinearGradient(0,0,length,0);
    gradient.addColorStop(0,'#effdff');
    gradient.addColorStop(.55,'#7deaff');
    gradient.addColorStop(1,'#2873ff');
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.strokeStyle=gradient;
    c.lineWidth=wide;
    c.shadowColor='#328aff';
    c.shadowBlur=12;
    c.beginPath();
    c.moveTo(0,0);
    c.quadraticCurveTo(length*.7,wide,length,-2);
    c.stroke();
    c.restore();
  }
  function shield(c,f,n) {
    const a=f.act, frame=a.t*60;
    if(frame<2||frame>20)return;
    const x=art[n][6]+17, y=art[n][7]+12;
    c.save();
    c.globalAlpha=Math.min(1,(frame-2)/4,(20-frame)/4);
    c.translate(x,y);
    c.scale(.64,1);
    c.shadowColor='#18aeff';
    c.shadowBlur=a.deflected?20:11;
    c.fillStyle=a.deflected?'#4ee3ffad':'#269cff55';
    c.strokeStyle='#8deaff';
    c.lineWidth=2;
    c.beginPath();
    for(let i=0;i<6;i++){
      const t=(i+.5)*Math.PI/3;
      c.lineTo(37*Math.cos(t),43*Math.sin(t));
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  function draw(c,f,t) {
    if(!atlas.naturalWidth)return false;
    const n=pose(f),a=f.act,frame=(a?.t||0)*60;
    const x=art[n][6], y=art[n][7];
    c.save();
    if(a?.grip124&&f.gripPose124?.turn>=.5)c.scale(-1,1);
    c.imageSmoothingEnabled=true;
    const protocolColor=root.JackProtocolView?.aura(c,f,t);
    if(protocolColor||f.jackArmorUntil>t){
      c.shadowColor=protocolColor||'#ffc160';
      c.shadowBlur=protocolColor?14:8;
    }
    if(a?.jack==='combo'&&n==='spin' || a?.jack==='blitz'&&n==='spin'){
      c.strokeStyle='#b5cbe14d';
      c.lineWidth=2;
      c.beginPath();c.ellipse(27,-98,67,17,-.40,-1,1.40);c.stroke();
    }
    sprite(c,n,a?.jack==='shock'&&n==='lift'?Math.sin(frame*.55)*1.2:0);
    c.shadowBlur=0;
    const w=a?.weaponInfo248||f.heldWeapon248;
    if(w&&!(a?.weapon248==='throw'&&a.thrown248)&&!a?.jack&&(!f.down||a?.weapon248==='pickup')&&!f.hold){
      const rig=a?.weapon248==='attack'?N.Weapons248.rig(f,a):null;
      if(rig?.chain294){
        c.strokeStyle='#aeb8c6';c.lineWidth=3.5;
        c.setLineDash([4,2]);
        c.beginPath();
        for(const [i,[px,py]] of rig.points294.entries()){if(i)c.lineTo(px,py);else c.moveTo(px,py);}
        c.stroke();
        c.setLineDash([]);
      }else{
        c.save();
        c.translate(x,y);
        root.CombatView248?.weapon(c,w.kind,rig?.angle??(n==='runA'||n==='runB'?-.55:-.85),false,t);
        c.restore();
      }
    }
    if(!a?.jack){c.restore();return true;}
    if(a.jack==='shield')shield(c,f,n);
    if(a.jack==='protocolSword'&&['slash','cross','dash'].includes(n)){
      projection(c,x,y,n==='cross'?-.58:n==='dash'?.08:.54,68,4);
    }
    if(a.jack==='airSword'&&frame>=4&&frame<21)projection(c,x,y,.81,55,4);
    if(a.jack==='dash'&&frame>=6&&frame<34)projection(c,x,y,.04,78,4);
    if(a.jack==='knife'&&n==='stab')projection(c,x,y,.74,27,3);
    if(a.jack==='bolts'&&n==='wrist'){
      projection(c,x,y,-.32,25,3);
      c.save();c.translate(x+11,y-4);c.rotate(-.32);
      c.strokeStyle='#83e7ff';c.lineWidth=2;
      c.beginPath();c.moveTo(14,-13);c.quadraticCurveTo(3,0,14,13);c.stroke();
      c.restore();
    }
    if(a.jack==='shock'&&frame>=15&&frame<85){
      const angle=Math.sin(frame*.8)*.55;
      projection(c,x-12,y+6,angle,38,2.5);
      projection(c,x-17,y+12,-angle,30,1.5);
    }
    c.restore();
    return true;
  }
  function effects(c,g,reduced) {
    c.save();
    for(const fx of g.effects){
      if(fx.kind!=='jackVfx'||fx.zone!==g.zone)continue;
      const u=1-fx.life/fx.total, x=fx.x-g.camera, y=fx.y, r=fx.radius;
      c.save();
      c.globalAlpha=(1-u)*.95;
      if(fx.name==='bolt'){
        const px=x+(fx.targetX-fx.x)*Math.min(1,u*4);
        const py=y+(fx.targetY-y)*Math.min(1,u*4);
        projection(c,px,py,Math.atan2(fx.targetY-y,fx.targetX-fx.x),36,3);
      }else{
        for(let j=0;j<(reduced?5:13);j++){
          const angle=Math.PI*2*j/(reduced?5:13);
          const dist=r*(.17+u*.9)*(j%3===0?.72:1);
          const dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist*(fx.name==='burst'?.40:.86);
          c.shadowBlur=reduced?0:11;c.shadowColor='#2570ff';
          c.strokeStyle=j%2?'#aef4ff':'#459cff';
          c.lineWidth=j%3?2:3.5;
          c.beginPath();c.moveTo(x+dx*.14,y+dy*.14);
          c.lineTo(x+dx*.52+Math.sin(angle*8)*9,y+dy*.42-8);
          c.lineTo(x+dx*.68,y+dy*.61+7);
          c.lineTo(x+dx,y+dy);
          c.stroke();
        }
      }
      c.restore();
    }
    c.restore();
  }
  function portrait(c,x,y,size){
    if(face.naturalWidth)c.drawImage(face,x,y,size,size);
  }
  ready.then(()=>{
    const preview=root.document?.getElementById('heroPreview-jack');
    if(!preview||!atlas.naturalWidth)return;
    const c=preview.getContext('2d');
    c.save();
    c.translate(44,110);
    c.scale(.67,.67);
    sprite(c,'idle');
    c.restore();
  });
  root.JackTaylorView={draw,pose,portrait,effects,ready};
})(globalThis);
