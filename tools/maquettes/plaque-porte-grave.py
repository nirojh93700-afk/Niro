# silhouette pleine (corps en bois, gravé), découpe seulement autour et entre les jambes
import cv2,numpy as np,sys
PX=20;cut_src,line_src,out=sys.argv[1:4];seeds=[tuple(float(v) for v in s.split(',')) for s in sys.argv[4:]]
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
C=(cv2.imread(cut_src,0)<128).astype(np.uint8);h,w=C.shape
L=(cv2.imread(line_src,0)<128).astype(np.uint8)[:h,:w]
Cc=cv2.morphologyEx(np.pad(C,60),cv2.MORPH_CLOSE,disque(int(1.5*PX)))[60:-60,60:-60]
ff=np.pad(Cc,2);mk=np.zeros((h+6,w+6),np.uint8)
cv2.floodFill(ff,mk,(0,0),2);ff=ff[2:-2,2:-2].copy()
W0=(ff!=2).astype(np.uint8)
# contours nets : ce qui est dehors avec une fermeture fine (0,3 mm) et dans le bas de l'animal (entre les pattes, sous le ventre) est découpé
Cs=cv2.morphologyEx(np.pad(C,60),cv2.MORPH_CLOSE,disque(int(0.3*PX)))[60:-60,60:-60]
f2=np.pad(Cs,2);mk2=np.zeros((h+6,w+6),np.uint8);cv2.floodFill(f2,mk2,(0,0),2);out_s=(f2[2:-2,2:-2]==2).astype(np.uint8)
R=out_s&W0;n,l,st,c=cv2.connectedComponentsWithStats(R,connectivity=4)
for i in range(1,n):
    top=st[i,1];bot=st[i,1]+st[i,3]
    if bot>0.7*h and top>0.35*h: W0[l==i]=0
    elif st[i,4]<3*PX*PX: W0[l==i]=0   # petits creux du contour extérieur

Ld=cv2.dilate(L,disque(4));wh=(1-Ld).astype(np.uint8)
n,l,st,c=cv2.connectedComponentsWithStats(wh,connectivity=4);l0,st0=l,st
for x,yb in seeds:
    lab=l[h-1-int(yb*PX),int(x*PX)]
    if lab>0 and st[lab,4]<200*PX*PX:
        print('ouverture',round(st[lab,4]/PX/PX,1),'mm2');W0[cv2.dilate((l==lab).astype(np.uint8),disque(4))>0]=0
ff=np.where(W0>0,0,2).astype(np.uint8)
W=(ff!=2).astype(np.uint8)
# les zones entre les jambes : on reprend le vrai bord de la découpe (pas la fermeture)
n,l,st,c=cv2.connectedComponentsWithStats(W);W=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
# petits trous restants dans le corps : bouchés
inv=1-W;n,l,st,c=cv2.connectedComponentsWithStats(inv,connectivity=4)
outer=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))
for i in range(1,n):
    if i not in outer and st[i,4]<40*PX*PX:W[l==i]=1
import os
T=float(os.environ.get('TROU','0'));ER=float(os.environ.get('ERO','0.8'))
if T>0:
    hol=(W&(1-C)).astype(np.uint8);n,l,st,c=cv2.connectedComponentsWithStats(hol,connectivity=4);big=np.zeros_like(W)
    for i in range(1,n):
        hb=os.environ.get('HEAD')
        if hb:
            a0,a1,b0,b1=[float(v)*PX for v in hb.split(',')]
            if a0<c[i][0]<a1 and b0<c[i][1]<b1:continue
        if st[i,4]>T*PX*PX:big[l==i]=1
    big[h-int(7*PX):]=0;big=cv2.erode(big,disque(int(ER*PX)));big=cv2.morphologyEx(big,cv2.MORPH_OPEN,disque(int(0.6*PX)))
    n2,l2,st2,c2=cv2.connectedComponentsWithStats(big,connectivity=4)
    for i in range(1,n2):
        if st2[i,4]<6*PX*PX:big[l2==i]=0
    W=W&(1-big)
# petit sol qui dépasse en bas : retiré (rien sous 1,2 mm hors des pattes)
n,l,st,c=cv2.connectedComponentsWithStats(cv2.morphologyEx(W,cv2.MORPH_OPEN,disque(int(0.5*PX))));W2=(l==1+np.argmax(st[1:,4])).astype(np.uint8);W=W&cv2.dilate(W2,disque(2))
# reste du sol à gauche / à droite des pattes : retiré (seulement en dehors des pattes, jamais dans une patte)
cols=np.where(W[h-int(3*PX)])[0]
if len(cols):
    xa,xb=cols.min(),cols.max();W[h-int(2.5*PX):,:max(0,xa-int(0.5*PX))]=0;W[h-int(2.5*PX):,xb+int(0.5*PX):]=0
for x,yb in seeds:
    lab=l0[h-1-int(yb*PX),int(x*PX)]
    if lab>0 and st0[lab,4]<200*PX*PX:W[cv2.dilate((l0==lab).astype(np.uint8),disque(4))>0]=0
n,l,st,c=cv2.connectedComponentsWithStats(W);W=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
G=L&W
cv2.imwrite(out+'-bois.png',(1-W)*255);cv2.imwrite(out+'-gravure.png',(1-G)*255)
bar=int(5*PX);M=np.zeros((h+bar,w+2*PX),np.uint8);M[:h,PX:PX+w]=W;M[h-int(0.8*PX):,:]=1
GG=np.zeros_like(M);GG[:h,PX:PX+w]=G
hh,ww=M.shape;img=np.full((hh+80,ww+80,3),(214,175,150),np.uint8);Z=np.zeros((hh+80,ww+80),np.uint8);Z[40:40+hh,40:40+ww]=M
sh=cv2.GaussianBlur(np.roll(np.roll(Z,10,0),8,1).astype(np.float32),(0,0),6);img=(img*(1-.4*sh[...,None])).astype(np.uint8);img[Z>0]=(150,196,226)
Gz=np.zeros_like(Z);Gz[40:40+hh,40:40+ww]=GG;gb=cv2.GaussianBlur(Gz.astype(np.float32),(0,0),1.0)
img=(img*(1-0.8*gb[...,None])+np.array([40,60,95])*0.8*gb[...,None]).astype(np.uint8)
cv2.imwrite(out+'.png',img)
