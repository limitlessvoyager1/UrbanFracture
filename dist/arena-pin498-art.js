/* Versioned HD pin art only; load after costume data and before its image preload. */
(function(r){'use strict';
const key='assets/wrestling-arena/pin-heroes.avif',previous=r.BroxtonCostumeArt?.[key];
if(!previous||previous.path!=='assets/broxton-costumes/arena-pin.webp'||JSON.stringify(previous.frames.navy)!=='[[0,0,208,208],[-16,-16,208,208]]'||JSON.stringify(previous.frames.burgundy)!=='[[208,0,208,208],[-16,-16,208,208]]')throw Error('Arena pin498 requires the reviewed original pin registration');
const entry={path:'assets/broxton498/arena-pin-hd.webp',frames:{navy:[[0,0,1248,1248],[-16,-16,208,208]],burgundy:[[1248,0,1248,1248],[-16,-16,208,208]]}};
r.BroxtonCostumeArt[key]=entry;
r.ArenaPin498Art={revision:'arena-pin498-open-palms-v1',key,entry,previous,logicalCanvas:[208,208],sourcePixelsPerLogicalPixel:6,scope:'one arena pin pose in two costumes'};
})(globalThis);
