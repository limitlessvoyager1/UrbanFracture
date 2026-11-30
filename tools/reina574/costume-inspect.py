from PIL import Image,ImageDraw
import json
q=json.load(open('reports574/costume-frames.json'))
board=Image.new('RGBA',(1600,650),(35,40,48,255));d=ImageDraw.Draw(board)
for i in range(8):
 a=q['frames']['native-reap/'+str(i)];im=Image.open('artwork/'+q['sheets'][a[0]])
 x,y,w,h=a[1:];tile=im.crop((x,y,x+w,y+h));board.alpha_composite(tile,(i*200,200))
 d.text((i*200,180),str(i),fill='white')
board.save('reports574/costume-reap-source.png')
