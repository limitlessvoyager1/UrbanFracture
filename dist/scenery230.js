
(function(root){'use strict';
const E=root.UrbanEnvironment156,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const recipes={};
add('promenade.webp|promenade-green.webp|mall.webp|mall-market.webp',{skyLimit:.30,vegetation:true,urban:true});
add('park.webp|park-pavilion.webp|woods.webp|woods-creek.webp|deep.webp|deep-lab.webp',{skyLimit:.30,vegetation:true,branches:true});
add('harbor.webp',{skyLimit:.53,graySky:true});
add('riverfront.webp|riverfront-dock.webp',{skyLimit:.34,vegetation:true,branches:true});
function add(names,options){for(const name of names.split('|'))recipes[name]={...options};}
add('uptown-park-a172.webp|uptown-park-b172.webp|uptown-park-c172.webp|uptown-park-panorama172.webp',{skyLimit:.37,vegetation:true,branches:true});
add('lakeside140.webp',{skyLimit:.32,skyline:[[0,.31],[.04,.30],[.10,.23],[.12,.225],[.17,.255],[.23,.18],[.24,.17],[.27,.23],[.30,.27],[.36,.30],[.41,.32],[1,.32]],vegetation:true,branches:true});
add('deep-woods147.webp|route74-homes197.webp|route74-stop197.webp',{skyLimit:.19,vegetation:true,branches:true});
recipes['deep-woods147.webp'].skyLimit=0;recipes['deep-woods147.webp'].canopy=true;
add('route74-woods197.webp',{skyLimit:.19,vegetation:true,branches:true});
add('woods139.webp',{skyLimit:.17,vegetation:true,branches:true,rows:4,canopy:true});
add('avenue.webp|gate.webp|front.webp|spa.webp|rear.webp|tennis.webp|fitness.webp|court.webp',{skyLimit:.37,vegetation:true,branches:true});
add('golf.webp|green.webp',{skyLimit:.46,vegetation:true,branches:true});
add('estates-avenue196.webp|estates-front196.webp|estates-spa196.webp|estates-rear196.webp|estates-club196.webp|estates-golf196.webp|estates-tennis196.webp|estates-court196.webp',{skyLimit:.15,vegetation:true,branches:true});
add('riverfront-a174.webp|riverfront-b174.webp|riverfront-dock152.webp|riverfront160.webp|riverfront151.webp',{skyLimit:.28,vegetation:true,branches:true});
add('uptown-promenade113.webp|uptown-mall129.webp|uptown-block-a155.webp|uptown-block-b155.webp|uptown-block-c155.webp|mall-a155.webp|mall-b155.webp',{skyLimit:.21,vegetation:true,urban:true});
add('intake-yard227.webp',{skyLimit:.3,graySky:true,skyline:[[0,.24],[.022,.24],[.022,.10],[.147,.10],[.147,.17],[.367,.17],[.40,.30],[.43,.30],[.43,.25],[.54,.25],[.54,.30],[.64,.30],[.64,.265],[.81,.265],[.81,.30],[.85,.30],[.85,.145],[.89,.095],[.96,.095],[.986,.14],[.986,.30],[1,.30]]});
add('recreation-yard227.webp',{skyLimit:.18,graySky:true});
add('checkpoint227.webp',{skyLimit:.18,graySky:true});
function roofs(name,lines){(recipes[name]??={skyLimit:.25}).roofs=lines;}
roofs('deep-woods147.webp',[[.704,.206,.952,.244]]);
roofs('route74-stop197.webp',[[0,.445,.203,.445],[.363,.466,.466,.466],[.584,.300,.773,.300],[.808,.477,.902,.486]]);
roofs('route74-homes197.webp',[[.15,.37,.24,.37],[.325,.31,.443,.31],[.63,.44,.715,.44]]);
roofs('intake-yard227.webp',[[.025,.132,.146,.132],[.155,.213,.365,.213],[.074,.512,.318,.512],[.634,.49,.835,.49],[.86,.165,.98,.165]]);
roofs('recreation-yard227.webp',[[0,.207,1,.207]]);
roofs('checkpoint227.webp',[[.07,.30,.28,.30],[.58,.27,.79,.27]]);
roofs('estates-golf196.webp',[[.13,.275,.256,.275],[.923,.14,1,.14]]);
roofs('estates-tennis196.webp',[[.43,.225,.67,.225]]);
roofs('estates-avenue196.webp',[[.38,.28,.52,.28],[.65,.25,.82,.25]]);
roofs('estates-front196.webp',[[.28,.22,.51,.22],[.56,.23,.78,.23]]);
roofs('estates-spa196.webp',[[.15,.28,.38,.28],[.58,.27,.80,.27]]);
roofs('uptown-promenade113.webp',[[.02,.31,.20,.31],[.78,.30,.97,.30]]);
roofs('uptown-mall129.webp',[[.02,.31,.25,.31],[.38,.30,.61,.30],[.75,.31,.97,.31]]);
roofs('riverfront-a174.webp',[[.055,.435,.29,.435]]);
recipes['route74-stop197.webp'].cloth=[{rect:[.209,.244,.017,.127],anchor:[.209,.244],colors:'flag'}];
recipes['estates-golf196.webp'].cloth=[{rect:[.915,.193,.016,.038],anchor:[.916,.196],colors:'flag'}];

const zones={
'uptown-park-a172.webp':{branchZones:[[0,0,.35,.34]],excludeZones:[[.62,.20,.17,.44],[.24,.525,.11,.13],[.835,.53,.1,.13],[.168,.22,.027,.44]]},
'uptown-park-b172.webp':{branchZones:[[.72,.1,.2,.35]],windZones:[[0,0,1,.33],[.70,.33,.3,.18]]},
'uptown-park-c172.webp':{branchZones:[[.47,0,.53,.38]],windZones:[[0,0,1,.33],[.65,.33,.35,.17]]},
'lakeside140.webp':{branchZones:[[0,0,.21,.35],[.22,0,.26,.34],[.94,0,.06,.30]],windZones:[[0,0,1,.35]]},
'deep-woods147.webp':{branchZones:[[0,0,.20,.34],[.25,0,.10,.29],[.45,0,.12,.30],[.96,0,.04,.12]],excludeZones:[[.68,.12,.32,.58]]},
'route74-woods197.webp':{branchZones:[[0,0,.2,.34],[.84,0,.16,.27]],windZones:[[0,0,1,.32]]},
'route74-homes197.webp':{branchZones:[[0,0,.19,.28],[.71,0,.29,.25]],windZones:[[0,0,1,.30]]},
'route74-stop197.webp':{branchZones:[[0,0,1,.18]],windZones:[[0,0,1,.22]]},
'estates-golf196.webp':{branchZones:[[0,0,.12,.4],[.12,0,.15,.20],[.75,0,.14,.22]],excludeZones:[[.125,.22,.132,.32],[.27,.25,.65,.20]],windZones:[[0,0,1,.60]]},
'estates-tennis196.webp':{windZones:[[0,0,1,.27],[0,.27,.2,.33],[.8,.27,.2,.33]]},
'estates-avenue196.webp':{branchZones:[[0,0,.10,.30],[.86,0,.14,.15]]},
'uptown-promenade113.webp':{branchZones:[[0,0,.12,.28],[.86,0,.14,.14]]},
'riverfront-a174.webp':{branchZones:[[0,0,.09,.30]]}
};
for(const [name,bounds] of Object.entries(zones))Object.assign(recipes[name],bounds);

const panorama=recipes['uptown-park-panorama172.webp'];panorama.windZones=[];panorama.branchZones=[];panorama.excludeZones=[];
[[0,2080,.665,0],[1920,2160,.695,160],[4000,2000,.665,80]].forEach(([offset,width,ratio],i)=>{const q=zones['uptown-park-'+String.fromCharCode(97+i)+'172.webp'];const fy=y=>(y<=ratio?y/ratio*410:410+(y-ratio)/(1-ratio)*130)/540;for(const type of ['windZones','branchZones','excludeZones'])for(const r of q[type]|| (type==='windZones'?[[0,0,1,.83]]:[]))panorama[type].push([(offset+r[0]*width)/6000,fy(r[1]),r[2]*width/6000,fy(r[1]+r[3])-fy(r[1])]);});
const inside=(u,v,rs)=>(rs||[]).some(r=>u>=r[0]&&u<r[0]+r[2]&&v>=r[1]&&v<r[1]+r[3]);
for(const name of ['arrival','company','waterfront','district','yard','ship-deck'])recipes[name+'231.webp']={skyLimit:name==='arrival'?.25:name==='company'?.14:name==='waterfront'?.13:name==='yard'?.18:.22,vegetation:false,roofs:name==='company'?[[.04,.23,.82,.23]]:[]};
// Conservative skylines keep pale yacht hulls, cranes and buildings out of the sky layer.
const dockHorizons={
 arrival:[[0,0],[.29,0],[.33,.145],[.44,.18],[.57,.18],[.66,.15],[.74,.135],[.81,.10],[.88,.055],[.91,0],[1,0]],
 company:[[0,.46],[.05,.34],[.075,0],[.88,0],[.90,.13],[.965,.29],[1,.25]],
 repair:[[0,0],[.34,0],[.38,.10],[.50,.15],[.62,.18],[.70,.09],[.84,.025],[.88,.05],[.93,.12],[1,0]],
 waterfront:[[0,0],[.09,0],[.115,.20],[.29,.28],[.34,.18],[.43,.10],[.60,.05],[.65,0],[1,0]],
 district:[[0,0],[.38,0],[.45,.01],[.58,0],[.65,.06],[.74,.22],[.77,.27],[.89,.29],[1,.28]],
 yard:[[0,0],[.15,0],[.18,.07],[.25,0],[.40,.035],[.56,.20],[.61,.20],[.76,.16],[.85,.11],[1,.16]],
 'ship-deck':[[0,.10],[.07,.09],[.12,0],[.22,0],[.31,.04],[.42,.04],[.47,.17],[.54,.31],[.61,.32],[.72,.32],[.77,.18],[.83,.12],[.87,.05],[.92,0],[1,0]]
};
for(const [name,skyline] of Object.entries(dockHorizons)){
 recipes[name+'-docks.webp']={skyLimit:.46,graySky:true,softBlue:true,skyline,clipSky:true};
}
const route74Sky={
 woods:[[0,0],[.22,0],[.31,.095],[.49,.15],[.65,.15],[.76,.075],[.91,.10],[1,.04]],
 ridge:[[0,0],[.49,0],[.56,.055],[.65,.12],[.79,.19],[.86,.15],[1,.15]],
 stop:[[0,.15],[.18,.13],[.28,.17],[.39,.12],[.79,.12],[.89,.15],[1,.12]],
 service:[[0,0],[.17,.10],[.31,.16],[.62,.14],[.82,.16],[1,.10]],
 homes:[[0,0],[.18,.07],[.30,.03],[.51,.12],[.69,.18],[.85,.10],[1,0]],
 outskirts:[[0,0],[.38,0],[.49,.12],[.61,.14],[.70,.04],[.76,.12],[.90,.16],[1,.14]]
};
for(const [name,skyline] of Object.entries(route74Sky)){
 const woodland=name==='woods'||name==='ridge';
 recipes[name+'-route74.webp']={skyLimit:.36,skyline,clipSky:true,softBlue:true,graySky:true,
  vegetation:true,branches:woodland,branchZones:woodland?[[0,0,1,.57]]:[],
  windZones:[[0,0,1,.69]]};
}
// One full-width plate per Route74 section: retain color-key tree silhouettes.
for(const name of ['woods','stop','homes'])Object.assign(recipes[name+'-route74.webp'],{skyline:null,skyLimit:.35,clipSky:false,continuousSky:false});
for(const name of ['woods','stop','homes'])recipes[name+'-route74.avif']={...recipes[name+'-route74.webp']};
const prisonYards={
 yard:[[0,0],[.225,0],[.25,.12],[.31,.12],[.36,.103],[.49,.083],[.56,.049],[.59,.05],[.63,.16],[.75,.12],[.775,.08],[.793,0],[.959,0],[.972,.09],[1,.10]],
 recreation:[[0,0],[.176,0],[.255,.119],[.34,.154],[.405,.138],[.457,.159],[.528,.18],[.653,.164],[.727,.16],[.746,.037],[.895,.028],[.918,.125],[.949,.105],[1,.154]]
};
for(const [name,skyline] of Object.entries(prisonYards)){
 recipes[name+'-prison.webp']={skyLimit:.32,skyline,clipSky:true,continuousSky:true,skyFeather:.025,softBlue:true,graySky:true};
}
// The bar roof, skyline and pool coping stay outside the moving sky.
recipes['terrace-bar-casino.webp']={
 skyLimit:.40,skyline:[[0,0],[.48,0],[.55,.075],[.572,.29],[.69,.326],[.87,.327],[.9,.235],[.935,.085],[1,0]],
 clipSky:true,continuousSky:true,skyFeather:.105,vegetation:true,branches:true,
 windZones:[[0,0,.16,.47],[.473,.47,.53,.35],[.88,0,.12,.36]],
 branchZones:[[0,0,.20,.40],[.88,0,.12,.36]]
};
recipes['terrace-pool-casino.webp']={
 skyLimit:.41,skyline:[[0,0],[.29,0],[.348,.147],[.365,.34],[.503,.365],[.54,.293],[.572,.27],[.584,.361],[.683,.364],[.704,.32],[.724,.325],[.742,.206],[.773,.233],[.795,.306],[.819,.308],[.874,.38],[.909,.334],[.933,.258],[.959,.243],[.978,.327],[1,.334]],
 clipSky:true,continuousSky:true,skyFeather:.105,vegetation:true,branches:true,
 windZones:[[0,0,.36,.62]],branchZones:[[0,0,.36,.56]]
};
recipes['civic-plaza-government.webp']={
 skyLimit:.15,skyline:[[0,.078],[.32,.075],[.36,.105],[.408,.104],[.46,.074],[.56,.053],[.66,.087],[.708,.102],[.782,.103],[.812,.148],[.836,.095],[.86,.052],[.91,.045],[.946,.088],[1,.144]],
 clipSky:true,continuousSky:true,skyFeather:.034,vegetation:true,branches:true,
 windZones:[[.18,.19,.23,.42],[.85,.29,.15,.36]]
};
recipes['civic-assembly-government.webp']={
 skyLimit:.078,skyline:[[0,0],[.107,0],[.116,.041],[.189,.041],[.207,.016],[.247,.011],[.269,.047],[.43,.046],[.442,.01],[.50,.032],[.54,.038],[.556,.023],[.776,.022],[.795,.047],[.873,.043],[.89,.015],[.931,.016],[.949,.045],[1,.041]],
 clipSky:true,softBlue:true,graySky:true,vegetation:true,branches:true,
 windZones:[[0,.17,.19,.48],[.29,.17,.27,.52],[.84,.17,.16,.51]]
};
recipes['civic-court-government.webp']={
 vegetation:true,branches:true,windZones:[[0,0,.19,.57]],branchZones:[[0,0,.19,.57]]
};
recipes['lot-entry-mall.avif']={
 skyAlpha:145,
 skyLimit:.40,skyline:[[0,.163],[.152,.195],[.215,.246],[.239,.122],[.283,.103],[.339,.106],[.389,.165],[.418,.252],[.486,.353],[.542,.342],[.583,.315],[.627,.227],[.68,.199],[.741,.207],[.8,.228],[.859,.166],[1,.139]],
 clipSky:true,continuousSky:true,skyFeather:.067,vegetation:true,branches:true,
 windZones:[[.19,.14,.60,.54]]
};
recipes['roof-entry-mall.avif']={
 skyAlpha:145,
 skyLimit:.44,skyline:[[0,.118],[.22,.12],[.252,.153],[.274,.278],[.35,.426],[.392,.362],[.436,.396],[.479,.439],[.568,.408],[.61,.395],[.66,.341],[.706,.269],[.739,.268],[.767,.377],[.81,.396],[.851,.364],[.897,.392],[.947,.393],[.963,.348],[1,.337]],
 clipSky:true,continuousSky:true,skyFeather:.079
};
recipes['lot-mall.avif']={
 skyAlpha:145,
 skyLimit:.34,skyline:[[0,.254],[.03,.23],[.12,.247],[.17,.223],[.176,.047],[.264,.047],[.277,.252],[.295,.276],[.396,.272],[.53,.27],[.56,.234],[.635,.221],[.663,.285],[.746,.283],[.762,.047],[.851,.047],[.859,.244],[.894,.244],[.94,.221],[1,.233]],
 clipSky:true,continuousSky:true,skyFeather:.073,vegetation:true,branches:true,
 windZones:[[0,.24,.19,.15],[.55,.24,.18,.18],[.851,.23,.15,.18],[0,.59,1,.15]]
};
recipes['roof-mall.avif']={
 skyAlpha:145,
 skyLimit:.49,skyline:[[0,.064],[.11,.085],[.19,.113],[.27,.173],[.299,.218],[.313,.315],[.416,.372],[.456,.379],[.474,.166],[.566,.165],[.58,.415],[.665,.46],[.679,.409],[.724,.423],[.753,.459],[.81,.447],[.875,.427],[.894,.166],[.986,.165],[1,.351]],
 clipSky:true,continuousSky:true,skyFeather:.078
};
const chinatownStreets={
 gateway:{
  skyline:[[0,0],[.038,0],[.061,.067],[.101,.138],[.112,.046],[.140,.058],[.160,.084],[.182,.030],[.209,.009],[.25,.047],[.472,.047],[.488,.012],[.527,.012],[.559,.046],[.629,.041],[.652,.095],[.686,.109],[.711,.178],[.766,.046],[.793,0],[1,0]],
  windZones:[[.098,.27,.08,.38],[.480,.21,.14,.39],[.89,.30,.11,.35]]
 },
 'gate-shops':{windZones:[[0,.18,.14,.41],[.55,0,.45,.29],[.54,.48,.14,.20]]},
 'market-west':{
  skyline:[[0,0],[.541,0],[.551,.039],[.566,.074],[.584,.079],[.613,.036],[.625,0],[1,0]],
  windZones:[[0,.44,.085,.28],[.935,.47,.065,.25]]
 },
 'market-middle':{
  skyline:[[0,0],[.035,0],[.053,.031],[.073,.05],[.115,.056],[.138,.09],[.159,.049],[.169,0],[1,0]],
  windZones:[[.586,0,.216,.245],[.167,.35,.075,.39],[.841,.41,.159,.27]]
 },
 'market-east':{
  skyline:[[0,0],[.153,0],[.168,.086],[.187,.107],[.222,.092],[.238,.036],[.252,.058],[.272,.105],[.342,.102],[.38,.087],[.387,0],[1,0]],
  windZones:[[0,.38,.38,.30]]
 },
 'approach-west':{
  skyline:[[0,0],[.190,0],[.211,.036],[.254,.065],[.260,.177],[.287,.175],[.308,.162],[.328,.191],[.355,.246],[.377,.257],[.397,.185],[.412,.095],[.420,.056],[.485,.057],[.513,.019],[.536,0],[1,0]],
  windZones:[[.185,.36,.20,.34]]
 },
 'approach-dojo':{
  skyline:[[0,.029],[.233,.028],[.265,.015],[.274,.103],[.302,.111],[.327,.109],[.344,.033],[.357,0],[.419,0],[.431,.018],[.683,.019],[.711,.009],[.782,.019],[.927,.019],[.956,.003],[.963,0],[1,0]]
 }
};
for(const [name,{skyline,windZones}] of Object.entries(chinatownStreets)){
 recipes[name+'-chinatown.avif']={
  skyLimit:skyline ? .32 : 0,skyline,clipSky:!!skyline,continuousSky:!!skyline,skyAlpha:148,skyFeather:.042,
  vegetation:!!windZones,branches:!!windZones,windZones
 };
}
const slumsSky={
 'rivermere-west':[[0,0],[.145,0],[.151,.036],[.548,.036],[.552,.024],[.649,.025],[.810,.043],[.844,0],[1,0]],
 'rivermere-fork':[[0,0],[.959,0],[.986,.041],[1,.099]],
 'loading-alley':[[0,0],[.018,0],[.038,.026],[.049,.056],[.067,.051],[.094,.073],[.139,.045],[.150,0],[.907,0],[.921,.052],[.953,.048],[.984,.026],[1,0]],
 'marian-front':[[0,0],[.034,.026],[.105,.024],[.147,.056],[.230,.061],[.275,.032],[.282,0],[.574,0],[.590,.063],[.729,.056],[.746,.034],[.760,.047],[.816,.017],[.873,.037],[1,.065]],
 'marian-tavern':[[0,0],[.919,0],[.942,.054],[.960,.081],[.980,.144],[1,.132]],
 'arnell-street':[[0,.03],[.101,.026],[.114,.021],[.151,.029],[.186,.038],[.327,.047],[.335,.025],[.382,.030],[.445,.041],[.623,.052],[.650,.025],[.692,.061],[.775,.061],[.791,.044],[.811,0],[1,0]],
 'roof-near':[[0,.025],[.21,.021],[.265,.047],[.296,.100],[.329,.245],[.359,.247],[.366,.188],[.395,.213],[.405,.283],[.471,.293],[.524,.285],[.577,.242],[.620,.215],[.635,.057],[.665,.025],[.724,.018],[.791,.071],[.809,.185],[.823,.283],[.856,.262],[.871,.224],[.91,.163],[.948,.163],[.967,.202],[1,.229]],
 'roof-far':[[0,0],[.142,0],[.152,.070],[.185,.018],[.208,.054],[.267,.087],[.283,.172],[.330,.218],[.386,.208],[.417,.263],[.461,.241],[.524,.276],[.569,.207],[.594,.136],[.619,.187],[.669,.258],[.684,.109],[.717,.047],[.761,.021],[.818,.016],[.875,.046],[.915,.105],[.928,.222],[1,.208]]
};
for(const [name,skyline] of Object.entries(slumsSky)){
 recipes[name+'-slums.avif']={
  skyLimit:skyline.length ? .34 : 0,skyline,clipSky:!!skyline.length,
  continuousSky:!!skyline.length,skyAlpha:157,skyFeather:.048
 };
}
roofs('roof-near-slums.avif',[[.043,.526,.219,.526],[.308,.524,.701,.524],[.754,.522,1,.522]]);
roofs('roof-far-slums.avif',[[0,.293,.325,.293],[.355,.575,.927,.575]]);
recipes['roof446-hospital.avif']={skyLimit:.6,alphaSky:true,clipSky:false};
 const hospitalRoofs={
 roof:[[0,.307],[.031,.298],[.063,.283],[.074,.297],[.105,.212],[.141,.222],[.150,.354],[.173,.307],[.192,.305],[.218,.373],[.294,.369],[.337,.326],[.367,.367],[.426,.328],[.449,.373],[.483,.355],[.513,.363],[.536,.181],[.562,.172],[.573,.274],[.584,.362],[.623,.328],[.639,.261],[.665,.247],[.680,.285],[.694,.352],[.725,.333],[.751,.292],[.770,.246],[.792,.202],[.816,.156],[.864,.146],[.882,.094],[.954,.096],[.971,.115],[1,.117]],
 'roof-annex':[[0,.164],[.019,.159],[.050,.120],[.073,.116],[.086,.181],[.103,.189],[.116,.215],[.153,.174],[.181,.205],[.201,.153],[.230,.170],[.247,.231],[.276,.234],[.306,.202],[.341,.223],[.37,.211],[.398,.204],[.427,.232],[.463,.175],[.479,.135],[.506,.163],[.539,.158],[.551,.227],[.578,.205],[.592,.230],[.630,.234],[.658,.212],[.693,.177],[.723,.155],[.774,.114],[.791,.062],[.841,.052],[.884,.088],[.920,.051],[.959,.052],[1,.105]]
};
for(const [name,skyline] of Object.entries(hospitalRoofs)){
 recipes[name+'-hospital.avif']={
  skyLimit:.40,skyline,clipSky:true,continuousSky:true,skyAlpha:172,skyFeather:.061,
  roofs:name==='roof'?[[.04,.439,.74,.439]]:[[.02,.343,.43,.362],[.737,.142,.99,.142]]
 };
}
const fedsOutdoor={
 field:[[0,.071],[.039,.078],[.063,.028],[.085,.028],[.105,.080],[.136,.082],[.174,.127],[.211,.102],[.267,.056],[.31,.084],[.365,.122],[.431,.107],[.456,.084],[.492,.089],[.523,.123],[.549,.117],[.569,.031],[.591,.044],[.609,.129],[.64,.134],[.655,.074],[.683,.076],[.71,.140],[.740,.133],[.77,.105],[.817,.098],[.843,.066],[.866,.071],[.892,.108],[.922,.151],[.94,.078],[.975,.070],[1,.115]],
 entry:[[0,.203],[.031,.219],[.044,.186],[.059,.173],[.078,.219],[.099,.249],[.123,.278],[.143,.278],[.159,.292],[.176,.255],[.196,.236],[.220,.210],[.232,.181],[.247,.143],[.257,0],[1,0]]
};
for(const [name,skyline] of Object.entries(fedsOutdoor)){
 const landscaped=name==='entry';
 recipes[name+'-feds.avif']={
  skyLimit:.32,skyline,clipSky:true,continuousSky:true,skyAlpha:165,skyFeather:.052,
  vegetation:landscaped,branches:landscaped,
  windZones:landscaped?[[.183,.16,.204,.439],[.650,.313,.142,.306]]:[],
  roofs:name==='field'?[[.02,.498,.34,.498],[.525,.347,.869,.347]]:[]
 };
}
const airportOpenSky={
 departures:[[0,.219],[.145,.219],[.307,.221],[.478,.208],[.613,.212],[.762,.206],[.867,.221],[1,.219]],
 'curb-road':[[0,.259],[.106,.313],[.209,.362],[.269,.292],[.300,.395],[.456,.410],[.535,.350],[.644,.209],[.754,.147],[.810,.037],[.854,.004],[.913,.042],[1,.145]],
 'bus-stand':[[0,.206],[.028,.213],[.035,.074],[.087,.065],[.107,.201],[.195,.224],[.257,.286],[.499,.297],[.581,.340],[.819,.338],[.842,.264],[.899,.203],[.966,.200],[1,.220]],
 arrivals:[[0,0],[.258,0],[.283,.103],[.323,.182],[.395,.181],[.610,.177],[.782,.180],[.788,.251],[.870,.253],[.896,.124],[.943,.125],[.948,.254],[1,.169]],
 connector:[[0,.483],[.068,.473],[.104,.359],[.123,.477],[.159,.432],[.162,.206],[.301,.204],[.489,.205],[.647,.201],[.658,.151],[.795,.149],[.811,.065],[.882,.045],[.952,0],[1,0]],
 runway:[[0,.529],[.04,.510],[.048,.322],[.078,.324],[.082,.492],[.175,.486],[.188,.329],[.205,.478],[.263,.505],[.420,.521],[.569,.512],[.600,.357],[.772,.236],[.895,.137],[1,.232]],
 limousine:[[0,.094],[.046,.124],[.231,.131],[.438,.129],[.586,.117],[.789,.124],[.984,.118],[1,.120]],
 airfield:[[0,.209],[.055,.079],[.108,.012],[.159,.000],[.194,.248],[.225,.256],[.299,.356],[.392,.455],[.424,.503],[.507,.503],[.581,.470],[.678,.495],[.765,.509],[.868,.492],[.920,.457],[.936,.292],[.952,.345],[.958,.475],[1,.481]]
};
for(const [name,skyline] of Object.entries(airportOpenSky)){
 const planted=['curb-road','connector','limousine'].includes(name);
 recipes[name+'-airport.avif']={
  skyLimit:.51,skyline,clipSky:true,continuousSky:true,skyAlpha:158,skyFeather:.054,
  vegetation:planted,branches:planted,windZones:planted?[[.165,.61,.65,.16]]:[],
  roofs:name==='departures'?[[.022,.228,.98,.228]]:name==='limousine'?[[.02,.137,.98,.137]]:[]
 };
}
const highwayOpenSky={
 'on-ramp':[[0,.262],[.030,.165],[.084,.255],[.122,.211],[.171,.237],[.184,.178],[.225,.188],[.251,.215],[.269,.213],[.287,.186],[.365,.221],[.406,.252],[.423,.218],[.436,.267],[.500,.341],[.541,.353],[.555,.307],[.581,.392],[.647,.430],[.705,.399],[.730,.330],[.810,.263],[.881,.188],[.960,.117],[1,.102]],
 'work-zone':[[0,.053],[.150,.062],[.325,.052],[.500,.057],[.656,.056],[.810,.060],[1,.056]],
 roadworks:[[0,.250],[.031,.252],[.038,.066],[.052,.064],[.060,.218],[.066,.253],[.158,.247],[.175,.128],[.234,.127],[.253,.238],[.385,.222],[.440,.233],[.626,.235],[.658,.222],[.713,.239],[.760,.129],[.816,.130],[.848,.227],[.943,.236],[.951,.071],[.972,.063],[.979,.247],[1,.234]],
 'airport-ramp':[[0,0],[.157,0],[.193,.085],[.226,.152],[.266,.250],[.302,.328],[.318,.507],[.365,.491],[.439,.447],[.537,.444],[.590,.500],[.610,.378],[.627,.470],[.658,.563],[.670,.188],[1,.183]],
 'power-ramp':[[0,0],[.163,0],[.209,.102],[.255,.070],[.286,.072],[.321,.086],[.336,.161],[.375,.229],[.416,.252],[.448,.338],[.506,.389],[.536,.190],[.554,.189],[.577,.361],[.652,.379],[.719,.461],[.754,.473],[.770,.268],[.797,.219],[.817,.191],[.864,.212],[.890,.208],[.923,.158],[1,.155]]
};
for(const [name,skyline] of Object.entries(highwayOpenSky)){
 recipes[name+'-highway.avif']={
  skyLimit:.58,skyline,clipSky:true,continuousSky:true,skyAlpha:156,skyFeather:.043,
  roofs:name==='work-zone'?[[0,.164,1,.159]]:name==='roadworks'?[[.06,.249,.94,.249]]:name==='on-ramp'?[[.744,.363,.985,.242]]:[],
  vegetation:name==='power-ramp',branches:name==='power-ramp',
  windZones:name==='power-ramp'?[[.29,.061,.24,.405]]:[]
 };
}
recipes['dam-east-hydro.avif']={
 skyLimit:.23,skyline:[[0,.003],[.095,.001],[.122,.012],[.172,.057],[.229,.041],[.282,.086],[.356,.115],[.416,.155],[.478,.169],[.534,.190],[.574,.181],[.605,.201],[.647,.178],[.690,.149],[.747,.128],[.821,.095],[.893,.061],[.958,.051],[1,.033]],
 clipSky:true,continuousSky:true,skyAlpha:153,skyFeather:.045,
 vegetation:true,branches:true,windZones:[[0,0,.23,.49],[.67,.05,.33,.37]]
};
recipes['dam-west-hydro.avif']={
 skyLimit:.25,skyline:[[0,.071],[.038,.112],[.087,.15],[.098,.049],[.142,.02],[.192,.032],[.213,.093],[.227,.172],[.279,.207],[.318,.191],[.370,.211],[.437,.203],[.500,.169],[.544,.104],[.606,.096],[.643,.079],[.674,.104],[.713,.139],[.762,.176],[.809,.158],[.864,.138],[.910,.079],[.948,.129],[1,.106]],
 clipSky:true,continuousSky:true,skyAlpha:153,skyFeather:.044,
 vegetation:true,branches:true,windZones:[[0,.06,.087,.33],[.400,.23,.26,.25],[.716,.123,.284,.46]],
 roofs:[[.105,.034,.2,.037],[.308,.195,.357,.194]]
};
const industrialOpenSky={
 outskirts:[[0,51],[20,48],[26,53],[44,53],[47,69],[86,70],[97,80],[109,81],[126,84],[146,84],[148,61],[161,61],[163,84],[181,83],[205,83],[221,80],[235,81],[237,86],[275,85],[278,80],[285,80],[287,85],[312,84],[315,61],[329,61],[331,85],[359,85],[360,79],[368,79],[371,84],[383,79],[399,74],[408,75],[426,78],[428,66],[432,66],[433,76],[447,68],[462,66],[463,58],[471,58],[474,75],[480,75]],
 crossroads:[[0,23],[25,25],[28,1],[44,2],[45,29],[103,41],[106,24],[117,24],[121,44],[128,48],[131,36],[140,39],[141,62],[150,81],[152,55],[161,55],[164,81],[179,80],[179,50],[189,50],[189,80],[203,80],[205,45],[216,45],[217,70],[228,79],[235,79],[236,37],[247,37],[248,83],[262,85],[263,51],[272,51],[273,85],[283,84],[284,64],[294,64],[295,84],[311,85],[313,55],[323,55],[324,85],[362,81],[368,56],[410,48],[414,28],[441,29],[450,21],[480,22]],
 north:[[0,0],[58,0],[59,29],[77,25],[87,25],[88,16],[97,15],[98,24],[119,24],[125,15],[131,15],[131,22],[152,21],[155,14],[162,16],[164,22],[185,24],[190,15],[198,17],[200,26],[218,27],[221,21],[228,23],[229,33],[239,32],[247,46],[248,63],[265,63],[268,70],[277,70],[278,46],[281,46],[282,70],[290,70],[292,40],[296,40],[296,70],[314,68],[331,61],[332,39],[354,31],[372,30],[382,28],[401,29],[417,23],[427,28],[438,16],[445,19],[455,5],[469,5],[480,9]],
 railyard:[[0,31],[17,33],[18,12],[44,12],[45,34],[98,42],[99,27],[121,29],[121,49],[146,52],[159,78],[175,103],[185,96],[193,76],[216,76],[217,88],[249,88],[252,99],[309,97],[315,56],[324,56],[327,96],[338,86],[353,77],[371,73],[382,65],[397,66],[412,65],[433,64],[454,61],[480,60]],
 abandoned:[[0,0],[25,0],[45,17],[47,54],[66,48],[88,37],[97,37],[99,44],[125,43],[125,20],[143,20],[144,38],[162,37],[188,40],[194,36],[196,28],[209,29],[210,42],[239,43],[242,33],[254,34],[255,46],[270,55],[291,77],[309,67],[324,64],[324,56],[337,56],[337,65],[351,65],[351,55],[359,55],[360,64],[382,55],[398,50],[401,28],[408,28],[409,51],[421,50],[423,26],[430,26],[431,49],[441,49],[442,25],[449,25],[449,45],[457,41],[463,35],[480,31]],
 south:[[0,32],[8,32],[11,12],[27,10],[33,30],[65,31],[109,39],[117,22],[132,25],[133,49],[152,56],[162,65],[168,78],[200,69],[218,65],[243,76],[263,67],[269,60],[277,65],[296,75],[301,37],[310,37],[311,76],[333,62],[370,64],[371,54],[395,54],[398,63],[429,64],[431,53],[450,57],[454,42],[461,42],[462,59],[477,54],[480,54]],
 factory:[[0,65],[14,62],[17,42],[34,42],[36,60],[87,60],[91,46],[111,48],[113,62],[152,70],[161,74],[162,57],[172,59],[173,77],[189,87],[218,83],[224,76],[240,70],[263,69],[270,73],[274,10],[292,10],[293,68],[309,68],[325,69],[326,23],[341,23],[342,69],[356,71],[361,58],[373,52],[382,36],[401,32],[467,33],[474,40],[475,61],[480,64]],
 woods:[[0,0],[70,0],[97,7],[113,19],[129,41],[134,27],[143,27],[144,41],[151,46],[164,47],[168,41],[184,34],[195,34],[196,47],[214,46],[246,49],[265,59],[282,63],[285,71],[312,61],[325,58],[335,58],[342,62],[374,63],[379,56],[392,55],[400,66],[419,68],[430,52],[436,53],[440,43],[456,25],[458,13],[480,0]],
 smelter:[[0,13],[23,13],[30,38],[39,40],[40,31],[47,31],[50,53],[66,60],[99,50],[151,63],[154,30],[165,30],[166,61],[190,51],[215,43],[262,59],[273,70],[307,59],[320,65],[330,75],[333,24],[348,24],[350,77],[364,67],[408,60],[410,51],[437,34],[460,44],[468,59],[480,59]]
};
for(const [name,outline] of Object.entries(industrialOpenSky)){
 const vegetated=name==='woods'||name==='abandoned'||name==='south';
 recipes[name+'-rust.avif']={
  skyLimit:.63,skyline:outline.map(([x,y])=>[x/480,y/180]),
  clipSky:true,continuousSky:true,skyAlpha:156,skyFeather:.047,
  vegetation:vegetated,branches:vegetated,windZones:vegetated?[[0,.15,1,.54]]:[]
 };
}
const rhinosSky={
 tailgate:[[0,.053],[.081,.012],[.180,.053],[.247,.018],[.299,.079],[.370,.107],[.461,.107],[.513,.143],[.627,.124],[.696,.108],[.780,.158],[.842,.094],[.912,.104],[1,.151]],
 parking:[[0,.152],[.069,.322],[.120,.241],[.144,.170],[.163,.270],[.227,.380],[.292,.360],[.327,.294],[.365,.240],[.398,.073],[.451,0],[1,0]],
 tickets:[[0,.115],[.027,.068],[.073,.119],[.131,.148],[.178,.062],[.318,0],[.673,0],[.742,.023],[.823,.062],[.912,.123],[1,.169]],
 'field-west':[[0,.059],[.122,.051],[.159,.093],[.235,.110],[.375,.142],[.495,.163],[.530,.058],[.562,.055],[.592,.150],[.719,.152],[.854,.109],[.900,.048],[.972,.034],[1,.068]],
 'field-middle':[[0,.17],[.055,.15],[.069,.026],[.124,.028],[.157,.177],[.305,.200],[.354,.157],[.490,.135],[.574,.116],[.657,.145],[.744,.190],[.852,.161],[.882,.027],[.940,.025],[.973,.157],[1,.139]],
 endzone:[[0,0],[.153,0],[.209,.053],[.294,.080],[.369,.104],[.454,.113],[.590,.119],[.684,.095],[.745,.052],[.821,.012],[1,0]]
};
for(const [name,skyline] of Object.entries(rhinosSky)){
 const landscape=name==='tailgate'||name==='parking'||name==='tickets';
 recipes[name+'-rhinos.avif']={
  skyLimit:.4,skyline,clipSky:true,continuousSky:true,skyAlpha:155,skyFeather:.049,
  vegetation:landscape,branches:landscape,windZones:landscape?[[0,.05,name==='parking'?.45:1,.38]]:[],
  roofs:name==='tailgate'?[[.035,.313,.198,.313],[.316,.319,.566,.319],[.636,.321,.811,.321]]:[]
 };
}
// Scoped photographic sky profiles: never interpret indoor plates as open sky.
const sky472={
 'mt-valor/foothills':[[0,.20],[.32,.26],[.40,.28],[.45,.22],[.50,.20],[.55,.16],[.59,.10],[.62,.01],[.64,.04],[.68,.11],[.72,.13],[.76,.16],[.79,.13],[.83,.18],[.88,.08],[.91,0],[1,0]],
 'mt-valor/overlook':[[0,0],[.08,.12],[.15,.28],[.30,.30],[.44,.31],[.55,.26],[.67,.18],[.75,.11],[.81,.02],[.85,.05],[.91,.17],[1,.16]],
 'mt-valor/upper':[[0,0],[.14,.06],[.21,.03],[.30,.15],[.39,.30],[.47,.35],[.56,.36],[.64,.39],[.75,.37],[.84,.39],[.95,.37],[1,.40]],
 'mt-valor/summit':[[0,0],[.22,0],[.23,.20],[.30,.13],[.38,.07],[.43,.04],[.48,.17],[.56,.25],[.65,.29],[.74,.29],[.83,.32],[.92,.33],[1,.35]],
 'private-airstrip/runway':[[0,.07],[.12,.14],[.3,.17],[.5,.22],[.68,.28],[.78,.35],[.88,.34],[1,.32]],
 'private-airstrip/apron':[[0,0],[.18,.16],[.22,.15],[.25,.35],[.40,.30],[.50,.20],[.65,.13],[.83,.08],[1,.12]],
 'private-airstrip/gate':[[0,0],[.13,.05],[.3,.13],[.5,.22],[.7,.25],[.8,.33],[.88,.25],[1,.16]],
 'syndicate-base/checkpoint':[[0,.28],[.26,.28],[.45,.22],[.55,.20],[.7,.28],[.77,.18],[.77,0],[.95,0],[.95,.24],[1,.24]],
 'syndicate-base/yard':[[0,.18],[.18,.16],[.2,.10],[.9,.10],[1,.16]],
 'syndicate-base/helipad':[[0,.34],[.2,.28],[.4,.24],[.60,.25],[.7,.27],[.72,.15],[1,.15]],
 'wrestling-arena/street':[[0,0],[.33,0],[.34,.10],[.38,.12],[.40,.20],[.43,.24],[.45,.25],[.45,.18],[.466,.125],[.477,.17],[.49,.21],[.50,.21],[.51,.16],[.52,.10],[.535,.06],[.547,.015],[.55,.015],[.555,.06],[.565,.11],[.566,.17],[.58,.12],[.59,.15],[.60,.20],[.63,.07],[.66,.03],[.69,0],[1,0]]
};
for(const [name,skyline]of Object.entries(sky472))recipes['assets/'+name+'.avif']={skyLimit:.45,skyline,continuousSky:true,clipSky:true,skyFeather:.012,skyAlpha:220,photographicSky472:true,skyFloor472:name==='wrestling-arena/street'?1:0};
const totals={prepared:0,segments:0,cloth:0,roofs:0,skyPixels:0};
function key(src){return String(src).split('?')[0].split('/').pop();}
function recipe(src){const path=String(src).split('?')[0],at=path.lastIndexOf('assets/');return recipes[at<0?path:path.slice(at)]||recipes[key(src)]||null;}
function horizon(p,u){if(!p.skyline)return p.skyLimit||0;let a=p.skyline[0];for(let i=1;i<p.skyline.length;i++){const b=p.skyline[i];if(u<=b[0])return a[1]+(b[1]-a[1])*(u-a[0])/Math.max(.00001,b[0]-a[0]);a=b;}return a[1];}
function vegetation(r,g,b){return g>r*1.045&&g>b*.99&&g>30;}
function branch(r,g,b){return r>g*1.04&&g>b*1.13&&r>35&&r<175;}
function analyze(data,w,h,src){const p=recipe(src);if(!p)return null;const n=w*h,sky=new Uint8Array(n),owner=new Uint8Array(n),rows=p.rows||1,rowH=h/rows,regions=[],queue=new Int32Array(n);let skyPixels=0;
 const mirror=String(src).endsWith('mirror156');
 const skyHorizon=u=>horizon(p,mirror?1-u:u);

 if(p.alphaSky){
  // The authored alpha skyline is exact; no bounding-box substitute or color-key damage to architecture.
  for(let y=0;y<Math.min(h,Math.ceil(h*p.skyLimit));y++)for(let x=0;x<w;x++){const i=y*w+x,a=255-data[i*4+3];if(a){sky[i]=a;skyPixels++;}}
 }else if(p.continuousSky){
  // A continuous painted cloud layer needs a soft silhouette, without color-key holes.
  for(let x=0;x<w;x++){
   const bottom=Math.min(h,Math.ceil(rowH*skyHorizon(x/w)));
   for(let y=0;y<bottom;y++){const j=(y*w+x)*4,r=data[j],g=data[j+1],b=data[j+2],lum=(r+g+b)/3;
     const u=clamp((lum-75)/95),soft=u*u*(3-2*u);
     const coloredSky=p.skyHueForest&&(b>Math.max(r,g)*1.13&&b>99||
      r>152&&g>95&&b>70&&b>g*.67&&r>g*1.1);
     const opacity=coloredSky?1:Math.max(p.skyFloor472??0,soft);
     sky[y*w+x]=Math.round((p.skyAlpha??208)*(p.photographicSky472?opacity:1));if(sky[y*w+x])skyPixels++;}
  }
 }else if(p.skyLimit>0){let head=0,tail=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const row=Math.floor(y/rowH);if(rows>1&&row>0)continue;const ny=(y%rowH)/rowH;if(ny>skyHorizon(x/w))continue;const i=y*w+x,j=i*4,r=data[j],g=data[j+1],b=data[j+2];const blue=b>240&&b-r>65&&b-g>30||p.softBlue&&b>135&&b>=g*1.12&&g>=r*1.07,cloud=Math.min(r,g,b)>195&&b>=r*.94&&g>=r*.94,gray=p.graySky&&Math.min(r,g,b)>95&&Math.max(r,g,b)-Math.min(r,g,b)<62&&b>=r*.9;const painted=p.photographicSky472&&r>140&&g>115&&b>100&&r>=g*.94&&Math.max(r,g,b)-Math.min(r,g,b)<90;const sun=p.photographicSky472&&r>225&&g>180&&b>105;if(blue||cloud||gray||painted||sun)sky[i]=1;}
 const seed=(x,y)=>{const i=y*w+x;if(sky[i]===1){sky[i]=255;queue[tail++]=i;}};
 for(let x=0;x<w;x++)for(let y=0;y<Math.min(4,h);y++)seed(x,y);

 if(p.skyline||p.photographicSky472||/uptown-park/.test(key(src)))for(let x=0;x<w;x+=16)for(let y=4;y<Math.min(h*.32,rowH*.32);y+=8)seed(x,y);
 while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0;for(const q of[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(q>=0&&sky[q]===1){sky[q]=255;queue[tail++]=q;}}
 for(let i=0;i<n;i++){if(sky[i]!==255)sky[i]=0;else skyPixels++;}

 const visited=new Uint8Array(n);for(let start=0;start<n;start++){if(sky[start]||visited[start])continue;let head=0,tail=1,border=false,plant=false,dark=false;queue[0]=start;visited[start]=1;while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0,j=i*4;if(x===0||x===w-1||y===0||y===h-1)border=true;if(vegetation(data[j],data[j+1],data[j+2])||branch(data[j],data[j+1],data[j+2]))plant=true;if(Math.min(data[j],data[j+1],data[j+2])<90)dark=true;for(const q of[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(q>=0&&!sky[q]&&!visited[q]){visited[q]=1;queue[tail++]=q;}}if(!border&&!plant&&!dark){for(let k=0;k<tail;k++)sky[queue[k]]=255;skyPixels+=tail;}}
 }

 if(p.skyLimit>0&&!p.continuousSky&&!p.alphaSky){const seen=new Uint8Array(n);const cloudAt=i=>{const j=i*4,r=data[j],g=data[j+1],b=data[j+2],y=(i/w)|0;return y/h<skyHorizon((i%w)/w)&&Math.min(r,g,b)>175&&Math.max(r,g,b)-Math.min(r,g,b)<70&&b>=r*.94&&g>=r*.94;};for(let start=0;start<n;start++){if(sky[start]||seen[start]||!cloudAt(start))continue;let head=0,tail=1,minX=w,maxX=0,minY=h,maxY=0,contact=0;queue[0]=start;seen[start]=1;while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);for(const q of[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(q>=0){if(sky[q])contact++;else if(!seen[q]&&cloudAt(q)){seen[q]=1;queue[tail++]=q;}}}if(tail>30&&maxY-minY>=3&&maxX-minX>=5&&maxX-minX>(maxY-minY)*.6&&contact>3){for(let k=0;k<tail;k++)sky[queue[k]]=255;skyPixels+=tail;}}}

 if(p.clipSky){
  const feather=h*(p.skyFeather??.045);
  for(let x=0;x<w;x++){
   const horizon=rowH*Math.max(0,skyHorizon(x/w));
   for(let y=Math.max(0,Math.floor(horizon-feather));y<h;y++){
    const i=x+y*w;
    if(!sky[i])continue;
    const alpha=Math.round(sky[i]*clamp((horizon-y)/feather));
    if(!alpha)skyPixels--;
    sky[i]=alpha;
   }
  }
 }

 const cols=8,bands=3,group=new Map();
 function region(id,x,y,kind,anchor){let r=group.get(id);if(!r){r={id:regions.length+1,kind,x,y,right:x+1,bottom:y+1,anchor};group.set(id,r);regions.push(r);}else{if(kind==='branch')r.kind='branch';r.x=Math.min(r.x,x);r.y=Math.min(r.y,y);r.right=Math.max(r.right,x+1);r.bottom=Math.max(r.bottom,y+1);}return r.id;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,j=i*4,r=data[j],g=data[j+1],b=data[j+2],ny=(y%rowH)/rowH,row=Math.floor(y/rowH);if(rows>1&&row>1)continue;let cloth=-1;for(let k=0;k<(p.cloth||[]).length;k++){const q=p.cloth[k].rect;if(x>=q[0]*w&&x<(q[0]+q[2])*w&&y>=q[1]*h&&y<(q[1]+q[3])*h){if(r>145&&r>g*1.25||Math.min(r,g,b)>160||b>r*1.25&&b>g*1.1)cloth=k;}}
 if(cloth>=0){const a=p.cloth[cloth].anchor;owner[i]=region('cloth'+cloth,x,y,'cloth',[a[0]*w,a[1]*h]);continue;}
 if(!p.vegetation||ny>.83||sky[i]||p.urban&&ny>.37)continue;
 if(inside(x/w,ny,p.excludeZones)||p.windZones&&!inside(x/w,ny,p.windZones))continue;
 const isGreen=vegetation(r,g,b),isBranch=p.branches&&inside(x/w,ny,p.branchZones)&&branch(r,g,b);if(!isGreen&&!isBranch)continue;
 const cx=Math.min(cols-1,(x/w*cols)|0),cy=Math.min(bands-1,(ny/.84*bands)|0);owner[i]=region('plant'+row+':'+cx+':'+cy,x,y,isBranch?'branch':'foliage',null);}
 return {profile:p,w,h,sky,owner,regions,skyPixels};}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function neutralizeSunSpill(data,w,h,profile,sky){
 const [left,top,right,bottom]=profile.sunSpill;
 for(let y=Math.floor(top*h);y<bottom*h;y++)for(let x=Math.floor(left*w);x<right*w;x++){
  const i=y*w+x,j=i*4,r=data[j],g=data[j+1],b=data[j+2];
  const border=clamp(Math.min(x/w-left,right-x/w,y/h-top,bottom-y/h)/.045);
  const amount=border*clamp((r-b-13)/65)*(1-sky[i]/255);
  data[j]=Math.round(r-amount*(r-g*.76));
  data[j+1]=Math.round(g-amount*g*.29);
  data[j+2]=Math.round(b+amount*(g*.76-b));
 }
}
function prepare(raw,w,h,src,base){const a=analyze(raw.data,w,h,src);if(!a)return null;const data=raw.data,n=w*h,segments=[];let bytes=0;
 if(a.profile.sunSpill)neutralizeSunSpill(data,w,h,a.profile,a.sky);
 for(const r of a.regions){const sw=r.right-r.x,sh=r.bottom-r.y;if(sw*sh<1)continue;const im=makeCanvas(sw,sh),c=im.getContext('2d'),pixels=c.createImageData(sw,sh);for(let y=r.y;y<r.bottom;y++)for(let x=r.x;x<r.right;x++){const i=y*w+x;if(a.owner[i]!==r.id)continue;const q=((y-r.y)*sw+x-r.x)*4,j=i*4;for(let k=0;k<4;k++)pixels.data[q+k]=data[j+k];}c.putImageData(pixels,0,0);let frost=null;if(r.kind!=='cloth'){frost=makeCanvas(sw,sh);const f=frost.getContext('2d'),v=f.createImageData(sw,sh);for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const q=(y*sw+x)*4;if(pixels.data[q+3]&&(y===0||!pixels.data[q-sw*4+3])){v.data[q]=226;v.data[q+1]=237;v.data[q+2]=247;v.data[q+3]=210;}}f.putImageData(v,0,0);}segments.push({...r,image:im,frost,w:sw,h:sh,phase:E.hash(src+'|'+r.id)%100/10});bytes+=sw*sh*(frost?8:4);}

 const filled=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;for(let i=0;i<n;i++)if(!a.owner[i])filled[i]=1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!a.owner[i])continue;let donor=-1;for(const q of[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(q>=0&&!a.owner[q]){donor=q;break;}if(donor>=0){for(let k=0;k<3;k++)data[i*4+k]=data[donor*4+k];a.sky[i]=a.sky[donor];filled[i]=1;queue[tail++]=i;}}
 while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0;for(const q of[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(q>=0&&!filled[q]){for(let k=0;k<3;k++)data[q*4+k]=data[i*4+k];a.sky[q]=a.sky[i];filled[q]=1;queue[tail++]=q;}}
 base.getContext('2d').putImageData(raw,0,0);totals.prepared++;totals.segments+=segments.length;totals.cloth+=segments.filter(r=>r.kind==='cloth').length;totals.roofs+=(a.profile.roofs||[]).length;totals.skyPixels+=a.skyPixels;
 return {segments,sky:a.sky,skyPixels:a.skyPixels,profile:a.profile,w,h,bytes};}
function transform(args,w,h){let sx=0,sy=0,sw=w,sh=h,dx,dy,dw,dh;if(args.length===8)[sx,sy,sw,sh,dx,dy,dw,dh]=args;else{[dx,dy]=args;dw=args[2]??w;dh=args[3]??h;}return{sx,sy,sw,sh,dx,dy,dw,dh};}
function displacement(r,s,y,reduced=false){if(reduced||s.windMph<.1)return{x:0,y:0};const u=r.kind==='cloth'?clamp((y-r.x)/Math.max(1,r.w)):clamp((r.bottom-y)/Math.max(1,r.h)),amp=Math.min(6,s.windMph*.12)*(r.kind==='cloth'?1:.65),direction=-Math.sin(s.windDegrees*Math.PI/180);return{x:direction*amp*u*(.72+.28*Math.sin(s.elapsed*1.8+r.phase)),y:Math.sin(s.elapsed*(r.kind==='cloth'?3:1.4)+r.phase+y*.02)*amp*u*.2};}
function draw(c,original,rec,args,s){const p=rec.scenery230;if(!p)return false;const t=transform(args,p.w,p.h);if(t.dx+t.dw<0||t.dx>960||t.dy+t.dh<0||t.dy>540)return true;const reduced=!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 c.save();c.beginPath();c.rect(t.dx,t.dy,t.dw,t.dh);c.clip();c.translate(t.dx-t.sx*t.dw/t.sw,t.dy-t.sy*t.dh/t.sh);c.scale(t.dw/t.sw,t.dh/t.sh);
 const band=(r,...a)=>{original.call(c,r.image,...a);const coat=Math.max(s.snowCover||0,(s.iceCover||0)*.37);if(r.frost&&coat>.002){const alpha=c.globalAlpha;c.globalAlpha*=coat;original.call(c,r.frost,...a);c.globalAlpha=alpha;}};for(const r of p.segments){if(r.right<t.sx||r.x>t.sx+t.sw)continue;if(r.kind==='cloth'){for(let x=0;x<r.w;x+=3){const d=displacement(r,s,r.x+x,reduced),strip=Math.min(3,r.w-x);band(r,x,0,strip,r.h,r.x+x+d.x,r.y+d.y,strip,r.h);}}else for(let y=0;y<r.h;y+=8){const d=displacement(r,s,r.y+y,reduced),strip=Math.min(8,r.h-y);band(r,0,y,r.w,strip,r.x+d.x,r.y+y+d.y,r.w,strip);}}
 if(s.iceCover>.035&&p.profile.roofs?.length){
  c.lineWidth=1.3*t.sw/t.dw;c.strokeStyle='rgba(176,219,234,'+s.iceCover*.47+')';
  c.beginPath();
  for(const [ax,ay,bx,by] of p.profile.roofs){
   c.moveTo(ax*p.w,ay*p.h);c.lineTo(bx*p.w,by*p.h);
  }
  c.stroke();
 }
 if(s.rain>.01){c.strokeStyle='rgba(193,226,244,'+Math.min(.6,s.rain*.65)+')';c.lineWidth=.8*t.sw/t.dw;c.beginPath();for(const line of p.profile.roofs||[]){const [ax,ay,bx,by]=line,count=Math.max(2,Math.floor(Math.abs(bx-ax)*p.w/23));for(let i=0;i<=count;i++){const u=i/count,x=(ax+(bx-ax)*u)*p.w,y=(ay+(by-ay)*u)*p.h,age=(s.elapsed*2+i*.37)%1,len=8+18*s.rain;c.moveTo(x,y+age*len);c.lineTo(x-Math.sin(s.windDegrees*Math.PI/180)*s.windMph*.09,y+age*len+5);}}c.stroke();}
 c.restore();return true;}
function release(rec){for(const r of rec.scenery230?.segments||[]){r.image.width=r.image.height=1;if(r.frost)r.frost.width=r.frost.height=1;}}
root.Scenery230={recipes,recipe,analyze,prepare,draw,release,displacement,transform,stats:()=>({...totals})};
})(typeof window!=='undefined'?window:globalThis);
