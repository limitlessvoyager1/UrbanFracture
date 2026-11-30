'use strict';
// Actual installed Nativebridge/view only. No coordinate placement, no rollout
// flag fixture, no API replacement or source approval override.
exports.run=(r,options={})=>require('./published-proof.cjs').run(r,{...options,production:true});
