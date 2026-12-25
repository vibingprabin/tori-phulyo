# contact sheets with beat numbers: sheet.py <folder> <from> <to> <step> <cols> <out.jpg> [cell width]
import sys,os
from PIL import Image,ImageDraw
d,a,b,s,c,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6];w=int(sys.argv[7]) if len(sys.argv)>7 else 180;h=w*16//9
F=list(range(a,b+1,s));im=Image.new('RGB',(c*(w+3),-(-len(F)//c)*(h+3)));D=ImageDraw.Draw(im)
for i,f in enumerate(F):
    x,y=i%c*(w+3),i//c*(h+3);im.paste(Image.open(f'out/{d}/f{f:04d}.jpg').resize((w,h)),(x,y));D.rectangle((x,y,x+36,y+11),fill=0);D.text((x+2,y),f'{f/30/.41439:.1f}',fill=(255,255,0))
im.save(o,quality=88)
