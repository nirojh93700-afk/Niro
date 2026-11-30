# Plaque à découper et graver : héros Marvel côte à côte (aucun ne cache l'autre),
# une ville d'immeubles derrière, le prénom entre deux barres. Une seule pièce.
# python3 plaque-marvel-ville.py <dossier images> <police.ttf> <prénom> <dossier sortie>
# Sorties : apercu.jpg (rendu bois), gravure.png (niveaux de gris, 10 px/mm),
#           decoupe.svg (contour rouge en mm), decoupe.png (contrôle).
import sys,os,random
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont,ImageOps,ImageEnhance,ImageFilter
D,FONT,NOM,OUT=sys.argv[1:5];os.makedirs(OUT,exist_ok=True);random.seed(7)
PX=10                     # 10 px par mm
W,H=4200,4400             # 420 x 270 mm de travail
SOL=2750                  # pieds des héros (y)
HEROS=[('strange.png',.98),('widow.png',.92),('thor.png',1.00),('captain.png',.95),('ironman.png',1.02),('hulk.png',1.05),('panther.png',.98),('spiderman-debout.png',.93),('captainmarvel.png',.95),('hawkeye.png',.95)]
HREF=1250                 # hauteur d'un héros (125 mm)
GAP=40                    # 4 mm entre deux héros : jamais l'un sur l'autre
def charge(n):
    im=Image.open(f'{D}/{n}').convert('RGBA');a=np.array(im)[...,3]
    bb=Image.fromarray((a>20).astype(np.uint8)*255).getbbox();return im.crop(bb)
H_=[]
for n,k in HEROS:
    im=charge(n);h=int(HREF*k);H_.append(im.resize((int(im.width*h/im.height),h),Image.LANCZOS))
