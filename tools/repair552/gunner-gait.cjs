const fs=require('fs'),A=require('assert/strict'),p='dist/gunner505-view.js';let s=fs.readFileSync(p,'utf8');A(!s.includes('function dogLocomotion552'));
const block=`
function dogLocomotion552(c,g,f){
 if(!api.enabled||!api.sourceVerified||f!==g?.gunner125||f.type!=='gunner125'||f.z||f.down||f.flight||f.ack175||!f.walk||!['walk','run','return','follow'].includes(f.state)||['Stunned','Recovering','Threatened'].includes(f.ai126?.state))return false;
 const list=D.gait.frames,k=D.gait.scale,phase=Number.isFinite(f.phase)?((f.phase%1)+1)%1:0,q=list[Math.floor(phase*list.length)],im=images[q.path];if(!q.sourceBound||!im?.naturalWidth)return false;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,-q.anchor[0]*k,-q.anchor[1]*k,q.width*k,q.height*k);c.restore();return true;
}
api.dogLocomotion552=dogLocomotion552;
`;
s=s.replace('const pending=new Map();',block+'\nconst pending=new Map();');s=s.replace('if(g&&api.draw(c,g,f,t))return true;return previous.apply(this,arguments);','if(g&&(api.draw(c,g,f,t)||dogLocomotion552(c,g,f)))return true;return previous.apply(this,arguments);');fs.writeFileSync(p,s);console.log('Registered505 gait now covers actual normal follow/walk/run/return; mandatory companion states retain their owners');
