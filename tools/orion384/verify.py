from pathlib import Path
import re,json,lzma,hashlib
R=Path(__file__).resolve().parents[2];O=R/'out';D=R/'dist'
bundle=json.loads((O/'__source342-manifest.json').read_text())
packed=(O/bundle['sourceFile']).read_bytes()
assert hashlib.sha256(packed).hexdigest()==bundle['sha256']
assert bundle['revision']==bundle['sha256'][:20]
assert bundle['sourceFile']==f"__source342-{bundle['revision']}.lzma"
assert bundle['loaderFile']==f"__code342-{bundle['revision']}.js"
assert bundle['sourceFile'] in (O/bundle['loaderFile']).read_text()
table=json.loads(lzma.decompress(packed,format=lzma.FORMAT_ALONE))
for key,code in table.items():assert (D/key).read_bytes()==code.encode(),key
h=(O/'index.html').read_text()
excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded'])
source_scripts=re.findall(r'<script src="([^"?]+)(?:[^"]*)"></script>',(D/'downtown360.html').read_text())
expected=[key for key in source_scripts if key not in excluded]
calls=[json.loads(x) for x in re.findall(r'<script>UF342\(("[^"]+")\);</script>',h)]
assert calls==expected,'Parser module order/content changed'
assert all(key in table for key in calls)
assert re.findall(r'<script src="([^"]+)"></script>',h)==[bundle['loaderFile']]
assert h.index(bundle['loaderFile'])<h.index('<script>UF342(')
assert {p.name for p in O.glob('*.js')}=={bundle['loaderFile']}
assert (O/'downtown360.html').read_text()==h
assert 'game360.js' in calls and 'game.js' not in calls and 'game344.js' not in calls
for key in ['orion384.js','orion384-data.js','orion-view384.js','gamepad.js','backup365.js','support370.js','backup371.js','backup371-data.js','backup-view371.js','backup377.js','backup377-data.js','backup-view377.js','reina-stance378.js','reina381.js','reina381-data.js','reina-view381.js','reina382.js','reina382-data.js','reina-view382.js','reina383.js','reina383-data.js','reina-view383.js','backup-voice375.js','backup-view365.js','broxton-gait359.js','feastfleet-economy396.js','feastfleet-delivery397.js','feastfleet-view397.js','uptown-art-view.js','stage-panels.js','fairways-art-view.js','estates196-data.js','estates-view196.js','yacht-art-view.js','yacht-view195.js','docks-art-view.js','docks-view231.js','route74-art-view.js','route74-view197.js','prison-art-view.js','prison-view224.js','casino-art-view.js','casino-view192.js','pool-boss-view193.js','government-art-view.js','government-view182.js','mall-art-view.js','mall-view236.js','chinatown-art-view.js','chinatown-view235.js','slums-art-view.js','subway-view238.js','subway-ui238.js','subway-audio238.js','hospital-art-view.js','hospital-view314.js','hospital-mission-view315.js','rooftop-view201.js','feds-art-view.js','feds-view316.js','pcbi-view316.js']:assert key in calls,key
for name in excluded:assert name not in calls
imageCount=0
for p in (O/'assets').rglob('*'):
 if p.is_file():assert p.read_bytes()==(D/p.relative_to(O)).read_bytes(),str(p);imageCount+=1
chinatownArt=list((D/'assets/chinatown-rebuild').glob('*.avif'))
assert len(chinatownArt)==8
for p in chinatownArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert (O/'assets/chinatown-rebuild/lantern.webp').is_file()
assert not (O/'assets/chinatown').exists()
slumsArt=list((D/'assets/slums-rebuild').glob('*.avif'))
assert len(slumsArt)==17
for p in slumsArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for key in ['apartments203','dock203','floors202','merge203','store-roof202','store203','street202','streets204']:
 assert not (O/'assets'/f'slums-{key}.webp').exists()
