from PIL import Image
from collections import Counter
p='reports577/verified/original-crowbar-reaction.png';im=Image.open(p).convert('RGBA');c=Counter((r,g,b,a) for r,g,b,a in im.getdata() if r>150 and r>g*1.6 and r>b*1.6 and a>0);print(c.most_common(18));print('edge low alpha',sum(n for (r,g,b,a),n in c.items() if a<32),'opaque',sum(n for (r,g,b,a),n in c.items() if a>128))
