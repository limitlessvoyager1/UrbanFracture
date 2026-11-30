from pathlib import Path
import json,shutil,subprocess,hashlib
R=Path(__file__).resolve().parents[2];run='reports242/runs/20261128T120328752Z-1998064e/report.json';q=json.loads((R/run).read_text(encoding='utf8'))
assert q['counts']['passed']==34 and q['counts']['failed']==6 and q['counts']['blocked']==0 and not q['sourceChangedDuringTests']
shutil.copyfile(R/'reports538/crowd-runtime.json',R/'reports557/crowd-qa-final.json');subprocess.run(['git','restore','--source=HEAD','--worktree','--','reports538/crowd-runtime.json'],cwd=R,check=True)
p=R/'release557/upload.mjs';p.write_text(p.read_text(encoding='utf8').replace('reports242/runs/20261128T053314292Z-db2945e5/report.json',run),encoding='utf8',newline='\n')
screens={p.relative_to(R).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in (R/'reports557/live556/browser').glob('*')}
(R/'reports557/live556/observations.json').write_text(json.dumps({'build':556,'deployment':'succeeded/ready','releaseBodies':52,'observations':['Build556 visible after reload','Living room12:00 clear,12:00 rain,23:00 clear,23:00 rain','Rain confined to interior glazing; floors dry','Full native front-door and east-stair traversal to bedroom','Bedroom12:00 rain and23:00 rain through door/window glazing','Second-story balcony12:00 rain and23:00 rain across exterior scene','Restore live world confirmed original14:01/14:05 clear state','Realistic Marcus ordinary punches observed; old pixel fallback still observed during combat, visible native history included kick targeting Gunner','Support stances held over successive live knockdown captures; primary action continued'],'limits':['Controlled world previews on the deployed isolated home; not a naturally observed24-hour weather cycle','Sparse live combat screenshots cannot certify every action frame or prove exact admission timing','New Marcus low kick is a557 candidate until separately verified live'],'screenshotsAndNotesSHA256':screens,'githubStackMerged':False},indent=2)+'\n',encoding='utf8',newline='\n')
(R/'reports557/REPORT.md').write_text('''# Build556 live verification and557 correction candidate

Build556 is live: Sites deployment succeeded/ready and all52 release bodies passed exact-content verification. Browser reload displayed556 and actual combat played. No GitHub stack merge.

## Reina live rain/night checks completed

Physically traversed front door -> kitchen -> living area -> full east staircase -> bedroom -> second-story balcony. In the deployed isolated-home Window preview, compared living-room clear day/rainy day/clear night/rainy night. Rain draws through window glazing and stays off interior floors; exterior darkens at night while interior fixtures stay lit. Bedroom12:00 rain and23:00 rain also clip to glazing. Balcony12:00/23:00 rain remains active across the exterior city view. Restoring returned the original live world time/weather. Eight browser screenshots and their hashes are retained under live556; this is controlled live preview evidence, not a naturally occurring full-day forecast observation. The current12-state native Canvas rain/snow/day/night/lightning proof also passes separately.

## Marcus and wake waits

Live ordinary Marcus punches retained realistic artwork, but combat still exposed a pixel-art body. Visible native AI history recorded a kick targeted at Gunner, omitted from556 mapping.557 adds a dedicated eight-frame realistic low kick with the same identity, costume, tattoos and scale; fixed rear-sole anchors; transparent source PNG copied exactly into canonical artwork. Native kick damage, hitbox, range, target, admission and clocks are unchanged.54 actual phase/facing captures pass. The existing uppercut still reuses punch-family artwork: proper uppercut choreography and unknown action families are not certified. Built-in image_gen reference/prompt/provenance is in source-art/repair557/PROVENANCE.md.

Successive live knockdown screenshots show settled support stances without constant foot cycling, while the primary can continue a commitment. Native556 traces reduced moving wait frames about70%; intentional approach/separation remains. Current12 crowd scenarios retain budget<=3, commitments<=2, attacks and arena bounds. A separate10-second native no-input Forest diagnostic recorded all accepted player damage with down=0, flight=false and wakePending=false; sparse live screenshots alone could not establish damage timing. No new damage/wake rule was changed.

## Current-source evidence and QA corrections

13 current proof modules pass, plus the separate production-maul proof:224 gait cases,10 Talon core cases,20 Forest cases/154 captures,16 Niko captures,520 front-contact samples,104 ankle-contact cases,4 held cases,4 dog-release captures,39 wet composites,32 continuous194-frame sequences,10 Forest ground/getup poses,6 rear-maul tasks and12 standing/ground maul tasks with434 captures/zero skips. These are source/render/contact diagnostics, not blanket artistic acceptance. Current home world rendering passes12 states without advancing clock/RNG.

Eight catalog commands now use explicit versioned fixtures in contracts557.json:550/551/552/554 installed proofs,555/556 delivery,556 Marcus receipt and500 registry. All original tests and the first14-failure run remain intact with hashes. The registry correction permits only exact known LF/CRLF digests, two previously recorded550 mappings and two exact hash-verified516 private-artwork relocations. Negative checks still fail closed. No substantive artistic/history gate is remapped. The real filesystem fixture passed13 checks outside the sandbox; its earlier EPERM receipt stays saved.

## Exact final QA

'''+run+'''
Tested source:'''+q['testedCommit']+'''. Inputs unchanged during execution.40 executed:34 passed,6 failed,0 blocked;637 not executed. Recommendation remains Reject; acceptance/full-game certification is blocked.

| Remaining failure | Required next work |
|---|---|
| gunner518-source | Recover authentic missing historical gunner505.js or approve a versioned replacement preservation contract. Never fabricate old Git contents. |
| forest519-render-evidence | Same historical-source gap for forest-grab501-view.js; fresh current proof does not reconstruct history. |
| forest518-primary-contact | Disabled518 primary draft remains HOLD: endpoint residuals5–12.6units in three cases. Finish art/contact registration before enabling. |
| repair538-legacy-air | Old government dependency expects Broxton cooldown75 instead of current120; current isolated Niko air suite passes separately. Owner-approved balance contract is still needed before treating the legacy expectation as superseded. |
| repair540-front-review | Old review pins stale and lift/reaction/hands, paired-art and continuous artistic findings remain unaccepted. New geometry/sequence proofs do not award artistic approval. |
| enemy-realistic544-coverage |1189 family/identity cells still lack source-bound acceptance. Evidence coverage, not1189 newly proven visual defects. |

Hardware, performance and full visual/owner certification remain separate. The first39-suite run had25passed/14failed and is retained; no failure receipt was overwritten. Candidate delivery proof verifies53 exact objects,638 installed entry modules, atomic activation, exact556 fallback and unchanged previous47 artwork objects plus one new lossless PNG. Compressed Worker3142278bytes below3145728cap. Private asset upload/live body verification is queued at publication; fresh live557 kick review remains pending until deployment succeeds. No merge.
''',encoding='utf8',newline='\n')
print('Saved final34/6 QA and live556 home/Marcus/wake findings; preserved first failed run and original crowd receipt.')
