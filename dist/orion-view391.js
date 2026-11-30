/* Scoped new Orion body frames; enemies retain their own native identity. */
(function(r){'use strict';const S=r.PolishedSprites,N=r.NeonCombat,D=r.Orion391Data,pre=S.draw,im=new Image();const ready=new Promise((yes,no)=>{im.onload=yes;im.onerror=()=>no(Error('Missing Orion multi-slam atlas'));im.src=D.src;});S.ready=Promise.all([S.ready,ready]);
S.draw=function(c,p,t,...args){const a=p.act;if(p.type!=='orion'||a?.kind205!=='robo'||!a.orion228||a.cleaned205||p.down||p.stun||p.shock||p.heldBy)return pre(c,p,t,...args);const n=N.Orion391.index(a.t*60),fr=D.frames[n],k=D.scale;c.save();c.scale(p.dir,1);if(a.dir205<0)c.scale(-1,1);c.imageSmoothingEnabled=true;try{c.drawImage(im,...fr.rect,-fr.ax*k,-fr.ay*k,fr.rect[2]*k,fr.rect[3]*k);p.render391={frame:n,source:D.src,hand:fr.hand,scale:k};return true;}finally{c.restore();}};
r.OrionView391={ready};
})(globalThis);
