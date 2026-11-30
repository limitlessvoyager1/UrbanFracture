(function(root){'use strict';const S=root.PolishedSprites;if(!S||root.ForestPresentation499)return;const preserve=(f,t)=>!!(f.heldWeapon248||f.act?.weapon248||f.sticky166||f.pairVisual||f.poison177?.until>t||f.act?.name==='chargeHold130'||f.act?.maulCommand175||(f.reinaImpact134&&f.reinaImpact134.owner?.act===f.reinaImpact134.action&&f.reinaImpact134.action.t<=f.reinaImpact134.at+1e-7)||(f.tornadoImpact130&&f.tornadoImpact130.action.t<=f.tornadoImpact130.at+1e-7));const previous=S.draw,active=new WeakSet(),factor=.95;function draw(c,f,time,scale){if(f?.type!=='forest'||active.has(c))return previous.apply(this,arguments);active.add(c);c.save();try{c.scale(factor,factor);if(preserve(f,time))return previous.apply(this,arguments);if(root.Forest499Defense?.enabled&&root.Forest499Defense.draw(c,f,time))return true;if(root.Forest499Getup?.enabled&&root.Forest499Getup.draw(c,f,time))return true;if(root.Forest499Recovery?.enabled&&root.Forest499Recovery.draw(c,f,time))return true;if(root.Forest499Primary?.enabled&&root.Forest499Primary.draw(c,f,time))return true;if(root.Forest499Locomotion?.enabled&&root.Forest499Locomotion.draw(c,f,time))return true;return previous.apply(this,arguments);}finally{c.restore();active.delete(c);}}S.draw=draw;root.ForestPresentation499=Object.freeze({factor,revision:'forest-presentation499-v1',bodyOnly:true});})(globalThis);






