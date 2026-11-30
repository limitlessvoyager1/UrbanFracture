const fs=require('fs'),A=require('assert/strict');
exports.run=async function(r){
 const rows=[];fs.mkdirSync('reports560/audit',{recursive:true});
 for(const hz of[30,60,120])for(const dir of[-1,1]){
  const g=new r.N.Brawler();g.selectHero('forest');Object.assign(g,{playing:true,downtown345:true,enemies:[],pending:[],props:[],items:[],encounters222Enabled:false,encounter222:null});
  g.ai=g.reinforce=g.reinforceFinancial=g.tryGrab=()=>{};
  const p=g.player,v=r.N.actor('thug',500+dir*110,475);Object.assign(p,{x:500,y:475,dir,cd:0,inv:9999});Object.assign(v,{activeAt:0,hp:1000,maxHp:1000,inv:0,wakeInv:0,cd:999});g.enemies=[v];r.N.Forest125.makeDog(g);
  for(let stage=1;stage<=6;stage++){
   while(p.cd>0)g.tick(1/hz,{});g.command('attack',{});const a=p.act;A.equal(a?.stage125,stage,'native combo stage');
   const seen=new Set();let boltRecorded=false;
   for(let n=0;p.act===a&&n<hz*2;n++){
    g.tick(1/hz,{});r.sb.DowntownRuntime345=g;
    if(stage>=4&&p.forestPose125?.sheet==='motion'){
     const index=p.forestPose125.index;
     if(!seen.has(index)){
      seen.add(index);const cv=r.createCanvas(460,380),c=cv.getContext('2d'),fc=r.fighterContext(g,c),before=JSON.stringify([p.x,p.y,p.hp,a.t,g.time,v.hp]),rng=r.randomState();
      c.translate(220-(p.x-g.camera),350-p.y);fc.drawActor(p);
      A.equal(JSON.stringify([p.x,p.y,p.hp,a.t,g.time,v.hp]),before);A.equal(r.randomState(),rng);
      c.resetTransform();const k=r.sb.NightshadeWorld348.visualFighterScale(p,g)*r.sb.ForestPresentation499.factor;
      const target=[220+dir*110,350-130];c.strokeStyle='#ffcc00';c.beginPath();c.moveTo(target[0]-6,target[1]);c.lineTo(target[0]+6,target[1]);c.moveTo(target[0],target[1]-6);c.lineTo(target[0],target[1]+6);c.stroke();
      c.globalCompositeOperation='destination-over';c.fillStyle='#26333f';c.fillRect(0,0,460,380);
      const file=`reports560/audit/forest-${hz}-${dir}-${stage}-${index}.png`;fs.writeFileSync(file,cv.toBuffer('image/png'));
      rows.push({hz,dir,stage,index,scale:k,muzzleWorld:[dir*110,-130],muzzleLocal:[110/k,-130/k],file});
     }
     const b=g.forestBolts125?.find(b=>b.action169===a);
     if(b&&!boltRecorded){boltRecorded=true;rows.push({hz,dir,stage,bolt:{offsetX:(b.prevX-a.fromX)*dir,ground:b.y,z:b.z,damage:b.damage,push:b.push,speed:b.speed,maxRange:b.maxRange}});}
    }
   }A.notEqual(p.act,a,'action resolves');
  }
 }
 fs.writeFileSync('reports560/audit/crossbow.json',JSON.stringify({rows,source:r.renderMetadata.published,fullCertification:false},null,2)+'\n');console.log('PASS560 native six-stage crossbow audit, both facings,30/60/120Hz; actual drawActor and unchanged state/RNG');
};
