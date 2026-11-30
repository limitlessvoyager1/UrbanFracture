from pathlib import Path
p=Path('dist/legthrow-view286.js');s=p.read_text()
s=s.replace("profile539=N.PCBI316?.is(f)?'pcbi'", "profile539=marcusEligible543(f)?'marcus543':N.PCBI316?.is(f)?'pcbi'",1)
s=s.replace("mirrored538=!!(f.baylor237", "mirrored538=!!(profile539==='marcus543'||f.baylor237",1)
s=s.replace("if(!r.FlintGripView539?.body539(c,copy,true)","if(!(profile539==='marcus543'&&familyDraw543(c,'marcus',4))&&!r.FlintGripView539?.body539(c,copy,true)",1)
needle='  const g=f.legGround286;'
s=s.replace(needle,"""  // Only the completed forward-throw owner selects this recovery. No clock,
  // damage, immunity or other hero's ground sequence is changed.
  if(f.legGround286&&f.down>0&&!N.LegThrow286.ownsGround539(f)&&!f.flight&&!f.pairVisual&&!f.heldBy&&marcusEligible543(f)){
    const i=recoveryIndex543(f.down);familyDraw543(c,'marcus',i);f.recovery543={source:family543.marcus.src,index:i,remaining:f.down};return true;
  }
"""+needle)
s=s.replace('function marcusEligible543(f)',"function recoveryIndex543(left){return left>.28?5:left>.12?6:7;}\nfunction marcusEligible543(f)")
s=s.replace('familyIndex543,familyHands543,','familyIndex543,familyHands543,recoveryIndex543,')
p.write_text(s,newline='\r\n')
