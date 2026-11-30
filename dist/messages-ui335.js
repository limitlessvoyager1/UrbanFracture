(function(r){'use strict';const N=r.NeonCombat,F=r.PhoneUI323,Q=N.Messages335;const el=(tag,text)=>{const q=document.createElement(tag);if(text!==undefined)q.textContent=text;return q;};function button(host,text,fn){const b=el('button',text);b.type='button';b.className='message335-button';b.onclick=fn;host.append(b);return b;}function inbox(host,{game:g,preview}){if(g.practice278||g.homeTest334){host.append(el('h2','Messages'),el('p','Isolated training · campaign Messages are unchanged.'));return;}let selected=null,error='';function draw(){host.replaceChildren();const rows=Q.state(g).messages,unread=Q.unread(g);host.append(el('small','PRIVATE / TEAM MESSAGES'),el('h2',selected?'Message':'Messages'),el('p',unread+' unread · '+rows.length+' messages'));if(error||g.messagesError335){const e=el('p',error||g.messagesError335);e.setAttribute('role','status');host.append(e);}if(selected){const q=rows.find(q=>q.id===selected);if(!q){selected=null;draw();return;}host.append(el('h3',N.HEROES[q.sender].name),el('small',q.category.replaceAll('-',' ')+' · Campaign event '+q.time),el('p',q.body));if(q.cacheId){const c=Q.markers(g).find(c=>c.id===q.cacheId);host.append(el('p',c.name+' · '+(c.collected?'Collected':'Uncollected')));button(host,'View reported cache on City Map',()=>F.render('map'));}button(host,'Back to inbox',()=>{selected=null;draw();});}else{if(!rows.length)host.append(el('p','No messages yet. Offscreen heroes report after their city assignments finish.'));button(host,'Mark all read',()=>{try{Q.markAll(g);error='';}catch(e){error=e.message;}draw();}).disabled=preview||!unread;for(const q of [...rows].reverse()){const b=button(host,(q.read?'':'● ')+N.HEROES[q.sender].name+' · '+q.category.replaceAll('-',' ')+' · Event '+q.time,()=>{try{if(!preview)Q.read(g,q.id);selected=q.id;error='';}catch(e){error=e.message;}draw();});b.setAttribute('aria-label',(q.read?'Read':'Unread')+' message from '+N.HEROES[q.sender].name+' at campaign event '+q.time);const preview=el('p',q.body.slice(0,100)+(q.body.length>100?'…':''));preview.className='message335-preview';host.append(preview);}}host.querySelector('button')?.focus({preventScroll:true});}draw();}
function regionalMap(host,g){
 const region=N.PrivateAirstrip?.region;
 if(!region)return;
 const figure=el('figure');
 figure.className='message335-region-map';
 figure.setAttribute('aria-label','Regional map from Prime City to Obsidian Ridge');
 const district=(name,nodes)=>{
  const group=el('div');group.className='message335-region';
  group.append(el('strong',name));
  for(const [mark,name,current] of nodes){
   const node=el('span',mark+' '+name);
   if(current)node.setAttribute('aria-current','location');
   group.append(node);
  }
  return group;
 };
 const prime=[['✈',region.airport,!!g.airport309&&N.Airport309.section(g)!==N.Airport309.jet]];
 if(N.MtValor)prime.push(['▲','Mt. Valor',N.MtValor.active(g)]);
 figure.append(district(region.hub,prime));
 const link=el('div','↓  '+region.flight+' route');link.className='message335-flight';
 if(N.Airport309.active(g)&&N.Airport309.section(g)===N.Airport309.jet)link.setAttribute('aria-current','location');
 const ridge=[['◩',region.airstrip,N.PrivateAirstrip.active(g)]];
 if(N.ForestRoad)ridge.push(['↝','Forest Road',N.ForestRoad.active(g)]);
 ridge.push(['▣',region.compound,N.SyndicateBase?.active(g)]);
 figure.append(link,district(region.name,ridge));
 host.append(figure);
}
function legacyMap(host,{game:g}){regionalMap(host,g);host.append(el('h3','⌂ Reina’s HQ'),el('p','Optional return home after a completed level.'),el('h3','Reported supply caches'));const rows=Q.markers(g);if(!rows.length)host.append(el('p','No cache locations reported. Undiscovered caches remain hidden.'));for(const q of rows){host.append(el('h3','◇ '+q.name),el('p',N.City334.districts[q.district]+' · '+N.MasterItems319.registry[q.kind].name+' · '+(q.collected?'Collected':'Uncollected')),el('small','Existing destination: '+(N.ZONES.find(d=>d.id===q.scene)?.name||q.name)+' · '+(q.collected?'Receipt retained; supplies will not respawn.':'Clear the area; supplies appear at the previously visited ground position.')));}host.append(el('p','Markers show reported destinations. This view does not add routes, bypass story locks or teleport the hero.'));}
function map(host,context){return r.CityMapView?r.CityMapView.mount(host,context):legacyMap(host,context);}
F.register('messages',inbox);const mount=r.HomeUI327.mount;r.HomeUI327.mount=function(...a){const out=mount.apply(this,a);F.register('map',map);return out;};const css=document.createElement('style');css.textContent='.p323 .message335-button{display:block;width:100%;padding:12px 14px;margin:10px 0 5px;background:#143b4c;border:1px solid #438b92;border-radius:10px;text-align:left;font:600 13px/1.45 system-ui;color:#edfffa}.p323 .message335-button:disabled{opacity:.45;cursor:default}.p323 .message335-preview{font-size:12px!important;margin:4px 8px 18px;color:#a9c6d4!important}';document.head.append(css);
r.MessagesUI335={inbox,map};
})(globalThis);
