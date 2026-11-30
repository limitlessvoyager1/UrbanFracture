/* Pure registration of the existing modern HD full-body recoil frame, by actual actor type. */
(function(r){'use strict';
const sourceNecks={thug:[46,36],knifeThug:[50,39],enforcer:[48,32],biker:[47,38],cop:[61,44],flint:[46,37],sato:[55,42],akari:[58,43],bouncer:[61,36],boss:[58,39]};
const rows={
 thug:['marcus-kevin',10,[928,216,142,196],71,193,.6439024390243903],
 knifeThug:['marcus-kevin',28,[928,864,155,199],77.5,196,.6439024390243903],
 enforcer:['bruno-frankie',10,[896,216,148,195],74,192,.725],
 biker:['bruno-frankie',28,[896,864,159,204],79.5,201,.6536585365853659],
 cop:['carmen-flint',10,[928,232,172,207],86,204,.589041095890411],
 flint:['carmen-flint',28,[928,928,157,196],78.5,193,.7037037037037037],
 sato:['saito-akari',10,[896,216,178,188],89,185,.6502463054187192],
 akari:['saito-akari',28,[896,864,175,184],87.5,181,.6195121951219512],
 bouncer:['brick-jackal',10,[896,216,155,206],77.5,203,.7095238095238096],
 boss:['brick-jackal',28,[896,864,139,198],69.5,195,.6903553299492385]
};
const actors={};for(const [type,[sheet,index,rect,ax,ay,scale]]of Object.entries(rows)){const sourceNeck=Object.freeze(sourceNecks[type]);actors[type]=Object.freeze({type,sheet,index,src:'assets/downtown345/'+sheet+'.webp',rect:Object.freeze(rect),ax,ay,scale,sourceNeck,neckLocal:Object.freeze([(sourceNeck[0]-ax)*scale,(sourceNeck[1]-ay)*scale]),registration:'downtown345-actual-type-recoil10'});}
// The modern Nightshade348 family starts with a deliberately restrained,
// upright whole body, hands behind the back. It is not a fighting idle pose.
const ordinaryRows={
 thug:['enemy-marcus-kevin',0,[0,0,157,274],78.5,271,.4925373134328358,[88,49]],
 knifeThug:['enemy-marcus-kevin',12,[0,560,158,280],79,277,.48175182481751827,[88,50]],
 enforcer:['enemy-bruno-frankie',0,[0,0,113,269],56.5,266,.5513307984790875,[76,44]],
 biker:['enemy-bruno-frankie',12,[0,544,113,271],56.5,268,.5056603773584906,[75,44]],
 cop:['enemy-carmen-flint',0,[0,0,142,278],71,275,.4742647058823529,[66,52]],
 flint:['enemy-carmen-flint',12,[0,576,153,281],76.5,278,.48363636363636364,[88,49]],
 sato:['enemy-saito-akari',0,[0,0,140,222],70,219,.6111111111111112,[79,41]],
 akari:['enemy-saito-akari',12,[0,464,140,230],70,227,.5669642857142857,[77,47]],
 bouncer:['enemy-brick-jackal',0,[0,0,129,247],64.5,244,.6182572614107884,[68,37]],
 boss:['enemy-brick-jackal',12,[0,496,123,247],61.5,244,.5643153526970954,[72,48]]
};
const ordinaryActors={};for(const [type,[sheet,index,rect,ax,ay,scale,sourceNeck]]of Object.entries(ordinaryRows))ordinaryActors[type]=Object.freeze({type,sheet,index,src:'assets/nightshade346/'+sheet+'.webp',rect:Object.freeze(rect),ax,ay,scale,sourceNeck:Object.freeze(sourceNeck),neckLocal:Object.freeze([(sourceNeck[0]-ax)*scale,(sourceNeck[1]-ay)*scale]),registration:'nightshade348-actual-type-restrained0'});
function neckLocal(f,options={}){const q=(options.ordinary||f?.ordinary497?ordinaryActors:actors)[typeof f==='string'?f:f?.type];return q?[...q.neckLocal]:null;}
r.GrabContact497Data=Object.freeze({actors:Object.freeze(actors),ordinaryActors:Object.freeze(ordinaryActors),neckLocal,formula:'[(sourceNeck.x-ax)*scale,(sourceNeck.y-ay)*scale]'});
})(globalThis);
