from pathlib import Path
p=Path('dist/legthrow-view286.js');s=p.read_text(encoding='utf-8')
s=s.replace('N.clamp(angle,-1.05,1.05)*blend','N.clamp(angle,-.85,.85)*blend')
s=s.replace("function familyDraw543(c,name,index){", "const ankleBodies543=[];\nfunction ankleArm543(hand,x,y){const u=N.clamp(1-Math.hypot(x-hand[0],y-hand[1])/24,0,1);return[x,y+3.25*u*u*(3-2*u)];}\nfunction ankleHand543(){const h=family543.niko.frames[4].hand;return[h[0],h[1]+3.25];}\nfunction familyDraw543(c,name,index){")
s=s.replace("c.imageSmoothingEnabled=true;c.drawImage(im,...q.rect,q.x,q.y,q.w,q.h);return true;}","c.imageSmoothingEnabled=true;if(name==='niko'&&index===4){let body=ankleBodies543[0];if(!body){const image=document.createElement('canvas');image.width=q.rect[2];image.height=q.rect[3];image.getContext('2d').drawImage(im,...q.rect,0,0,image.width,image.height);body=ankleBodies543[0]={image,x:q.x,y:q.y,w:q.w,h:q.h};}R.mesh(c,body,(x,y)=>ankleArm543(q.hand,x,y));}else c.drawImage(im,...q.rect,q.x,q.y,q.w,q.h);return true;}")
s=s.replace('images543.niko.naturalWidth?family543.niko.frames[4].hand:[49.5,-19.575]','images543.niko.naturalWidth?ankleHand543():[49.5,-19.575]')
s=s.replace("familyDraw543(c,'marcus',i);f.recovery543=", "c.save();if(i<6)c.scale(-1,1);familyDraw543(c,'marcus',i);c.restore();f.recovery543=",1)
s=s.replace('family543,images543,','ankleArm543,ankleHand543,family543,images543,')
p.write_text(s.rstrip()+'\n',newline='\r\n',encoding='utf-8')
p=Path('dist/game360.js');s=p.read_text(encoding='utf-8').replace("function paintFighter(c,f,t,scale) {", "function paintFighter(c,f,t,scale) {\n  if(globalThis.LegThrowView286?.recoveryBody543(c,f))return true;");p.write_text(s,newline='\r\n',encoding='utf-8')

