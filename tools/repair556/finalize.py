from pathlib import Path
import json,shutil,subprocess
R=Path(__file__).resolve().parents[2];run='reports242/runs/20261128T053314292Z-db2945e5/report.json'
shutil.copyfile(R/'reports538/crowd-runtime.json',R/'reports556/crowd-current.json')
subprocess.run(['git','restore','--source=HEAD','--worktree','--','reports538/crowd-runtime.json'],cwd=R,check=True)
p=R/'release556/upload.mjs';p.write_text(p.read_text(encoding='utf8').replace('reports242/runs/20261128T045757977Z-8a02aefa/report.json',run),encoding='utf8',newline='\n')
(R/'reports556/REPORT.md').write_text('''# Build556 repair candidate and Build555 live verification

## Observed live Build555

Sites deployment succeeded/ready. The private uploader verified all52 exact release bodies. In the signed-in browser, reload displayed Build555. Smartphone Weather opened and displayed24 subsequent hourly rows plus header, current22:55 Overcast54°F/8mph, midnight/day offsets, a cloudy-to-rain forecast,71°F high/47°F low, sunrise06:00/sunset18:00 and12h daylight. Refresh worked, Back returned to the phone grid and closing returned to the title. These are in-game values, not real-location weather. An initial click timed out during large artwork loading; the later successful interaction does not establish a forecast-calculation failure.

Reina live rain/night window checks remain OPEN. Prior live traversal established a daylight interior, but no live rain/night transition was observed. The12 controlled actual-engine Canvas states in reports554/home remain separate from browser certification. New test-only Window preview controls in the isolated home can select day/night clear/rain and restore the exact original world object. They are absent from normal campaign homes. Native UI checks passed all four states and restoration. New live browser review is required after publication; no claim that this was already finished on555.

## Repairs

- Marcus registered realistic attack, anti-air, step, feint and guard source selection replaces old-body fallbacks for the audited action names.48 real-Canvas phase/facing samples retain appearance and preserve positions, damage clocks and RNG. The uppercut reuses the existing punch family: proper uppercut choreography and complete all-family certification remain unresolved. Unknown actions still delegate to their existing owners; no blanket all-Marcus visual certification.
- Nearby eligible support enemies settle during hero knockdown/wake response. Primary attackers, commitments, paired states, distant approaches and separation needs retain behavior. Actual moving wait frames across30/60/120Hz dropped from171/351/705 to47/130/189. Remaining legal movement is expected. No stationary-foot false positive was observed in these traces. Three-point threat budget, maximum two commitments and native wake-response timing remain unchanged.
- Explicit practice Leopard creation now works while normal campaign eligibility remains restricted. Original repair538-front checks pass all26 options, both directions,30/60/120Hz and interruption/single-contact assertions. No target was skipped.
- Current Niko air checks are isolated from the unrelated old Broxton cooldown assertion. Existing ordinary mount timeout is4s and emits no heavy-only grabBreak; this is documented observation, not balance approval. Legacy fixture/failure remains intact.
- Forecast yields cooperatively while advancing a copied simulation; live state and RNG stay unchanged. Weather keyboard/controller scrolling and loading/cancellation states are tested. The original555 UI fixture is archived separately. No source artwork changed or degraded.

## Exact QA and acceptance blockers

Run: '''+run+'''
Tested source:c67da8336877a0d898aa8a0dd1aebbc77d4c2fc3. Inputs unchanged during execution.35 selected;34 executed,23 passed,11 failed,1 Windows filesystem-link EPERM block,638 not executed. Decision remains Reject/blocked, not certified.

All six new556 suites pass: native, home UI, current Niko air, delivery, preservation and current48-capture receipt. Original front-throw suite now passes. Weather555 native/UI, controller, phone, world/lighting, home native/UI/balcony/training, crowd, QA policy and QA460 checks pass. Delivery verifies52objects,638 installed entry modules, atomic activation and exact555 fallback. Compressed Worker3141799bytes below3145728cap. All47 artwork objects unchanged.

| Remaining failed/blocked gate | Investigation / next required work |
|---|---|
| gunner518-source / forest519-render-evidence | Historical commits lack required files. Recover authentic history or approve a versioned replacement contract; no fabricated comparisons. |
| forest518-primary-contact | Disabled draft remains HOLD. Finish contact/art registration and actual rendering before enabling. |
| repair538-legacy-air | Old imported government contract expects Broxton75s cooldown, current source120s. New Niko check passes separately; old failure is not waived. |
| repair540-front-review | Prior pins stale, but lift/reaction/hands, paired art and continuous-animation findings remain substantive. Requires fresh full-sequence visual work. |
| enemy-realistic544-coverage |1189 family/identity cases lack source-bound acceptance. This is evidence coverage, not1189 newly proven visual defects. |
| repair550/551/552/554-installed | Frozen source pins differ from current repaired owners. Current preservation and Marcus evidence do not replace complete gait/contact/maul/home render recapture. Preserve old receipts and regenerate full versioned proofs. |
| weather555-delivery | Frozen555 comparison expects555 installed bodies;556 intentionally differs. Separate556 delivery passes. Preserve555 receipt and failure, do not edit its expectations. |
| qa242-filesystem-containment | Windows denies actual fixture link creation with EPERM. Must run real check on permitted host. No simulated pass. |
| Manual/visual/performance | Live home rain/night, continuous animation/contact, hardware and broader performance/full-game certification remain open. |

Earlier frozen evidence and artwork remain unchanged. The updated crowd diagnostic is copied here and the original reports538 file restored. Publication is a repair playtest candidate only. GitHub stack remains unmerged.
''',encoding='utf8',newline='\n')
print('Saved556 exact QA, browser observations, preserved evidence and unresolved blockers.')
