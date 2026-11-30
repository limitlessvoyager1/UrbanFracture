"""Reproducible Nightshade348 Downtown review artifact; full campaign stays in editable dist."""
from pathlib import Path
import subprocess,re,json,shutil
R=Path(__file__).resolve().parents[2]
subprocess.run(['python',str(R/'tools/resolution342/build.py')],cwd=R,check=True)
out=R/'out'
exclude={'style310.js','airport-view309.js','airport-weather312.js','airport-view312.js','reina312-data.js','reina-view312.js','reina-dive313-data.js','reina-view313.js','unique311-data.js','unique-view311.js'}
h=(R/'dist/downtown360.html').read_text(encoding="utf8")
h=re.sub(r'<script src="([^"?]+)(?:\?[^\"]*)?"></script>',lambda m:'' if m[1] in exclude else m[0],h)
# External stub URLs and their parser-time loader are tied to the exact packed source bytes.
bundle=json.loads((out/'__source342-manifest.json').read_text(encoding="utf8"));revision=bundle['revision']
h=re.sub(r'(<script src=")([^"?]+)([^"]*)("></script>)',lambda m:m[1]+m[2]+m[3]+('&' if '?' in m[3] else '?')+'r342='+revision+m[4],h)
# Only the declared entry point ships. Unsupported legacy pages must not expose removed asset paths.
for f in out.glob('*.html'):f.unlink()
(out/'index.html').write_text(h);(out/'downtown360.html').write_text(h)
for name in ['hydro']:
 p=out/'assets'/name
 if p.exists():shutil.rmtree(p)
# Only the stadium's original character assets ship alongside the rebuilt scenery.
for asset in (out/'assets/stadium').glob('*.webp'):
 if not asset.name.startswith(('fans','baylor-')):asset.unlink()
# Keep the native wheel and traveler sprites. Other Style310 masters are source-only.
for asset in (out/'assets/style310').glob('*'):
 if asset.name not in {'traffic.webp','travelers.webp'}:asset.unlink()
# The shared renderers select new background art. Their legacy fallback masters remain in dist.
h=h.replace('<html lang="en">','<html lang="en" data-bundled-scenery>',1)
for entry in ['index.html','downtown360.html']:
 (out/entry).write_text(h)
for key in ['avenue','front','spa','rear','club','golf','tennis','court']:
 (out/'assets'/f'estates-{key}196.webp').unlink()
# The classic Docks plates remain available to the source-only inspector.
shutil.rmtree(out/'assets/docks')
# Historical prison scenery stays in dist; the current guard atlas still ships.
for p in (out/'assets/prison').glob('*227.webp'):p.unlink()
for name in ['floor','suite','pool']:
 (out/'assets'/f'casino-{name}192.webp').unlink()
for name in ['street','court','office']:
 (out/'assets'/f'government-{name}182.webp').unlink()
# Keep live kiosks, arcade cabinets and crowd furnishings; old backgrounds stay in dist.
for name in ['arcade236','department236','department280','door280','electronics236','foodcourt236','gallery280','italian236','jewelry236','lot236','lower236','maintenance236','pharmacy236','roof236','upper236','upper306']:
 (out/'assets/mall'/f'{name}.webp').unlink()
# Preserve the highway vehicle and trailer sprites. The older scenery remains available in dist.
for key in ['approach','roadworks','trailer','junction']:(out/'assets/highway'/f'{key}234.webp').unlink()
# The renovated Midnight VIP room is served by DowntownView351's current club atlas.
(out/'assets/club-vip76.webp').unlink()
(out/'assets/nightclub76.webp').unlink()
# The district uses its new scenery while retaining the freight train and storage props.
(out/'assets/industrial317/district.webp').unlink()
# Keep the original Feds office atlas for source-only inspectors.
(out/'assets/feds316/office.webp').unlink()
# Keep legacy Hospital plates and floor atlases for source inspectors.
for key in ['main','services','floors']:(out/'assets/hospital314'/f'{key}.webp').unlink()
# Use compact native-size Subway textures for the Slums campaign handoff.
for p in (out/'assets/subway').glob('*.webp'):p.unlink()
# Keep native Slums civilians, props and combat art. Legacy scenery remains in dist.
for key in ['apartments203','dock203','floors202','merge203','store-roof202','store203','street202','streets204']:
 (out/'assets'/f'slums-{key}.webp').unlink()