assert (O/'assets/slums-crowd202.webp').is_file()
assert len(list((O/'assets/subway').glob('*.avif')))==10 and not list((O/'assets/subway').glob('*.webp'))
hospitalArt=list((D/'assets/hospital-rebuild').glob('*.avif'))
assert len(hospitalArt)==19
for p in hospitalArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert (O/'assets/hospital314/doors.webp').exists() and (O/'assets/hospital315-witness.webp').exists()
for key in ['main','services','floors']:assert not (O/'assets/hospital314'/f'{key}.webp').exists()
for key in ['bank-rooftop201','helicopter-pilot201']:assert (O/'assets'/f'{key}.avif').exists()
assert {'home338.js','home-completion431.js','home-training431-view.js','home-room-ui339.js'}<=set(calls)
assert {'reina-pheasant432.js','reina-pheasant432-data.js','reina-costume.js'}<=set(calls)
for name in ('home.avif','portrait.avif','embroidery.webp','home-blue.avif','portrait-blue.avif'):
 p=Path('assets/reina-pheasant432')/name
 assert (O/p).read_bytes()==(D/p).read_bytes()
assert "homeScene.value='hq-test328'" in table['game360.js']
trainingArt=Path('assets/home-training431.avif')
assert (O/trainingArt).read_bytes()==(D/trainingArt).read_bytes()
assert {'airport309.js','airport-art-view.js','style310-data.js','airport332-data.js','private-jet429-view.js'}<=set(calls)
for name in ('cabin','cockpit'):
 p=Path('assets/private-jet')/(name+'.avif')
 assert (O/p).read_bytes()==(D/p).read_bytes()
assert {'highway234.js','highway-art-view.js','highway-view234.js','highway-vehicles234-data.js'}<=set(calls)
assert {'hydro243.js','hydro-art-view.js','hydro-view243.js'}<=set(calls)
assert {'stadium237.js','stadium-art-view.js','stadium-view237.js','fans-data237.js','fans332-data.js','stadium313-data.js','baylor-view237.js','baylor-data237.js'}<=set(calls)
assert {'industrial317.js','industrial-art-view.js','industrial-view317.js',
 'industrial-plants428-data.js','industrial-plants428.js','industrial-plants428-view.js'}<=set(calls)
plantArt=list((D/'assets/industrial-plants').glob('*.avif'))
assert len(plantArt)==6
for p in plantArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
industrialArt=list((D/'assets/industrial-rebuild').glob('*.avif'))
assert len(industrialArt)==13
for p in industrialArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert {p.name for p in (O/'assets/industrial317').iterdir()}=={'freight.webp'}
assert (O/'assets/industrial330/storage.webp').is_file()
assert 'nightclub76.webp' not in table['game360.js'] and not (O/'assets/nightclub76.webp').exists()
stadiumArt=list((D/'assets/stadium-rebuild').glob('*.avif'))
assert len(stadiumArt)==13
for p in stadiumArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
legacyStadium={p.name for p in (D/'assets/stadium').glob('*.webp') if p.name.startswith(('fans','baylor-'))}
assert len(legacyStadium)==21 and {p.name for p in (O/'assets/stadium').iterdir()}==legacyStadium
assert {p.name for p in (O/'assets/stadium313').iterdir()}=={'idle.webp','run.webp'}
for p in (D/'assets/enemies313').glob('baylor*.webp'):assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
hydroArt=list((D/'assets/hydro-rebuild').glob('*.avif'))
assert len(hydroArt)==8
for p in hydroArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert not (O/'assets/hydro').exists()
assert 'club-vip76.webp' not in table['game360.js'] and 'club-vip76.webp' not in h
assert not (O/'assets/club-vip76.webp').exists() and (D/'assets/club-vip76.webp').exists()
assert "interior(c,g,'club',g.zone===6?2:g.hotelRoute?1:0)" in table['downtown-view351.js']
highwayArt=list((D/'assets/highway-rebuild').glob('*.avif'))
assert len(highwayArt)==6
for p in highwayArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert {p.name for p in (O/'assets/highway').iterdir()}=={'vehicles234.webp'}
airportArt=list((D/'assets/airport-rebuild').glob('*.avif'))
assert len(airportArt)==16
for p in airportArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert {p.name for p in (O/'assets/style310').iterdir()}=={'traffic.webp','travelers.webp'}
fedsArt=list((D/'assets/feds-rebuild').glob('*.avif'))
assert len(fedsArt)==10
for p in fedsArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert not (O/'assets/feds316/office.webp').exists()
for p in (D/'assets/pcbi316').glob('*.webp'):assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
mallArt=list((D/'assets/mall-rebuild').glob('*.avif'))
assert len(mallArt)==22
for p in mallArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for name in ['shutter','planter']:assert (O/'assets/mall-rebuild'/f'{name}.webp').is_file()
for p in (D/'assets/mall').glob('prop-*236.webp'):assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for name in ['appliance280','chair280','table306']:assert (O/'assets/mall'/f'{name}.webp').is_file()
governmentArt=list((D/'assets/government-rebuild').glob('*.webp'))
assert len(governmentArt)==16
for p in governmentArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for name in ['street','court','office']:assert not (O/'assets'/f'government-{name}182.webp').exists()
for name in ['dirk182.webp','emergency182.webp']:assert (O/'assets'/name).read_bytes()==(D/'assets'/name).read_bytes()
casinoArt=list((D/'assets/casino-rebuild').glob('*.webp'))
assert len(casinoArt)==14
for p in casinoArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for name in ['floor','suite','pool']:assert not (O/'assets'/f'casino-{name}192.webp').exists()
prisonArt=list((D/'assets/prison-rebuild').glob('*.webp'))
assert len(prisonArt)==20
for p in prisonArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert (O/'assets/prison/guard331.webp').read_bytes()==(D/'assets/prison/guard331.webp').read_bytes()
assert not list((O/'assets/prison').glob('*227.webp'))
roadArt=list((D/'assets/route74-rebuild').glob('*.webp'))
assert len(roadArt)==10
for p in roadArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for key in ('woods','stop','homes'):
 name=f'assets/route74-{key}197.webp'
 assert (D/name).is_file() and not (O/name).exists()
