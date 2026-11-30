/* Presentation-only identity calibration. Native fighterScale is unchanged. */
(function(r){'use strict';const world=r.NightshadeWorld348;if(!world||r.HeroSize562)throw Error('Hero562 scale installation prerequisite');const factors=Object.freeze({broxton:1,orion:1.10,forest:.95,jack:.85,niko:.86}),factor=f=>factors[f?.type]??1,previous=world.visualFighterScale;
world.visualFighterScale=function(f,g){return previous(f,g)*factor(f);};
r.HeroSize562=Object.freeze({revision:'hero-size562-v1',factors,factor,previous,scope:'One proportional visual factor per identity, rooted at existing drawActor ground/air/paired anchors. Native geometry, damage, timing and admission unchanged. Composite paired artwork requires separate certification.'});
})(globalThis);
