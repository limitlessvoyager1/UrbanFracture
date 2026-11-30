/* Registration references only: current354+ artwork remains the displayed body.
   Original RGB atlases remain archived in dist/assets/sprites and Git history. */
(function(root){'use strict';
const pairs=[
 [root.NeonSpriteData?.reina,'assets/sprites/reina-v1.webp','assets/registration502/reina-base-alpha.webp'],
 [root.NeonWalkData?.reina,'assets/sprites/reina-walk-v1.webp','assets/registration502/reina-walk-alpha.webp']
];
for(const [definition,original,registration]of pairs){
 if(!definition||definition.src!==original)throw Error('Registration502 prerequisite changed: '+original);
 definition.src=registration;
}
root.ReinaRegistration502=Object.freeze({revision:'alpha-registration502-v1',displayedArtworkChanged:false,legacyRGBComparisonSupported:false});
})(globalThis);
