# Image du générateur → pièce de bois au style du lion (une seule pièce, posée sur la barre)
import cv2,numpy as np,sys
from skimage.morphology import skeletonize
PX=20;src,out=sys.argv[1:3];HAUT=float(sys.argv[3]);EP=float(sys.argv[4])
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def silh(x):
    h,w=x.shape;ff=np.pad(x,1).copy();mk=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(ff,mk,(0,0),2);return (ff[1:-1,1:-1]!=2).astype(np.uint8)
g=cv2.imread(src,0);g=cv2.resize(g,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);g=cv2.GaussianBlur(g,(0,0),2)
m=(g<128).astype(np.uint8)
n,l,s,c=cv2.connectedComponentsWithStats(m);big=1+np.argmax(s[1:,4])
bx,by,bw,bh=s[big,:4]
keep=np.zeros_like(m)
for i in range(1,n):
    x,y,ww,hh,a=s[i]
    dans=bx<=c[i][0]<=bx+bw and by<=c[i][1]<=by+bh*0.9
    if i==big or (dans and a>300): keep[l==i]=1   # yeux, nez, taches gardés ; signature et poussières jetées
m=keep
ys,xs=np.where(m);m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]
f=HAUT*PX/m.shape[0];m=(cv2.resize(m.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA)>0.5).astype(np.uint8)
if EP>0:m=cv2.dilate(m,disque(int(EP*PX)))
# visage : zone donnée en fractions (y0,y1,x0,x1) ; ses traits sont épaissis et gardés, ailleurs les traits très fins sont retirés
V=[float(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else None
o=cv2.morphologyEx(m,cv2.MORPH_OPEN,disque(int(0.22*PX)))
if V:
    hh,ww=m.shape;y0,y1,x0,x1=int(V[0]*hh),int(V[1]*hh),int(V[2]*ww),int(V[3]*ww)
    vz=np.zeros_like(m);vz[y0:y1,x0:x1]=1
    fv=cv2.dilate(cv2.morphologyEx(m,cv2.MORPH_OPEN,disque(3)),disque(int(float(sys.argv[6])*PX)))
    o[vz>0]=fv[vz>0]
m=o
# relier les morceaux isolés (pupilles, nez) au bois le plus proche
h,w=m.shape
for it in range(40):
    n,l,s,c=cv2.connectedComponentsWithStats(m)
    if n<=2:break
    big=1+np.argmax(s[1:,4]);B=(l==big).astype(np.uint8)
    d,lab=cv2.distanceTransformWithLabels(1-B,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    py,px=np.where(B>0);idx=np.zeros(lab.max()+1,np.int64);idx[lab[py,px]]=py*w+px
    for i in range(1,n):
        if i==big:continue
        if s[i,4]<(0.6*PX)**2:m[l==i]=0;continue
        yy,xx=np.where(l==i);k=np.argmin(d[yy,xx]);y0,x0=yy[k],xx[k];y1,x1=divmod(int(idx[lab[y0,x0]]),w)
        cv2.line(m,(int(x0),int(y0)),(int(x1),int(y1)),1,int(0.7*PX))
n,l,s,c=cv2.connectedComponentsWithStats(m);m=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
T=silh(m)&(1-m);n,l,s,c=cv2.connectedComponentsWithStats(T,connectivity=4)
for i in range(1,n):
    if s[i,4]<0.4*PX*PX:m[l==i]=1
# le bas de l'animal posé à plat sur la barre
ys=np.where(m.any(1))[0];bas=ys.max();cut=bas-int(0.6*PX);col=m[cut-int(1.5*PX):cut].any(0);m[cut:]=0;m[cut:,col]=1
cv2.imwrite(out,(1-m)*255)
d=cv2.distanceTransform(m,cv2.DIST_L2,5);sk=skeletonize(m>0);print('épaisseur médiane',round(float(np.median(2*d[sk]/PX)),2),'mm',round(m.shape[1]/PX),'x',round(m.shape[0]/PX))
