'use strict';
// QA-only filesystem projection of the independently verified delivered source bank.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Module=require('node:module');
const root=path.resolve(__dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(__dirname,'selection.json'),'utf8'));
const sources=JSON.parse(fs.readFileSync(path.resolve(root,'../../../outputs/Release501/verified-sources.json'),'utf8'));
for(const [n,s]of Object.entries(sources))if(crypto.createHash('sha256').update(s).digest('hex')!==plan.sources[n])throw Error('Staged source mismatch: '+n);
const original=fs.readFileSync.bind(fs),exists=fs.existsSync.bind(fs),dist=path.join(root,'dist')+path.sep;
fs.readFileSync=function(file,...args){const p=typeof file==='string'?path.resolve(file):'';if(p.startsWith(dist)){const n=p.slice(dist.length).split(path.sep).join('/'),s=sources[n]??plan.entries[n];if(s!==undefined)return args[0]==='utf8'||args[0]?.encoding==='utf8'?s:Buffer.from(s);if(n.endsWith('.js'))throw Error('Module excluded from staged release: '+n);}return original(file,...args);};
fs.existsSync=function(file){const p=typeof file==='string'?path.resolve(file):'';if(p.startsWith(dist)&&p.endsWith('.js'))return sources[p.slice(dist.length).split(path.sep).join('/')]!==undefined;return exists(file);};
const runtime=path.join(root,'tools/forest499/published-runtime.cjs'),m=new Module(runtime);m.filename=runtime;m.paths=Module._nodeModulePaths(path.dirname(runtime));
let code=original(runtime,'utf8');for(const n of ['pureData','lateNative']){const regex=new RegExp('const '+n+'=(\\[[^;]+\\]);');if(!regex.test(code))throw Error('Unrecognized bounded QA factory');code=code.replace(regex,'const '+n+'=$1.filter(file=>scripts().includes(file));');}
m._compile(code,runtime);require.cache[runtime]=m;
