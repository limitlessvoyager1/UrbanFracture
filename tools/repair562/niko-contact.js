// Height-adaptive visual footwork during the committed punch only. No Native jump,
// action duration, invulnerability, enemy scale or damage changes.
function punchChoice562(s,z){let choice=punch542Choices.get(s.action);if(choice)return choice;const impact=frontPresentation541({...s,frame:21,spin:0,turn:0,lift:0})||z;let score=Infinity;
for(const index of[1,2,3])for(let hop=0;hop<=72;hop+=2){const actor={...z.p,y:z.p.y-hop},j=punchLayout542(actor,impact.body.head,s.action.dir185,z.hs,punch542Data.frames[index],z.g.bounds),cost=j.error*1000+hop*.5+j.length*.05;if(cost<score){score=cost;choice={index,target:{...impact.body.head},origin:j.origin,hop};}}
punch542Choices.set(s.action,choice);return choice;}
function punchHop562(s){if(!punch542Image.naturalWidth||s.pose!==1||s.grounded||s.frame>=31)return 0;const z=frontPresentation541(s);if(!z)return 0;const choice=punchChoice562(s,z),u=s.frame<=21?N.clamp((s.frame-11)/10,0,1):N.clamp((31-s.frame)/10,0,1);return choice.hop*u*u*(3-2*u);}
