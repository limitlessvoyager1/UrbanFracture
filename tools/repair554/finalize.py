from pathlib import Path
import json, shutil, subprocess
R=Path(__file__).resolve().parents[2]
run='reports242/runs/20261128T043159131Z-a348bf55/report.json'
# Keep new diagnostics separately; leave earlier source-bound receipts intact.
paths=['reports538/crowd-runtime.json','reports552/reviewed/niko/front-contact-matrix.json','reports552/reviewed/niko/marcus-render543.json','reports552/reviewed/niko/opponent-contact-matrix.json']
for name in paths:
 p=R/name; dest=R/'reports554/final-qa-generated'/name
 dest.parent.mkdir(parents=True,exist_ok=True); shutil.copyfile(p,dest)
subprocess.run(['git','restore','--source=HEAD','--worktree','--',*paths],cwd=R,check=True)
p=R/'release554/upload.mjs'
p.write_text(p.read_text().replace('reports242/runs/20261128T034930366Z-175d9009/report.json',run),newline='\n')
(R/'reports554/ACCEPTANCE.md').write_text('''# Build 554 repair candidate

This is a partial repair candidate, not game certification. GitHub stack remains unmerged.

Current QA242 selection: 32 suites; 31 executed, 21 passed, 10 failed, one Windows filesystem-containment permission block, 632 not executed. Source remained unchanged throughout the run. Decision remains blocked / Reject. Report: `'''+run+'''`.

Passing current evidence includes the new native and installed repair554 checks, controller checks, crowd admission, and all four selected home suites. Rendered checks: nine passed, including 520 Niko punch/lift cases, 104 ankle cases, Forest ground/get-up checks, and six native Gunner rear-maul sequences. These bounded checks do not certify all animation families or hardware play.

Repairs: Forest ground/supine scale reduced uniformly to match idle; intrinsic idle knife blade enlarged 12% without changing reach. Niko held-source detached alpha speckles removed at runtime without altering source RGB. Four new Marcus/Gunner rear-ground frames registered without resizing source art. Moving-enemy separation now redirects existing displacement, preserving threat budget 3 and maximum two offensive commitments. Controlled overlap pair-frames fell from 3938 to 392; overlaps are not eliminated. Reina home clock advances once per active simulation step even with retained NPC state. Both floors and balcony render the same authoritative game time, weather, temperature and lightning; this is not an external local-weather feed.

Open failures: gunner518-source, forest518-primary-contact, forest519-render-evidence, repair538-front, repair538-legacy-air, repair540-front-review, enemy-realistic544-coverage, repair550-installed, repair551-installed, repair552-installed. No waiver or frozen evidence rewrite. These include prior source-bound evidence and incomplete coverage; their failed status remains visible.

Remaining work: broader Niko action/costume/lift/slam/recovery art, Forest disabled primary-contact and throw families, other enemy injury/art and Gunner pair/release/get-up choreography, hardware play, performance and visual owner certification. Idle knife enlargement does not certify every knife action. First pre-cleanup renderer diagnostics remain explicitly invalidated under reports554/pre-niko-cleanup; earlier output receipts were restored and new diagnostics retained separately.

Worker proof passes: exact Build553 fallback, atomic private-object switch, all 52 object hashes, 638 loaded source modules, existing Blackline preservation. No artwork degradation. Live browser play verification remains pending publication.
''',newline='\n')
print('Preserved earlier receipts; saved final candidate QA status.')
