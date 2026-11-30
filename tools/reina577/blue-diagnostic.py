from PIL import Image
from collections import Counter
from pathlib import Path
p=Path('reports577/phase-strips/throw-knife-thug-pheasant-kimono-1.png');im=Image.open(p).convert('RGBA');c=Counter((r,g,b,a) for r,g,b,a in im.getdata() if b>160 and b>r*2 and b>g*2 and a>0);print(c.most_common(15));print('alphas',Counter(a for (r,g,b,a),n in c.items() for _ in range(n)).most_common(15))
