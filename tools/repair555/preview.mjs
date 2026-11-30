import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const root=process.cwd(),assets=JSON.parse(fs.readFileSync('source-art/repair538/assets.json')).assets,overlay=JSON.parse(fs.readFileSync('dist/server/rival545-files.js','utf8').slice(15).trim().replace(/;$/,''));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.avif':'image/avif','.svg':'image/svg+xml','.lzma':'application/octet-stream'};
http.createServer((req,res)=>{const n=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).slice(1)||'index.html';if(n.split('/').includes('..')){res.writeHead(400).end();return;}let b;
 for(const f of [assets[n]?.file,'release555/objects/'+n,'release516/site/'+n,'artwork/'+n,'dist/'+n].filter(Boolean)){const p=path.resolve(root,f);if(p.startsWith(root+path.sep)&&fs.existsSync(p)&&fs.statSync(p).isFile()){b=fs.readFileSync(p);break;}}
 if(!b&&overlay[n])b=Buffer.from(overlay[n][2],'base64');if(!b){res.writeHead(404).end('Missing '+n);return;}res.writeHead(200,{'Content-Type':mime[path.extname(n)]||'application/octet-stream','Cache-Control':'no-store'});res.end(b);
}).listen(8099,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:8099/'));
