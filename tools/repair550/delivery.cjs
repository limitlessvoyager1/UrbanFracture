'use strict';
const crypto=require('crypto'),fs=require('fs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function normalizeCF(s){return s.replace(/r:'[0-9a-f]+'/g,"r:'RAY'").replace(/t:'[A-Za-z0-9+/=]+'/g,"t:'TIME'").replace(/\?ray=[0-9a-f]+/g,'?ray=RAY');}
function verify(body,item,template){
 body=Buffer.from(body);if(sha(body)===item.sha256)return{exact:true,platformInsertion:false};
 if(!item.type.startsWith('text/html'))throw Error('Delivered non-HTML bytes differ');
 const html=body.toString('utf8'),blocks=[...html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)].filter(x=>x[0].includes('__CF$cv$params'));
 if(blocks.length!==1||normalizeCF(blocks[0][0])!==template)throw Error('Unexpected HTML mutation');
 const stripped=html.slice(0,blocks[0].index)+html.slice(blocks[0].index+blocks[0][0].length);
 if(sha(Buffer.from(stripped))!==item.sha256)throw Error('Game HTML changed beyond platform insertion');
 return{exact:false,platformInsertion:true,gamePayloadExact:true};
}
module.exports={verify,normalizeCF,sha};