docksArt=list((D/'assets/docks-rebuild').glob('*.webp'))
assert len(docksArt)==17
for p in docksArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert (D/'assets/docks').is_dir() and not (O/'assets/docks').exists()
for p in (D/'assets/yacht-rebuild').glob('*.webp'):assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for p in (D/'assets').glob('arthur195-*.webp'):assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert (D/'assets/yacht-city195.webp').exists() and not (O/'assets/yacht-city195.webp').exists()
assert (O/'assets/reina354/dive.webp').read_bytes()==(D/'assets/reina354/dive.webp').read_bytes()
for asset in ['assets/reina396/katana-dive.webp','assets/reina396/kip.webp']:assert (O/asset).read_bytes()==(D/asset).read_bytes()
assert 'assets/reina396/katana-dive.webp' in table['katana355-data.js']
assert 'assets/reina396/kip.webp' in table['reina354-data.js']
for asset in ['assets/recording312/weapons.webp','assets/recording313/reina-downstab.webp']:assert (D/asset).exists() and not (O/asset).exists()
for p in (D/'assets/feastfleet397').glob('*.webp'):assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for p in (D/'assets/fairways-rebuild').glob('*.webp'):assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
for pattern in ['estates-citizens196-*.webp','estates-cart196-*.webp']:
 for p in (D/'assets').glob(pattern):assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()
assert 'data-bundled-scenery' in h
expanded=sum(((p.stat().st_size+511)//512)*512+512 for p in O.rglob('*') if p.is_file())+sum(512 for p in O.rglob('*') if p.is_dir())+1024
assert expanded<268435456,expanded
q={'passed':True,'sourceRevision':bundle['revision'],'exactSourceStrings':len(table),'parserOrderedModuleCalls':len(calls),'externalTransportScripts':1,'allRetainedArtByteIdentical':True,'exactRetainedAssetFiles':imageCount,'expandedTarEstimateBytes':expanded,'capBytes':268435456,'zipScope':'Downtown, Uptown, Fairways Estates, Route 74, yacht, Docks, Prison, Casino, Government Sector, Shopping Mall, Chinatown, Slums, Hospital, Feds Office, Airport, Highway, Hydroelectric Power Station, Rhinos Stadium and Industrial District playtest; full game source retained in dist','physicalController':'not tested'}
(R/'reports384/package-verification.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
