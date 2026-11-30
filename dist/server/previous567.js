import base from './hitch-base566.js';
import {createGateway} from './previous545.js';
const manifest={"release":"hitch567-92e73fcd24f2e08e05af","storageRelease":"84d1034a936ee41f85ec652e","files":{"__source342-2e923e94bcd92dd7a372.lzma":{"size":395408,"type":"application/octet-stream","sha256":"2e923e94bcd92dd7a3720498ca7053f7432f04f5442d98a87e3102e6e00a49ef","storageKey":"releases/84d1034a936ee41f85ec652e/objects/2e923e94bcd92dd7a3720498ca7053f7432f04f5442d98a87e3102e6e00a49ef"},"__code342-2e923e94bcd92dd7a372.js":{"size":8157,"type":"text/javascript; charset=utf-8","sha256":"b68095dee7df94bed4a868dc2719d2fc0345d695917d2fa3876e55099e5868ef","storageKey":"releases/84d1034a936ee41f85ec652e/objects/b68095dee7df94bed4a868dc2719d2fc0345d695917d2fa3876e55099e5868ef"},"__source342-manifest.json":{"size":346,"type":"application/json; charset=utf-8","sha256":"3e471bd49f4f4e62501e402106688c2a47903eebc9a900c56c5da016a5912dcc","storageKey":"releases/84d1034a936ee41f85ec652e/objects/3e471bd49f4f4e62501e402106688c2a47903eebc9a900c56c5da016a5912dcc"},"index.html":{"size":64339,"type":"text/html; charset=utf-8","sha256":"030f0cc5d6103e8e69489928e9e5d8ca64006da6aadd3b45d7b5ff939df8b74f","storageKey":"releases/84d1034a936ee41f85ec652e/objects/030f0cc5d6103e8e69489928e9e5d8ca64006da6aadd3b45d7b5ff939df8b74f"},"assets/hitch/poses.webp":{"size":90136,"type":"image/webp","sha256":"edd2c3e6dfa46f39a7b86fdfd7ceb9e88c4972a755c6fd1cda759c962a95f9e2","storageKey":"releases/84d1034a936ee41f85ec652e/objects/edd2c3e6dfa46f39a7b86fdfd7ceb9e88c4972a755c6fd1cda759c962a95f9e2"}}},gateway=createGateway(manifest),ready='releases/'+manifest.storageRelease+'/__READY_'+manifest.release;
let active=false;
export default {async fetch(req,env){
 const url=new URL(req.url),p=url.pathname;
 if(p.startsWith('/__uf_assets567/')){
  url.pathname=p.replace('/__uf_assets567/','/__uf_assets516/');
  return gateway.fetch(new Request(url,req),{...env,UF_ASSET_WRITE_KEY:env.UF_HITCH567_WRITE_KEY});
 }
 if(req.method==='GET'||req.method==='HEAD'){
  const name=p==='/'||p==='/downtown360.html'?'index.html':p.slice(1);
  if(Object.hasOwn(manifest.files,name)){
   if(!active)active=!!await env.BUCKET?.head(ready);
   if(active){
    url.pathname='/'+name;
    return gateway.fetch(new Request(url,req),env);
   }
  }
 }
 return base.fetch(req,env);
}};
