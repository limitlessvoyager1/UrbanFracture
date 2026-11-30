'use strict';const fs=require('fs'),z=require('zlib');exports.json=p=>JSON.parse(fs.existsSync(p)?fs.readFileSync(p,'utf8'):z.gunzipSync(fs.readFileSync(p+'.gz')).toString('utf8'));
