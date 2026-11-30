# Affiche « façon film » autour d'un prénom avec des personnages Marvel.
# python3 affiche-prenom-marvel.py <dossier images> <police.ttf> <prénom> <sortie.jpg>
# Les personnages sont posés tels quels (seul leur fond a été retiré avant).
import sys,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageEnhance,ImageChops
D,FONT,NOM,OUT=sys.argv[1:5];W,H=2000,3000;random.seed(4)
def load(n): return Image.open(f'{D}/{n}').convert('RGBA')
def cover(im,w,h):
    s=max(w/im.width,h/im.height);im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
    x=(im.width-w)//2;y=(im.height-h)//2;return im.crop((x,y,x+w,y+h))
bg=cover(load('fond.jpg').convert('RGB'),W,H).filter(ImageFilter.GaussianBlur(3))
bg=ImageEnhance.Brightness(bg).enhance(.55).convert('RGBA')
# vignette
v=Image.new('L',(W,H),0);dv=ImageDraw.Draw(v)
for i in range(60): dv.ellipse((-W*.3+i*12,-H*.15+i*14,W*1.3-i*12,H*1.15-i*14),fill=int(i*4.2))
v=v.filter(ImageFilter.GaussianBlur(80));bg=Image.composite(bg,Image.new('RGBA',(W,H),(5,5,12,255)),v)
# rayons de lumière derrière le prénom
cy=2380;r=Image.new('RGBA',(W,H),(0,0,0,0));dr=ImageDraw.Draw(r)
for k in range(36):
    a=k*math.pi*2/36+random.uniform(-.05,.05);w=random.uniform(.02,.05)
    dr.polygon([(1000,cy),(1000+3000*math.cos(a-w),cy+3000*math.sin(a-w)),(1000+3000*math.cos(a+w),cy+3000*math.sin(a+w))],fill=(255,170,60,random.randint(18,45)))
bg=Image.alpha_composite(bg,r.filter(ImageFilter.GaussianBlur(14)))
g=Image.new('RGBA',(W,H),(0,0,0,0));ImageDraw.Draw(g).ellipse((250,cy-450,1750,cy+450),fill=(255,120,30,120))
bg=Image.alpha_composite(bg,g.filter(ImageFilter.GaussianBlur(160)))
def pose(canvas,n,h,cx,bottom,flip=False,ombre=True):
    im=load(n);bb=im.getchannel('A').point(lambda p:255 if p>20 else 0).getbbox();im=im.crop(bb)
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    im=im.resize((int(im.width*h/im.height),h),Image.LANCZOS);x=int(cx-im.width/2);y=int(bottom-h)
    if ombre:
        sh=Image.new('RGBA',im.size,(0,0,0,0));sh.putalpha(im.getchannel('A').point(lambda p:int(p*.75)))
        lay=Image.new('RGBA',(W,H),(0,0,0,0));lay.paste(sh,(x+18,y+24),sh);canvas=Image.alpha_composite(canvas,lay.filter(ImageFilter.GaussianBlur(22)))
        rim=Image.new('RGBA',im.size,(255,150,60,0));rim.putalpha(im.getchannel('A'))
        lay=Image.new('RGBA',(W,H),(0,0,0,0));lay.paste(rim,(x,y),rim);canvas=Image.alpha_composite(canvas,lay.filter(ImageFilter.GaussianBlur(26)))
    lay=Image.new('RGBA',(W,H),(0,0,0,0));lay.paste(im,(x,y),im);return Image.alpha_composite(canvas,lay)
c=bg
c=pose(c,'thor.png',2050,500,2500)
c=pose(c,'hulk.png',1900,1530,2700)
c=pose(c,'ironman.png',2050,1000,2280)
c=pose(c,'spiderman.png',720,1700,790)
# brume orange en bas
m=Image.new('RGBA',(W,H),(0,0,0,0));dm=ImageDraw.Draw(m)
for i in range(40): dm.rectangle((0,2200+i*20,W,H),fill=(40,14,4,9))
c=Image.alpha_composite(c,m.filter(ImageFilter.GaussianBlur(40)))
c=pose(c,'captain.png',1380,300,3060)
c=pose(c,'panther.png',1450,1730,3060,flip=True)
# prénom
f=ImageFont.truetype(FONT,560);t=NOM.upper()
tw=ImageDraw.Draw(c).textlength(t,font=f)
if tw>1500: f=ImageFont.truetype(FONT,int(560*1500/tw));tw=1500
x0=int(1000-tw/2);asc,desc=f.getmetrics();y0=int(cy-(asc)/2-40)
mask=Image.new('L',(W,H),0);ImageDraw.Draw(mask).text((x0,y0),t,font=f,fill=255)
bb=mask.getbbox()
glow=Image.new('RGBA',(W,H),(255,110,20,0));glow.putalpha(mask.filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.GaussianBlur(45)))
c=Image.alpha_composite(c,glow)
out=mask.filter(ImageFilter.MaxFilter(25))
ol=Image.new('RGBA',(W,H),(20,10,4,255));ol.putalpha(out);c=Image.alpha_composite(c,ol)
ol2=Image.new('RGBA',(W,H),(225,190,110,255));ol2.putalpha(mask.filter(ImageFilter.MaxFilter(13)));c=Image.alpha_composite(c,ol2)
# remplissage métal or/rouge
grad=Image.new('RGB',(1,256));stops=[(0,(255,244,200)),(.38,(235,170,60)),(.5,(150,60,15)),(.62,(205,120,35)),(1,(255,220,140))]
for i in range(256):
    p=i/255
    for (a,ca),(b,cb) in zip(stops,stops[1:]):
        if a<=p<=b: u=(p-a)/(b-a);grad.putpixel((0,i),tuple(int(ca[k]+(cb[k]-ca[k])*u) for k in range(3)))
grad=grad.resize((W,bb[3]-bb[1]));fill=Image.new('RGB',(W,H));fill.paste(grad,(0,bb[1]))
emb=mask.filter(ImageFilter.GaussianBlur(6)).filter(ImageFilter.EMBOSS)
fill=ImageChops.overlay(fill,Image.merge('RGB',[emb]*3))
fl=fill.convert('RGBA');fl.putalpha(mask);c=Image.alpha_composite(c,fl)
# étincelles
s=Image.new('RGBA',(W,H),(0,0,0,0));ds=ImageDraw.Draw(s)
for i in range(260):
    x=random.gauss(1000,600);y=random.gauss(2350,420);rr=random.uniform(2,7)
    ds.ellipse((x-rr,y-rr,x+rr,y+rr),fill=(255,random.randint(150,230),80,random.randint(120,255)))
c=Image.alpha_composite(c,s.filter(ImageFilter.GaussianBlur(1.5)));c=Image.alpha_composite(c,s.filter(ImageFilter.GaussianBlur(8)))
c.convert('RGB').save(OUT,quality=92);print(OUT)
