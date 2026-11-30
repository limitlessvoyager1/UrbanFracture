from pathlib import Path
import json,subprocess,shutil
R=Path(__file__).resolve().parents[2]
run='reports242/runs/20261128T045757977Z-8a02aefa/report.json'
p=R/'reports538/crowd-runtime.json';shutil.copyfile(p,R/'reports555/crowd-current.json');subprocess.run(['git','restore','--source=HEAD','--worktree','--','reports538/crowd-runtime.json'],cwd=R,check=True)
p=R/'release555/upload.mjs';p.write_text(p.read_text(encoding='utf8').replace('reports242/runs/20261128T043159131Z-a348bf55/report.json',run),encoding='utf8',newline='\n')
(R/'reports555/REPORT.md').write_text('''# Build555 Weather app and QA investigation

Build554 deployment succeeded; all52 release object bodies previously verified. Its live campaign and Forest/Gunner/enemy art rendered. Live home exterior rendered, but held-direction browser input still does not provide reliable interior traversal. Interior live window verification remains OPEN. Document visibility was visible; attempts with physical-browser automation and IAB held key/tap input did not establish reliable doorway traversal. The existing12-state real-engine Canvas evidence for both floors and balcony remains valid for the unchanged home owners, but is not relabeled live browser proof. Local IAB preview of the new app timed out connecting to the loopback server; browser visual acceptance remains OPEN. No hardware approval inferred.

Weather app: new icon in the existing phone grid, current conditions and wind/temperature, 24 subsequent hourly forecast rows, day offsets, summary,24h high/low, sunrise06:00/sunset18:00 and12h daylight from the current celestial model. Actual extended world engine runs on a copied state; no live clock/RNG/resource advance. All four clock speeds, rate changes, paused previews, snow, midnight and expiring scripts tested. Forecast may change with story events/settings. No real-location weather service used. App UI/control fixture passes; actual browser art/layout approval is pending. Rendering/forecast performance targets remain unapproved. No combat or artwork edits.

## Exact current QA

'''+run+''':29 selected;28 executed,17 passed,11 failed, one Windows EPERM filesystem-link block,638 not executed. Decision remains Reject/blocked. New weather555 native/UI/delivery suites all passed, as did phone, environment, lighting, controller, home native/UI/balcony/training, crowd and policy checks. A separate weather555 preservation check passes for exact original engine methods (loader LF convention), unchanged home/combat owners and all47 artwork objects. It does not waive the older source-pin failures. New delivery proof verifies638 entry-loaded modules,52 objects, atomic switch and exact554 fallback with unchanged artwork and Blackline. Worker compressed3141377bytes below3145728cap.

## Failure investigation and next correction

| Gate | Finding | Required next work |
|---|---|---|
| gunner518-source | Historical commit2b2e5bccc126a898ad5448a82d627d351ce7723d lacks dist/gunner505.js. | Recover authenticated history or version an explicit replacement preservation contract. Never fabricate the historical comparison. |
| forest519-render-evidence | Historical commit eca88098cd9df3503f5520c0e7255d6159a0a8ef lacks dist/forest-grab501-view.js. | Same historical recovery/replacement-contract gate. |
| forest518-primary-contact | Disabled draft still HOLD; residual contact errors exceed readiness. | Finish source art/contact registration and actual rendering; keep candidate OFF until proven. |
| repair538-front | Available practice option leopard throws inside practice278 setup before move assertions. Other25 available setup options pass in the diagnostic. | Repair/version the leopard scenario factory/fixture; then run all target/facing/rate throw assertions. Do not skip the option. |
| repair538-legacy-air | niko-air191 imports government190 whose Broxton assertion expects armorCooldown75; current source returns120. Air checks stop in the dependency. | Isolate current Niko air coverage and verify approved current Broxton cooldown contract; no gameplay timing change made. |
| repair540-front-review | Prior review pins are stale; prior findings also remain unresolved: lift-reaction-and-hands, paired-art-consistency, continuous-animation-review. | New source-bound sequence review plus actual artistic/contact corrections; geometry alone is insufficient. |
| enemy-realistic544-coverage |1189 registered family/identity cases lack source-bound visual acceptance. | Complete per-family evidence and owner review; not1189 newly proven visual defects. |
| repair550/551/552-installed | Frozen rendered-source hashes differ from current repaired renderer/texture source. | Keep old receipts and regenerate current proofs under a versioned preservation bridge. |
| repair554-installed | Frozen554 environment156 hash changed from forecast-only API addition. | Existing new preservation check proves old methods exact; integrate fresh versioned current proof without replacing554 receipt. |
| filesystem containment | Real Windows link creation denied with EPERM. | Run the real containment check in a host allowed to create the fixture links; no waiver. |

Diagnostics:triage.json records all26 practice setups and the retained choreography findings. Earlier reports were preserved; new crowd diagnostic copied into reports555 and reports538 original restored. All original source artwork unchanged. No merge or stable/full game certification. Publication is a repair/playtest candidate only.
''',encoding='utf8',newline='\n')
print('Saved exact QA triage, open browser gates, and final publication metadata.')
