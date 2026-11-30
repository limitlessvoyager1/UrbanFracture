from pathlib import Path
R=Path(__file__).resolve().parents[2]
p=R/'dist/environment156.js'
s=p.read_text()
anchor="if(typeof module!=='undefined')module.exports=$23.UrbanEnvironment156;"
assert s.count(anchor)==1
addition='''// A forecast runs the actual engine on an isolated snapshot; never advance the live world.
$23.UrbanEnvironment156.forecast555=function(source){
 if(!source?.effective||!source?.rng)throw Error('World weather is not ready');
 const preview=Object.create(Object.getPrototypeOf(source));
 for(const [key,value]of Object.entries(source))preview[key]=key==='config'?value:value&&typeof value==='object'?clone(value):value;
 preview.rng=new Random(source.rng.state);preview._cached=null;
 const current=preview.effective(),startHour=current.hour,startDay=current.day||0;
 const held=!!preview.overrides.clockPaused||preview.overrides.clockRate===0;
 if(held)preview.setOverride({clockPaused:false,clockRate:1});
 const rate=preview.overrides.clockRate>0?preview.overrides.clockRate:1;
 const perHour=preview.clockDaySeconds()/24/rate;
 const rows=[];
 for(let i=0;i<=24;i++){
  if(i)preview.advance(perHour);
  const e=preview.effective();
  rows.push({offset:i,hour:e.hour,dayOffset:(e.day||0)-startDay,weather:e.weather,
   label:$23.UrbanEnvironment156.weatherLabel(e.weather,e.hour),temperatureF:e.temperatureF??null,
   windMph:e.windMph??e.windSpeedTarget??0,rain:e.rain||0,snow:e.snow||0,cloud:e.cloud,humidity:e.humidity??null});
 }
 const first=rows[0],next=rows.find(q=>q.weather!==first.weather),temps=rows.map(q=>q.temperatureF).filter(Number.isFinite);
 const wet=first.snow>.05?'Snow may make exposed surfaces slippery.':first.rain>.05?'Rain is falling across exposed streets.':first.windMph>=25?'Strong winds outside; expect gusty conditions.':'Conditions are calm across the city.';
 return {rows,current:first,sunrise:6,sunset:18,daylightHours:12,heldClock:held,
  high:temps.length?Math.max(...temps):null,low:temps.length?Math.min(...temps):null,
  summary:wet+(next?' '+next.label+' is expected in about '+next.offset+' in-game hour'+(next.offset===1?'':'s')+'.':' '+first.label+' continues through the next 24 in-game hours.'),
  note:'Based on the current world state. Story events and changed weather settings may alter the outlook.'};
};
'''
p.write_text(s.replace(anchor,addition+anchor),newline='\n')
p=R/'dist/phone323.js';s=p.read_text();anchor="const apps=[["
assert s.count(anchor)==1
s=s.replace(anchor,"const apps=[['weather','Weather','#3686bc','M6 21h17a5 5 0 0 0 0-10 8 8 0 0 0-15-1 6 6 0 0 0-2 11 M13 25l-2 3m9-3-2 3','Prime City forecast'],[")
# Keep existing app order and controller selection stable: insert Weather at the end.
weather="['weather','Weather','#3686bc','M6 21h17a5 5 0 0 0 0-10 8 8 0 0 0-15-1 6 6 0 0 0-2 11 M13 25l-2 3m9-3-2 3','Prime City forecast'],"
s=s.replace(weather,'',1)
needle="'Your current objective']];";assert s.count(needle)==1
s=s.replace(needle,"'Your current objective'],"+weather[:-1]+"];")
# Register before mount. DOM text nodes avoid interpolating external strings into HTML.
anchor="const icon=a=>"
addition='''function weather555(panel,{game}){
 const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
 const clock=h=>{const m=Math.floor(((h%24+24)%24)*60+.00001);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
 function draw(){panel.replaceChildren();let f;try{f=r.UrbanEnvironment156.forecast555(game.environment156);}catch{panel.append(el('p','World weather is not ready. Start a scene and try again.'));return;}
  panel.append(el('p','PRIME CITY · IN-GAME WEATHER','p323-kicker'),el('h2',f.current.label),el('p',clock(f.current.hour)+' · '+(f.current.temperatureF===null?'Temperature unavailable':Math.round(f.current.temperatureF)+'°F')+' · Wind '+Math.round(f.current.windMph)+' mph'),el('p',f.summary));
  const facts=el('dl',null,'weather555-facts');
  for(const [k,v]of [['Sunrise',clock(f.sunrise)],['Sunset',clock(f.sunset)],['Daylight',f.daylightHours+' hours'],['24h high / low',f.high===null?'Unavailable':Math.round(f.high)+'° / '+Math.round(f.low)+'°F']])facts.append(el('dt',k),el('dd',v));
  panel.append(facts,el('h3','Next 24 in-game hours'));
  const table=el('table',null,'weather555-hours');table.setAttribute('aria-label','Next 24 in-game hours forecast');
  const head=el('thead'),hr=el('tr');for(const label of ['Time','Conditions','°F / wind']){const th=el('th',label);th.setAttribute('scope','col');hr.append(th);}head.append(hr);table.append(head);const body=el('tbody');
  for(const q of f.rows.slice(1)){const row=el('tr');row.append(el('th',clock(q.hour)+(q.dayOffset?' +'+q.dayOffset+'d':'')),el('td',q.label),el('td',(q.temperatureF===null?'—':Math.round(q.temperatureF))+'° · '+Math.round(q.windMph)+' mph'));row.firstChild.setAttribute('scope','row');body.append(row);}table.append(body);panel.append(table);
  if(f.heldClock)panel.append(el('p','Clock preview is paused. Forecast shows the next 24 hours after the clock resumes.'));
  panel.append(el('p',f.note));const refresh=el('button','Refresh forecast');refresh.type='button';refresh.onclick=draw;panel.append(refresh);
 }draw();
}
z6.set('weather',weather555);
'''
assert s.count(anchor)==1;s=s.replace(anchor,addition+anchor)
s=s.replace('const z10=`','const z10=`.weather555-facts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:20px 0}.weather555-facts dd{margin:0;text-align:right}.weather555-hours{width:100%;border-collapse:collapse;font:14px/1.4 system-ui}.weather555-hours th,.weather555-hours td{padding:10px 4px;text-align:left;border-bottom:1px solid #ffffff26}.weather555-hours thead th{font-size:14px;color:#a8e9ec}.weather555-hours tbody th{white-space:nowrap;font-weight:500}.p323 [data-content] p,.p323 [data-content] dl{font-size:16px;line-height:1.5}')
p.write_text(s,newline='\n')
print('Installed read-only actual-engine forecast and smartphone Weather app.')
