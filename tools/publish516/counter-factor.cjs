'use strict';
const fs=require('node:fs'),p=require('node:path'),A=require('node:assert/strict');
exports.parts=()=>{const s=fs.readFileSync(p.resolve(__dirname,'../../dist/counter-ready499.js'),'utf8'),marker=" if(!S||typeof root.Image!=='function')return;",at=s.indexOf(marker);A(at>0&&s.indexOf(marker,at+1)<0,'one exact mixed-module boundary');A(s.slice(0,at).includes('P.damage=function('));return{native:s.slice(0,at)+'\n})(globalThis);',render:"(function(root){'use strict';const N=root.NeonCombat,K=N.Counter248,S=root.PolishedSprites;\n"+s.slice(at)};};
