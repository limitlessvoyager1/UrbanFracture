const fs=require('fs'),A=require('assert/strict'),path=require('path');
const out=path.resolve(__dirname,'../../reports538');
async function run(r){
 fs.mkdirSync(out,{recursive:true});const rows=[],sheet=r.createCanvas(1600,900),sc=sheet.getContext('2d');let tile=0;
 for(const dir of[-1,1])for(const frame of[0,6,8,13,18,22]){
  const g=new r.N.Brawler();g.selectHero('niko');Object.assign(g,{playing:true,difficulty:'normal',downtown345:true,enemies:[],props:[],items:[],pending:[],encounters222Enabled:false,encounter222:null});g.ai=g.reinforce=g.reinforceFinancial=()=>{};
  Object.defineProperty(g,'camera',{get:()=>200,set(){},configurable:true});const p=g.player;Object.assign(p,{x:500,prevX:500,y:475,prevY:475,dir,inv:0,cd:0});
  g.directionInput(dir);g.directionInput(0);g.directionInput(dir);const input=dir===1?{right:true}:{left:true};g.attackInput(true,input);g.attackInput(false,input);A.equal(p.act?.kind185,'kneeBlitz');for(let i=0;i<frame;i++)g.tick(1/60,{});
  const cv=r.createCanvas(400,300),c=cv.getContext('2d');c.fillStyle='#182738';c.fillRect(0,0,400,300);c.strokeStyle='#8e9aab';c.beginPath();c.moveTo(0,270);c.lineTo(400,270);c.stroke();
  const physical=()=>JSON.stringify({x:p.x,y:p.y,hp:p.hp,energy:p.energy,act:p.act,inv:p.inv,jump:p.jump,down:p.down,flight:p.flight,time:g.time,dir:p.dir});const before=physical(),rng=r.randomState();c.save();c.translate(200-(p.x-g.camera),270-p.y);r.fighterContext(g,c).drawActor(p);c.restore();A.equal(physical(),before,'render physical state');A.equal(r.randomState(),rng,'render RNG');
  c.fillStyle='white';c.font='14px sans-serif';c.fillText('Niko knee | '+dir+' | frame '+frame,10,20);const file='knee-'+dir+'-'+frame+'.png';fs.writeFileSync(path.join(out,file),cv.toBuffer('image/png'));sc.drawImage(cv,tile%4*400,Math.floor(tile/4)*300);tile++;rows.push({dir,frame,file,inv:p.inv,pose:p.hdPose345||null});
 }
 fs.writeFileSync(path.join(out,'knee-contact-sheet.png'),sheet.toBuffer('image/png'));fs.writeFileSync(path.join(out,'render538.json'),JSON.stringify({status:'Rendered diagnostic, not complete visual certification',scope:'Actual current Worker assets and published body router; knee snapshots in both directions. Costume remains an open repair.',rows,imageResolution:r.imageResolution538},null,2)+'\n');console.log(JSON.stringify({rendered:rows.length,report:path.join(out,'render538.json')}));
}
module.exports={run};
