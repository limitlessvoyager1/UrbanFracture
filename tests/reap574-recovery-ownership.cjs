'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
function view(file=process.env.REAP574_BASELINE||'dist/reap574-view.js'){const sb={NeonCombat:{},Reaction571View:{images:new Map()},Reap573Data:{hero:{path:'unused-in-cache-test'}},Reap574Data:{},PolishedSprites:{ready:Promise.resolve()},Image:class{set src(v){this.onload?.();}}};vm.runInNewContext(fs.readFileSync(file,'utf8'),sb);return sb.Reap574View||sb.Reap573View;}
function actors(){const e={id:71,reapGround119:true,down:1,hp:32},p={type:'reina'},a={reap119:true,pair:{actor:p},victim:e};p.act=a;const g={player:p,enemies:[e]};return{e,p,a,g};}
test('recovery ownership survives drawActor temporary clones',()=>{const W=view(),{e,p,a,g}=actors();A.equal(W.action({...e},g),a);p.act=null;A.equal(W.action({...e},g),a);A.equal(W.action(e,g),a);e.down=0;A.equal(W.action({...e},g),null);});
test('identical ids in different games cannot share Reap ownership',()=>{const W=view(),a=actors(),b=actors();W.action({...a.e},a.g);b.p.act=null;A.equal(W.action({...b.e},b.g),null);A.equal(W.action({...a.e},a.g),a.a);});
test('a replaced enemy with the same id does not inherit the previous object cache',()=>{const W=view(),q=actors();W.action({...q.e},q.g);q.p.act=null;q.g.enemies=[{...q.e}];A.equal(W.action({...q.g.enemies[0]},q.g),null);});

