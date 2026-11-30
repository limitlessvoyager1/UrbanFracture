"""Materialize the user-approved264MiB contract; retain the old failed receipt."""
from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[2];O=(R/'../../../outputs/Repair500').resolve()
sha=lambda b:hashlib.sha256(b).hexdigest()
pointer=json.loads((O/'latest-candidate.json').read_text());receipt=Path(pointer['receipt']);raw=receipt.read_bytes();q=json.loads(raw)
assert sha(raw)==pointer['receiptSHA256'] and q['cap']==268435456
assert q['expandedTarBytes512Blocks']==271532544 and q['capStatus']=='FAIL'
prior=R/'tools/repair500/prior-assets.json';prior.write_text(json.dumps(q['priorAssetFingerprints'],sort_keys=True,indent=2)+'\n')
contract={'schema':1,'id':'repair500-approved-264mib','expandedTarCapBytes':264*1024*1024,'authorization':{'date':'2026-11-23','user':'Approve264MiB limit and publish the repair candidate (Recommended)','scope':'Versioned package limit only; no merge, stable certification or approval of unfinished animations.'},'historicalContract':{'path':'tools/defense496/package-contract.json','sha256':sha((R/'tools/defense496/package-contract.json').read_bytes()),'oldCapBytes':268435456,'oldFailedReceiptSHA256':sha(raw)},'priorAssets':{'path':'tools/repair500/prior-assets.json','sha256':sha(prior.read_bytes()),'count':len(q['priorAssetFingerprints'])},'requiredNewAssets':q['keep'],'offCandidateAssets':q['omitNewOffOnly'],'sourceJSFingerprints':q['sourceJSFingerprints'],'authoredHTMLFingerprints':q['authoredHTMLFingerprints'],'sourceRevision':q['revision'],'expectedExpandedTarBytes':q['expandedTarBytes512Blocks']}
target=R/'tools/repair500/package-contract.json';target.write_text(json.dumps(contract,indent=2)+'\n');print(json.dumps({'contract':str(target),'cap':contract['expandedTarCapBytes'],'expandedBytes':contract['expectedExpandedTarBytes'],'priorAssets':len(q['priorAssetFingerprints']),'historicalReceiptUntouched':True}))
