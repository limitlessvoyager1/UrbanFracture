"""Register original generated RGBA without resampling or editing asset bytes."""
from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib,shutil
R=Path(__file__).resolve().parents[2];src=R/'source-art/reina570';out=R/'artwork/assets/reina570';out.mkdir(parents=True,exist_ok=True)
H=lambda b:hashlib.sha256(b).hexdigest();data={'revision':'realistic-lab570-v1','nativeHeight':145,'variants':{}}
for name in ['ethan','nora']:
 family={}
 for kind,count,rows in [('main',12,3),('gait16',16,4)]:
  source=src/(name+'-'+kind+'.png');target=out/source.name;shutil.copyfile(source,target);im=Image.open(source).convert('RGBA');arr=np.asarray(im);W,HH=im.size;frames=[]
  for i in range(count):
   x=int((i%4)*W/4);xx=int((i%4+1)*W/4);y=int((i//4)*HH/rows);yy=int((i//4+1)*HH/rows);a=arr[y:yy,x:xx,3];ys,xs=np.where(a>128);l,t,rr,b=map(int,[xs.min(),ys.min(),xs.max(),ys.max()]);height=b-t+1
   # Root is the pelvis band, not the changing outer silhouette or weapon arm.
   band=(a>128)&(np.indices(a.shape)[0]>=t+height*.54)&(np.indices(a.shape)[0]<=t+height*.64);by,bx=np.where(band);root=float(np.median(bx)) if len(bx) else (l+rr)/2
   if kind=='main' and i in [7,10]:root=(l+rr)/2
   top=int(t+height*.27);bottom=int(t+height*.56);hy,hx=np.where(a[top:bottom]>128);hand=None
   if len(hx):
    edge=int(hx.max());near=hx>=edge-max(5,int(height*.025));hand=[float(np.median(hx[near]))-height*.025,float(np.median(hy[near]))+top]
   if kind=='main' and i in [3,6]:
    ay,ax=np.where((a>128)&(np.indices(a.shape)[0]<t+height*.24)&(np.indices(a.shape)[1]<root-height*.15))
    if len(ax):hand=[float(np.median(ax)),float(np.median(ay))]
   frames.append({'rect':[x,y,xx-x,yy-y],'anchor':[root,b],'bounds':[l,t,rr,b],'hand':hand,'height':height})
  baseline=float(np.median([f['bounds'][3] for f in frames[:8]])) if kind=='gait16' else None
  if baseline is not None:
   for f in frames:f['anchor'][1]=baseline
  family[kind]={'path':'assets/reina570/'+target.name,'sha256':H(target.read_bytes()),'width':W,'height':HH,'scale':145/frames[0]['height'],'frames':frames,'nativeHeight':145,'scope':'One anatomical scale per family, measured reference pose; no per-frame height normalization.'}
 family['main']['frames'][7]['hand']=None
 family['main']['frames'][10]['hand']=None;family['main']['frames'][11]['hand']=None
 data['variants'][name]=family
(src/'registration.json').write_text(json.dumps(data,indent=2,allow_nan=False)+'\n')
print('Registered four exact RGBA draft assets and56pose records; not enabled in production. Hand sockets require visual review.')
