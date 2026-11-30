const fs=require('fs'),s=fs.readFileSync(__dirname+'/render-worker.cjs','utf8').replace("require('./proof.cjs')","require('./primary-proof.cjs')");
require('module')._compile;
const Module=require('module'),m=new Module(__filename,module);m.filename=__filename;m.paths=module.paths;m._compile(s,__filename);
