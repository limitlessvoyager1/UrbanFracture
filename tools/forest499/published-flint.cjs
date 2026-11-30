'use strict';
const crypto=require('node:crypto');
const SHA='788190310a13975ea3a77842595625b8a0edbfda1d0ed63796bc81ee5debeb43';
function factor(source){
 if(crypto.createHash('sha256').update(source).digest('hex')!==SHA)throw Error('Published Flint351 source SHA differs from reviewed factor');
 const lines=source.toString().replace(/\r\n/g,'\n').split('\n');
 if(!lines[42].startsWith('const S=r.PolishedSprites,draw=S.draw')||!lines[56].startsWith('const armedImage=new Image()')||lines[63]!=='};'||lines[73]!=='})(globalThis);')throw Error('Published Flint351 factor anchors changed');
 const render=[...lines.slice(42,44),...lines.slice(56,64)].join('\n');
 const native=[...lines.slice(0,42),'function installPublishedRender499(){',render,'}',...lines.slice(44,56),...lines.slice(64,73),'N.Flint351.installPublishedRender499=installPublishedRender499;',lines[73]].join('\n');
 return{native,render,sourceSHA256:SHA,nativeRanges:[[1,42],[45,56],[65,74]],renderRanges:[[43,44],[57,64]]};
}
module.exports={factor,SHA};
