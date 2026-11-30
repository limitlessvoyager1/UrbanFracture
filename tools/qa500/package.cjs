'use strict';
// Explicit package directory override; CI can use its artifact directory, default out.
const cp=require('node:child_process'),path=require('node:path');const root=path.resolve(__dirname,'../..'),directory=path.resolve(process.env.REPAIR500_PACKAGE||path.join(root,'out'));cp.execFileSync(process.env.PYTHON||'python',['tools/repair500/verify-package.py',directory],{cwd:root,stdio:'inherit'});