(out/'assets/open-apartment337.webp').unlink()
# Keep the Chinatown legacy plates in dist for source-only fixtures.
shutil.rmtree(out/'assets/chinatown')
for key in ['woods','stop','homes']:
 (out/'assets'/f'route74-{key}197.webp').unlink()
for name in ['uptown-block-a155','uptown-block-b155','uptown-block-c155','mall-a155','mall-b155']:
 (out/'assets'/f'{name}.webp').unlink()
# Superseded facade atlases are not preloaded by the350 entry. Historical source stays intact.
for name in ['streets.webp','nightstreets.webp','hotel.webp','frontages.webp']:
 p=out/'assets/downtown345'/name
 if p.exists():p.unlink()
for name in ['grand-hotel-lobby96.webp','hotel-kitchen72.webp']:
 p=out/'assets'/name
 if p.exists():p.unlink()
# Replaced Broxton atlases remain in source history, not the bounded review package.
for old in ['broxton356','broxton357','broxton358']:
 p=out/'assets'/old
 if p.exists():shutil.rmtree(p)
# Browser controller links point back to the same supported entry point.
(out/'START-WINDOWS.bat').write_text('@echo off\r\ncd /d "%~dp0"\r\necho Open http://127.0.0.1:8000/ in Chrome or Edge.\r\necho Keep this window open while playing. Press Ctrl+C to stop.\r\npy -m http.server 8000 --bind 127.0.0.1\r\npause\r\n')
(out/'START-MAC-LINUX.sh').write_text('#!/bin/sh\ncd "$(dirname "$0")"\npython3 -m http.server 8000 --bind 127.0.0.1\n')
(out/'READ-ME.txt').write_text('URBAN FRACTURE / CAMPAIGN REVIEW BUILD\nRequires Python 3 and Chrome/Edge. Unzip fully. Windows: double-click START-WINDOWS.bat, then open http://127.0.0.1:8000/ . macOS/Linux: run sh START-MAC-LINUX.sh. Do not use file://. Connect DualSense to YOUR computer, open this local URL in YOUR browser, press a face button, then Options. Use Auto layout; DSX users select virtual Xbox device. Physical hardware remains unverified.\n\nExperimental review build; not stable certification. Full game source is preserved separately. Use Scene Select to play Downtown, Uptown, Fairways Estates, Route 74, Arthur Sterling’s yacht, the Docks, the Prison, the Casino, the Government Sector, the Shopping Mall, Chinatown, the Slums, the Hospital, the Prime City Feds Office, Prime City International Airport, the Highway, the Hydroelectric Power Station, Rhinos Stadium, or the Industrial District. New animation poses still require complete artistic review.\n\nNightshade default: Square/J attack; X/K jump; Triangle/L special; Circle/Q dodge; L1/B block; R1/C counter; L2/G grab; R3/E pickup; hold/release Attack charge; Options/P pause. Existing Reina and Broxton selection remains available.\n')
proof={'scope':'Downtown, Uptown, Fairways Estates, Route 74, yacht, Docks, Prison, Casino, Government Sector, Shopping Mall, Chinatown, Slums, Hospital, Feds Office, Airport, Highway, Hydroelectric Power Station, Rhinos Stadium and Industrial District review build; prior entry points retained','excludedPresentationScripts':sorted(exclude),'expandedFilesBytes':sum(p.stat().st_size for p in out.rglob('*') if p.is_file()),'retainedImageCount':len(list((out/'assets').rglob('*.webp')))}
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')
print(json.dumps(proof))

for path in ['assets/broxton359/walk.webp','assets/broxton359/run.webp','assets/backup365/call.webp']:
 p=out/path
 if p.exists():p.unlink()
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')
print(json.dumps(proof))

# Superseded run artwork remains editable in dist, excluded only from bounded deployment.
p=out/'assets/broxton366/run.webp'
if p.exists():p.unlink()
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

p=out/'assets/broxton367/run.webp'
if p.exists():p.unlink()
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

