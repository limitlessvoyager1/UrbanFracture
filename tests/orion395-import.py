"""Full body/alpha registration and explicitly bounded texture codec fidelity."""
from pathlib import Path
from PIL import Image
import numpy as np,json,copy,unittest
R=Path(__file__).resolve().parents[1]
class Import(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.raw=np.array(Image.open(R/'source-art/orion395/blitz.png').convert('RGBA'),dtype=np.int16);cls.ship=np.array(Image.open(R/'dist/assets/orion395/blitz.webp').convert('RGBA'),dtype=np.int16);cls.q=json.loads((R/'reports395/registration.json').read_text())
 def validate(self,q,raw,ship):
  self.assertEqual(raw.shape,(1024,1536,4));self.assertEqual(ship.shape,raw.shape);self.assertTrue(np.array_equal(raw[:,:,3],ship[:,:,3]),'all alpha values exact, including edges');self.assertEqual(q['scale'],128/227);self.assertEqual(q['at'],[0,6,12,16,22,28,35,43,48,53,68,80]);self.assertEqual(len(q['frames']),24)
  mask=raw[:,:,3]>=96;err=np.abs(raw[:,:,:3]-ship[:,:,:3]);self.assertLess(float(err[mask].mean()),2.0);self.assertLessEqual(float(np.percentile(err[mask],99)),12);self.assertLessEqual(int(err[mask].max()),55);self.assertLess(float(np.sqrt(np.mean(((raw[:,:,:3]-ship[:,:,:3])*(raw[:,:,3:]/255))**2))),1.5)
  for i,f in enumerate(q['frames']):
   self.assertEqual(f['rect'],[i%6*256,i//6*256,256,256]);self.assertEqual((f['ax'],f['ay']),(128,248));x,y,_,_=f['rect'];a=raw[y:y+256,x:x+256,3];yy,xx=np.where(a>96);self.assertGreater(len(xx),3500);self.assertGreater(int(xx.min()),0);self.assertLess(int(xx.max()),255);self.assertGreater(int(yy.min()),0);self.assertLess(int(yy.max()),255);hx,hy=[round(v/q['scale']+root)for v,root in zip(f['hand'],[128,248])];self.assertGreater(int(a[hy,hx]),96,'measured hand belongs to body: '+str(i))
 def test_native_source_and_registration(self):self.validate(self.q,self.raw,self.ship)
 def test_reject_color_damage(self):
  bad=self.ship.copy();bad[:,:,:3]=0
  with self.assertRaises(AssertionError):self.validate(self.q,self.raw,bad)
 def test_reject_missing_alpha(self):
  bad=self.ship.copy();bad[200:220,100:150,3]=255
  with self.assertRaises(AssertionError):self.validate(self.q,self.raw,bad)
 def test_reject_cropped_frame(self):
  q=copy.deepcopy(self.q);q['frames'][8]['rect'][2]=255
  with self.assertRaises(AssertionError):self.validate(q,self.raw,self.ship)
 def test_reject_clock_or_scale_mutation(self):
  for key,value in [('scale',1),('at',[0]*12)]:
   q=copy.deepcopy(self.q);q[key]=value
   with self.assertRaises(AssertionError):self.validate(q,self.raw,self.ship)
if __name__=='__main__':unittest.main()
