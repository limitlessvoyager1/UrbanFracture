/* Hitch body calibration only; shared Native scale, attacks and ownership are unchanged. */
(function(r){'use strict';
const factor=153/182;
function scaled(draw){return function(c,e,...args){if(!e?.hitch)return draw.call(this,c,e,...args);c.save();try{c.scale(factor,factor);return draw.call(this,c,e,...args);}finally{c.restore();}};}
// Reaction571's final wrapper includes572 gait and pair-waist registration.
// Scaling about its resulting local origin preserves its sole or paired joint.
r.Reaction571View.hitch=scaled(r.Reaction571View.hitch);
r.HitchView.draw=scaled(r.HitchView.draw);
r.ReinaHitch588={factor,standingHeight:153,previousStandingHeight:182};
})(globalThis);
