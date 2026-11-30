from pathlib import Path
p=Path('dist/legthrow-view286.js');s=p.read_text()
# Permit the rigid lower leg to reach the higher authored hand. Floor contour
# and the existing 24-world-unit hero correction remain authoritative.
s=s.replace('N.clamp(angle,-.85,.85)*blend','N.clamp(angle,-1.05,1.05)*blend')
block='''function recoveryBody543(c,f){if(!f.legGround286||f.down<=0||f.flight||f.pairVisual||f.heldBy||f.act||!marcusEligible543(f))return false;const i=N.LegThrow286.ownsGround539(f)?4:recoveryIndex543(f.down);familyDraw543(c,'marcus',i);f.recovery543={source:family543.marcus.src,index:i,remaining:f.down};return true;}
'''
s=s.replace('function recoveryIndex543(left)',block+'function recoveryIndex543(left)')
s=s.replace('familyHands543,recoveryIndex543,','familyHands543,recoveryIndex543,recoveryBody543,')
p.write_text(s,newline='\r\n')
p=Path('dist/enemy-feedback-view497.js');s=p.read_text().replace('()=>injuryIdle541(c,injured||f,t)||','()=>r.LegThrowView286?.recoveryBody543(c,injured||f)||injuryIdle541(c,injured||f,t)||');p.write_text(s,newline='\r\n')
