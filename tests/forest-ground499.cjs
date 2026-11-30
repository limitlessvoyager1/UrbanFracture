'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
let settlements=0;
const N={Forest125:{settle(g,v){settlements++;g.damage(v);}}};
const sb={NeonCombat:N};vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/forest-ground499.js'),'utf8'),sb);
function run(kind,damage){
 const victim={hp:20,deferredDamage97:damage,x:100,y:450,down:1.4,downTotal:1.8,downAge:.4,noBounce:true,fallFrom:100,fallTo:100,landed:true,knockSerial:3};
 if(kind==='standing'){victim.down=0;victim.downAge=0;victim.noBounce=false;}
 if(kind==='flight')victim.flight={t:.2};
 const g={enemies:[victim],kills:0,damage(v){v.hp=Math.max(0,v.hp-v.deferredDamage97);v.deferredDamage97=0;if(!v.hp){this.kills++;v.down=2;v.downTotal=2;v.downAge=0;v.noBounce=false;v.fallFrom=v.x;v.fallTo=v.x+42;v.landed=false;v.knockSerial++;}}};
 N.Forest125.settle(g,victim,1);return{g,victim};
}
{
 const {g,victim:v}=run('ground',20);assert.equal(g.kills,1);assert.equal(v.hp,0);assert.equal(v.deferredDamage97,0);assert.equal(v.downAge,.4);assert.equal(v.noBounce,true);assert.equal(v.fallTo,100);assert.equal(v.knockSerial,3);
 const living=run('ground',19);assert.equal(living.victim.hp,1);assert.equal(living.g.kills,0);
 for(const state of ['standing','flight']){const {victim}=run(state,20);assert.equal(victim.downAge,0);assert.equal(victim.noBounce,false);assert.equal(victim.knockSerial,4);}
}
assert.equal(settlements,4);
console.log('PASS forest-ground499: lethal grounded settlement retained; living, standing and flight controls unchanged. Native integration rates are a separate check.');
