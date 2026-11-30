from PIL import Image
import json
q=json.load(open('reports574/costume-frames.json'));a=q['frames']['native-reap/5'];im=Image.open('artwork/'+q['sheets'][a[0]]);x,y,w,h=a[1:];im.crop((x,y,x+w,y+h)).resize((w*3,h*3)).save('reports574/royal-punch-source.png')
