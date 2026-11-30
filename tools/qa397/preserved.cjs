'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const A = require('node:assert/strict');
const parent = require('../qa396/preserved.cjs');
const receipt = require('./sources.json');
const root = path.resolve(__dirname,'../..');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function verify(file, read = fs.readFileSync) {
  if (!Object.hasOwn(receipt.files,file)) return parent.verify(file,read);
  A.equal(hash(read(path.join(root,file))),receipt.files[file],
    'Gameplay changed outside the declared FeastFleet 397 source: '+file);
  return true;
}

function fromBefore(file) {
  verify(file);
  A.ok(Object.hasOwn(receipt.files,file),'No FeastFleet source delta: '+file);
  return execFileSync('git',['show',receipt.base+':'+file],{cwd:root,maxBuffer:16e6});
}

module.exports = {verify,fromBefore,ref:parent.ref,files:{...parent.files,...receipt.files}};
