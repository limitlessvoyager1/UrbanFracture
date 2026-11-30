from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import numpy as np,json,hashlib
R=Path.cwd();A=R/'source-art/forest504';D=json.loads((A/'native134-reference.json').read_text())['forest'];im=Image.open(A/'primary-three-contact-alpha.png').convert('RGBA');old=Image.open(R/'dist/assets/forest-downtown/forest-repair134.webp').convert('RGBA');v=np.array(im);cw=im.width//3;rows=[]
def soles(a):
 alpha=a[:,:,3];ys,xs=np.nonzero(alpha>=80);bottom=int(ys.max()+1);cols=np.count_nonzero(alpha[max(0,bottom-10):bottom,:]>=80,axis=0)>0;parts=[];start=None
 for x,on in enumerate(cols):
  if on and start is None:start=x
  if start is not None and (not on or x==len(cols)-1):
   end=x if not on else x+1
   if end-start>5:parts.append([start,end])
   start=None
 return bottom,parts,[int(xs.min()),int(ys.min()),int(xs.max()+1),bottom]
for stage in range(1,4):
 new=np.array(im.crop((cw*(stage-1),0,cw*stage,im.height)));nb,np_,box=soles(new);fr=D['frames'][stage*2+3];x,y,w,h=fr['rect'];ov=np.array(old.crop((x,y,x+w,y+h)));ob,op,obox=soles(ov);rows.append({'stage':stage,'newCrop':[cw*(stage-1),0,cw,im.height],'newBounds80':box,'newFloor':nb,'newSoleBands':np_,'oldFrame':stage*2+3,'oldSourceRect':fr['rect'],'oldAnchorCrop':[fr['anchor'][0]-x,fr['anchor'][1]-y],'oldSoleBands':op,'oldFloor':ob,'oldNativeBladeCrop':[[xx-x,yy-y] for xx,yy in fr['blade']]})
# One anatomical unit for ALL3, referenced to uprightpose1; noindividualheightrescale.
k=150/(rows[0]['newBounds80'][3]-rows[0]['newBounds80'][1]);manual=[{'A':[512,284],'B':[614,273]},{'A':[414,339],'B':[505,378]},{'A':[546,371],'B':[628,412]}]
for r,m in zip(rows,manual):
 oldToe=r['oldSoleBands'][-1][1]-1;oldX=oldToe-r['oldAnchorCrop'][0];newToe=r['newSoleBands'][-1][1]-1;anchor=newToe-oldX*D['scale']/k;floor=r['newFloor']-(r['oldFloor']-r['oldAnchorCrop'][1])*D['scale']/k;r['anatomicalScale']=k;r['manualGuardTip']=m;r['manualLandmarkUncertaintyPx']=5;r['leadToeRegisteredRoot']=[anchor,floor];r['rule']='Lead/toesupportpointmatchespreviousauthoredposeinlocalunits. DoNOTtreatthisasacceptedcontactcorrectionwithoutwindup+pelviscontinuityreview.';r['nativeTargetInNewSource']=[[anchor+(xx-r['oldAnchorCrop'][0])*D['scale']/(k*1.10*.95),floor+(yy-r['oldAnchorCrop'][1])*D['scale']/(k*1.10*.95)] for xx,yy in r['oldNativeBladeCrop']];r['residualSourcePixels']=[[m[key][j]-r['nativeTargetInNewSource'][i][j] for j in [0,1]] for i,key in enumerate(['A','B'])]
(A/'primary-foot-root-audit.json').write_text(json.dumps({'scope':'Source-rootproposalnotNativeartacceptance. Solesmeasuredalpha>=80 lowest10rows; NativeA/Bactual134metadata; manualguard/tipapprox5px. No actorposition/hitboxchange. Existing1.10world+.95body accounted.','rows':rows},indent=2)+'\n')
proof=Image.new('RGBA',(cw*3,im.height+60),(42,51,57,255));proof.alpha_composite(im,(0,60));d=ImageDraw.Draw(proof)
for n,r in enumerate(rows):
 for x in range(0,cw,50):d.line((n*cw+x,60,n*cw+x,im.height+60),fill=(100,130,145,90));d.text((n*cw+x+2,42),str(x),fill='white')
 for y in range(0,im.height,50):d.line((n*cw,60+y,(n+1)*cw-1,60+y),fill=(100,130,145,90));d.text((n*cw+2,60+y),str(y),fill='white')
 for name,col,pts in [('Native',(0,255,255),r['nativeTargetInNewSource']),('Manual',(255,165,0),[r['manualGuardTip']['A'],r['manualGuardTip']['B']])]:
  p=[(n*cw+x,60+y) for x,y in pts];d.line(p,fill=col,width=3)
  for x,y in p:d.ellipse((x-4,y-4,x+4,y+4),fill=col)
 d.text((n*cw+8,4),f"Stage{n+1} leadtoe-root {r['leadToeRegisteredRoot'][0]:.1f},{r['leadToeRegisteredRoot'][1]:.1f}",fill='white');d.text((n*cw+8,20),'cyan=Native target; orange=manual +/-5px',fill='white')
proof.save(A/'primary-foot-root-grid.png');print(json.dumps([{k:r[k] for k in ['stage','newSoleBands','oldSoleBands','leadToeRegisteredRoot','nativeTargetInNewSource','residualSourcePixels']} for r in rows]))
