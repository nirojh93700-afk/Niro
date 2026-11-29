import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
D='docs/maquettes/assets/plaque-porte/animaux/';PX=20;S='/tmp/claude-0/-home-user-Niro/e74914fa-224e-56fd-93ff-1476f8d89621/scratchpad/'
BOIS=(170,214,236);FONCE=(38,60,92);PORTE=(214,175,150)
def charge(a):
    sil=(cv2.imread(D+a+'-sil.png',0)<128).astype(np.uint8); tr=(cv2.imread(D+a+'-trous-d.png',0)<128).astype(np.uint8)
    return sil,sil&(1-tr),tr
def ombre(img,m,dx,dy,f=.35):
    sh=cv2.GaussianBlur(np.roll(np.roll(m,dy,0),dx,1).astype(np.float32),(0,0),6);return (img*(1-f*sh[...,None])).astype(np.uint8)
def toile(sil):
    h,w=sil.shape;return np.full((h+80,w+80,3),PORTE,np.uint8),(h,w)
def place(m,h,w):
    o=np.zeros((h+80,w+80),np.uint8);o[40:40+h,40:40+w]=m;return o
def deux_couches(a):   # devant : l'animal de la photo ; derrière : la même silhouette en marron foncé, les petites pièces collées dessus
    sil,wood,tr=charge(a);img,(h,w)=toile(sil)
    fond=place(sil,h,w);img=ombre(img,fond,8,10);img[fond>0]=FONCE
    dev=place(wood,h,w);img=ombre(img,dev,5,6,.45);img[dev>0]=BOIS
    return img
def tout_decoupe(a):    # une seule couche : les trous à pièces sont remplis, les pièces deviennent des trous
    sil,wood,tr=charge(a);n,l,s,c=cv2.connectedComponentsWithStats(wood);big=1+np.argmax(s[1:,4])
    nh,lh,sh,ch=cv2.connectedComponentsWithStats(tr);w2=wood.copy()
    for i in range(1,n):
        if i==big:continue
        z=(l==i).astype(np.uint8);k=cv2.dilate(z,np.ones((7,7),np.uint8))
        for hh in set(np.unique(lh[(k>0)&(tr>0)]))-{0}:w2|=(lh==hh).astype(np.uint8)
        w2&=(1-z)
    img,(h,w)=toile(sil);m=place(w2,h,w);img=ombre(img,m,8,10);img[m>0]=BOIS;return img
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',26);f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',28)
lignes=[('A · Deux couches : l’animal de la photo devant, un fond marron foncé derrière (les yeux sont collés sur le fond)',deux_couches),
        ('B · Une seule couche, tout découpé : visage plein, yeux, nez et bouche en trous',tout_decoupe)]
rows=[]
for titre,fn in lignes:
    ims=[Image.fromarray(cv2.cvtColor(fn(a),cv2.COLOR_BGR2RGB)) for a in ['singe','renard','herisson']]
    ims=[i.resize((int(i.size[0]*400/i.size[1]),400)) for i in ims];rows.append((titre,ims))
W=max(sum(i.size[0] for i in r[1])+40 for r in rows);o=Image.new('RGB',(W,2*470),(251,247,238));d=ImageDraw.Draw(o);y=0
for titre,ims in rows:
    d.text((14,y+14),titre,fill=(26,18,6),font=f);x=10
    for i in ims:o.paste(i,(x,y+58));x+=i.size[0]+10
    y+=470
o.save('docs/creations/plaque-visages-variantes.png')