tot=sum(i.width for i in H_)+GAP*(len(H_)-1);EXT=700;W=tot+2*EXT+400;marge=(W-tot)//2
print('largeur héros',tot/PX,'mm')
# ---- ville : immeubles dessinés (fenêtres gravées), une ligne de toits continue
ville=np.zeros((H,W),np.uint8);grav=Image.new('L',(W,H),255);dg=ImageDraw.Draw(grav)
x=marge-EXT;fin=W-marge+EXT
while x<fin:
    bw=random.randint(170,320);bh=random.randint(1450,2150);top=SOL-bh
    cv2.rectangle(ville,(x,top),(x+bw,SOL+40),255,-1)
    if random.random()<.35:   # toit à antenne ou en gradins
        cv2.rectangle(ville,(x+bw//3,top-90),(x+2*bw//3,top),255,-1)
        cv2.rectangle(ville,(x+bw//2-6,top-200),(x+bw//2+6,top-90),255,-1)
    dg.line([(x,top),(x,SOL)],fill=120,width=4)            # arête gravée
    for wy in range(top+50,SOL-60,70):
        for wx in range(x+28,x+bw-40,52):
            if random.random()<.85: dg.rectangle((wx,wy,wx+26,wy+38),fill=random.choice([90,110,140]))
    x+=bw-random.randint(0,30)
# ---- héros
masq=np.zeros((H,W),np.uint8);x=marge;places=[]
for im in H_:
    y=SOL-im.height;a=np.array(im)[...,3]
    m=(a>40).astype(np.uint8)*255;masq[y:y+im.height,x:x+im.width]|=m
    g=ImageOps.grayscale(im);g=ImageOps.autocontrast(g,cutoff=1);g=ImageEnhance.Contrast(g).enhance(1.15)
    grav.paste(g,(x,y),Image.fromarray(m))
    # un fin trait gravé autour du héros pour qu'il ressorte sur la ville
    ct,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    t=np.array(grav);cv2.drawContours(t[y:y+im.height,x:x+im.width],ct,-1,30,6);grav=Image.fromarray(t);dg=ImageDraw.Draw(grav)
    places.append((x,y,im));x+=im.width+GAP
# ---- vaisseaux aux deux bouts, posés sur les toits (ils tiennent à la pièce)
def vaisseau(n,larg,cx):
    global grav,masq
    im=charge(n);im=im.resize((larg,int(im.height*larg/im.width)),Image.LANCZOS)
    xa=int(cx-larg/2);cols=ville[:,xa:xa+larg]
    tops=[np.argmax(cols[:,i]>0) for i in range(larg) if cols[:,i].any()]
    toit=int(np.percentile(tops,30));y=toit+int(im.height*.28)-im.height
    haut=min(SOL-h_.height for h_ in H_)-60
    if y+im.height>haut and xa+larg>marge and xa<W-marge: y=haut-im.height
    m=(np.array(im)[...,3]>40).astype(np.uint8)*255
    masq[y:y+im.height,xa:xa+larg]|=m
    g=ImageOps.autocontrast(ImageOps.grayscale(im),cutoff=1);grav.paste(g,(xa,y),Image.fromarray(m))
    ct,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    t=np.array(grav);cv2.drawContours(t[y:y+im.height,xa:xa+larg],ct,-1,30,6);grav=Image.fromarray(t)
vaisseau('helicarrier.png',900,marge-EXT/2)
vaisseau('quinjet.png',950,W-marge+EXT/2)
vaisseau('quinjet2.png',900,W/2)
# ---- barres et prénom
B1=(SOL+20,SOL+110);f=ImageFont.truetype(FONT,620);t=NOM.upper()
tw=ImageDraw.Draw(grav).textlength(t,font=f)
f=ImageFont.truetype(FONT,max(300,min(900,int(620*W*.42/tw))));tw=ImageDraw.Draw(grav).textlength(t,font=f)
lm=Image.new('L',(W,H),0);ImageDraw.Draw(lm).text((W/2-tw/2,0),t,font=f,fill=255)
bb=lm.getbbox();lt=np.array(lm)[bb[1]:bb[3]];hh=lt.shape[0]
ny=B1[0]+40;nom=np.zeros((H,W),np.uint8);nom[ny:ny+hh]=lt>128
nom=nom.astype(np.uint8)*255;B2=(ny+hh-60,ny+hh+30)
x0,x1=marge-EXT-20,W-marge+EXT+20
bar=np.zeros((H,W),np.uint8)
for a,b in (B1,B2): cv2.rectangle(bar,(x0+45,a),(x1-45,b),255,-1);cv2.circle(bar,(x0+45,(a+b)//2),(b-a)//2,255,-1);cv2.circle(bar,(x1-45,(a+b)//2),(b-a)//2,255,-1)
ville[SOL+40:]=0
# ---- décor de chaque côté du prénom, tenu entre les deux barres
DECO_G=['bouclier.png','marteau.png'];DECO_D=['casque.png','gant.png']
xs_n=np.where(nom.any(0))[0];nx0,nx1=xs_n.min(),xs_n.max()
hd=(B2[0]+20)-(B1[1]-20);deco=np.zeros((H,W),np.uint8);poses=[]
for liste,sens in ((DECO_G,-1),(DECO_D,1)):
    x=nx0-80 if sens<0 else nx1+80
    for n in liste:
        im=charge(n);im=im.resize((int(im.width*hd/im.height),hd),Image.LANCZOS)
        xa=x-im.width if sens<0 else x;y=B1[1]-20
        m=(np.array(im)[...,3]>40).astype(np.uint8)*255;deco[y:y+hd,xa:xa+im.width]|=m;poses.append((xa,y,im,m))
        x=xa-70 if sens<0 else xa+im.width+70
piece=ville|masq|bar|nom|deco
piece=cv2.morphologyEx(piece,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
# contour extérieur seulement : tout ce qui est enfermé reste du bois
ff=piece.copy();cv2.floodFill(ff,np.zeros((H+2,W+2),np.uint8),(0,0),128);piece=np.where(ff==128,0,255).astype(np.uint8)
# entre les deux barres : tout est découpé sauf les lettres et le décor (lettres ajourées)
zx=np.where(bar[B1[0]:B1[1]].any(0))[0];zone=np.zeros((H,W),bool);zone[B1[1]:B2[0],zx.min():zx.max()+1]=True
piece[zone&(nom==0)&(deco==0)]=0
# lettres : trait gravé autour pour les détacher des barres
t=np.array(grav)
# la ville derrière les barres/lettres n'est pas gravée
t[(bar>0)|(nom>0)]=np.maximum(t[(bar>0)|(nom>0)],245)
for xa,y,im,m in poses:
    g=np.array(ImageOps.autocontrast(ImageOps.grayscale(im),cutoff=1));zone=t[y:y+im.height,xa:xa+im.width]
    zone[m>0]=g[m>0];ct2,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(zone,ct2,-1,30,6)
t[piece==0]=255;grav=Image.fromarray(t)
# ---- recadrage
ys,xs=np.where(piece>0);y0,y1,x0,x1=max(0,ys.min()-40),min(H,ys.max()+40),max(0,xs.min()-40),min(W,xs.max()+40)
piece=piece[y0:y1,x0:x1];grav=grav.crop((x0,y0,x1,y1));h,w=piece.shape
g=grav.copy();g.info['dpi']=(254,254);g.save(f'{OUT}/gravure.png',dpi=(254,254))
ct,_=cv2.findContours(piece,cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)
paths=''.join('<path d="M'+' L'.join(f'{p[0][0]/PX:.2f},{p[0][1]/PX:.2f}' for p in c)+' Z"/>' for c in ct)
open(f'{OUT}/decoupe.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w/PX:.1f}mm" height="{h/PX:.1f}mm" viewBox="0 0 {w/PX:.1f} {h/PX:.1f}"><g fill="none" stroke="#FF0000" stroke-width="0.1">{paths}</g></svg>')
c=np.full((h,w,3),255,np.uint8);cv2.drawContours(c,ct,-1,(0,0,255),4);cv2.imwrite(f'{OUT}/decoupe.png',c)
# ---- aperçu bois
bois=np.zeros((h,w,3),np.float32);bois[:]=(150,196,228)
bruit=cv2.GaussianBlur(np.random.rand(h,w).astype(np.float32),(0,0),sigmaX=40,sigmaY=3)
bois*=(0.92+0.16*bruit)[...,None]
gv=np.array(grav).astype(np.float32)/255;brule=np.array((40,62,98),np.float32)
rendu=bois*gv[...,None]+brule*(1-gv[...,None])*0.9+bois*(1-gv[...,None])*0.1
fond=np.zeros((h+300,w+300,3),np.float32);fond[:]=(205,178,150)
al=piece.astype(np.float32)/255
om=cv2.GaussianBlur(np.pad(al,150),(0,0),25);om=np.roll(np.roll(om,30,0),25,1)
fond*= (1-0.45*om)[...,None]
fond[150:150+h,150:150+w]=fond[150:150+h,150:150+w]*(1-al[...,None])+rendu*al[...,None]
cv2.imwrite(f'{OUT}/apercu.jpg',fond.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,92])
print(f'{w/PX:.0f} x {h/PX:.0f} mm')