for stale in ['assets/broxton366/walk.webp','assets/broxton368/run.webp']:
 p=out/stale
 if p.exists():p.unlink()
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

for directory in sorted((p for p in out.rglob('*') if p.is_dir()),key=lambda p:len(p.parts),reverse=True):
 if not any(directory.iterdir()):directory.rmdir()
proof['retainedImageCount']=len(list((out/'assets').rglob('*.webp')))
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

# These older yacht backgrounds only serve the legacy inspector.
for name in ['yacht-city195.webp','yacht-deck195.webp','yacht-lounge195.webp']:
 p=out/'assets'/name
 if p.exists():p.unlink()
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

# Superseded stance / rebar masters remain editable; no runtime references use these older atlases.
for asset in ['assets/reina378/foundation.webp','assets/backup377/enforcer.webp']:
 p=out/asset
 if p.exists():p.unlink()
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

# Independently tiled upper facade is no longer drawn.
p=out/'assets/agent363/upper.webp'
if p.exists():p.unlink()

# Superseded Orion205 images are not loaded when the384 body is present.
p=out/'assets/orion205'
if p.exists():shutil.rmtree(p)
# Use the compact full-size rooftop and aircraft images for the Hospital's bank approach.
for asset in ['assets/bank-rooftop201.webp','assets/helicopter-pilot201.webp']:
 p=out/asset
 if p.exists():p.unlink()
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

# Legacy Reina312/313 importers are already excluded. Current downward stab uses Reina354 art.
assert {"reina312-data.js","reina-view312.js","reina-dive313-data.js","reina-view313.js"} <= exclude
assert (R/"dist/assets/reina354/dive.webp").exists()
for asset in ["assets/recording312/weapons.webp","assets/recording313/reina-downstab.webp"]:
 p=out/asset
 if p.exists():p.unlink()

# Retain the original rare dive source beneath the active Katana355 replacements.
assert (out/'assets/reina354/dive.webp').exists()
# The bounded entry cannot request these transport stubs. All source strings remain packed.
retained=set(re.findall(r'<script src="([^"?]+)',h))
for p in out.glob('*.js'):
 if p.name not in retained and p.name!=bundle['loaderFile']:p.unlink()

# Lossless parser transport: exact original module strings, in the same synchronous order.
# A single content-addressed loader replaces redundant per-module network stubs.
module_pattern=r'<script src="([^"?]+)[^"]*"></script>'
modules=re.findall(module_pattern,h)
assert len(modules)==len(re.findall(r'<script[^>]*src=',h))
assert all((R/'dist'/name).is_file() for name in modules)
compiled=re.sub(module_pattern,lambda m:'<script>UF342('+json.dumps(m[1])+');</script>',h)
first=compiled.index('<script>UF342(')
compiled=compiled[:first]+'<script src="'+bundle['loaderFile']+'"></script>'+compiled[first:]
(out/'index.html').write_text(compiled)
(out/'downtown360.html').write_text(compiled)
for p in out.glob('*.js'):
 if p.name!=bundle['loaderFile']:p.unlink()
proof['parserOrderedModuleCalls']=len(modules)
proof['externalTransportScripts']=1
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

# The Downtown entry uses the current Nova portrait. The historical portrait stays in dist.
legacy_nova_portrait = 'nova-portrait81.webp'
assert legacy_nova_portrait not in h
assert all(legacy_nova_portrait not in (R/'dist'/name).read_text(encoding="utf8") for name in modules)
(out/'assets'/legacy_nova_portrait).unlink(missing_ok=True)
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')

# The original Nightshade346 review page is outside this package.
# The current modules use different sweep, strike and vault sheets.
unused_nightshade_review_art = (
    'assets/nightshade346/hero-sweep.webp',
    'assets/nightshade346/hero-baton-stroke.webp',
    'assets/nightshade346/grapple-vault.webp',
)
current_source = h + "\n".join((R/'dist'/name).read_text(encoding="utf8") for name in modules)
for asset in unused_nightshade_review_art:
    assert Path(asset).name not in current_source
    (out/asset).unlink(missing_ok=True)
proof['expandedFilesBytes']=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
(R/'reports384/package.json').write_text(json.dumps(proof,indent=2)+'\n')
