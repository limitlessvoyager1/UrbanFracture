'use strict';
const path=require('node:path');
const preloader=path.resolve(__dirname,'contract-preload.cjs').split(path.sep).join('/');
process.env.NODE_OPTIONS=[process.env.NODE_OPTIONS||'',`--require "${preloader}"`].join(' ').trim();
require('./contract-adapter.cjs').main(process.argv[2]);
