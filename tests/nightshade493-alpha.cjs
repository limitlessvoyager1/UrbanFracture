'use strict';
const A=require('node:assert/strict'),clean=require('../tools/nightshade487/alpha.cjs'),pixels={width:32,height:32,data:new Uint8ClampedArray(32*32*4)};
const put=(x,y,c)=>pixels.data.set(c,(y*32+x)*4),alpha=(x,y)=>pixels.data[(y*32+x)*4+3];
for(let y=1;y<6;y++)for(let x=1;x<6;x++)put(x,y,[110,108,112,210]);
for(let y=10;y<=22;y++)for(let x=10;x<=22;x++)put(x,y,x===10||x===22||y===10||y===22?[10,10,14,255]:[112,119,126,255]);
put(27,27,[200,25,120,255]);put(28,27,[120,35,20,255]);put(29,27,[180,90,55,255]);put(30,27,[255,0,0,1]);
clean(pixels);A.equal(alpha(3,3),0,'background-connected gray matte is removed');A.equal(alpha(16,16),255,'ink-enclosed gray weapon metal is retained');A.equal(alpha(27,27),255,'magenta trim is retained');A.equal(alpha(28,27),255,'warm hair is retained');A.equal(alpha(29,27),255,'skin is retained');A.equal(alpha(30,27),0,'low-alpha fringe is removed');console.log('PASS493 matte removal preserves weapon metal, magenta trim, warm hair and skin');
