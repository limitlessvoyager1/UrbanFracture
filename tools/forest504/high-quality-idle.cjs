'use strict';
// Optional candidate integration seam: ONLY the existing modern Forest idle draw.
const installed=new WeakMap();
function install(root){const owner=root.ForestDowntownArt;if(!owner?.idle)throw Error('Modern Forest idle owner missing');if(installed.has(owner))return installed.get(owner).restore;const old=owner.idle;function idle(c,kind){if(kind!=='forest')return old.apply(this,arguments);c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';return old.apply(this,arguments);}finally{c.restore();}}owner.idle=idle;const restore=()=>{if(owner.idle===idle)owner.idle=old;installed.delete(owner);};installed.set(owner,{restore});return restore;}
module.exports={install};
