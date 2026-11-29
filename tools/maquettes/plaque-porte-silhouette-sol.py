import cv2,numpy as np,sys
PX=20;HAUT=90
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
g=cv2.imread(sys.argv[1],0);K=4;G=cv2.resize(g,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC)
m=(G<128).astype(np.uint8);SOL=946*K;HB=895*K
haut=m.copy();haut[HB:]=0
n,l,s,c=cv2.connectedComponentsWithStats(haut);big=1+np.argmax(s[1:,4]);gir=(l==big).astype(np.uint8)
cols=np.zeros(m.shape[1],np.uint8);cols[np.where(gir[HB-1])[0]]=1
cols=cv2.dilate(cols[None],np.ones((1,9*K),np.uint8))[0]
bas=m[HB:SOL]*cols[None];gir[HB:SOL]=bas
n,l,s,c=cv2.connectedComponentsWithStats(gir);big=1+np.argmax(s[1:,4]);gir=(l==big).astype(np.uint8)
ys,xs=np.where(gir);gir=gir[ys.min():ys.max()+1,xs.min():xs.max()+1]
f=HAUT*PX/gir.shape[0];B=cv2.resize(gir.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA);bois=(B>0.5).astype(np.uint8)
n,l,s,c=cv2.connectedComponentsWithStats(bois);big=1+np.argmax(s[1:,4]);bois=(l==big).astype(np.uint8)
# morceaux de bois enfermés dans un trou (à part) : signalés
inv=1-bois;n2,l2,s2,c2=cv2.connectedComponentsWithStats(inv,connectivity=4)
# vérif traits trop fins
fin=bois-cv2.morphologyEx(bois,cv2.MORPH_OPEN,disque(int(0.35*PX)))
cv2.imwrite(sys.argv[2]+'-bois.png',(1-bois)*255)
h,W=bois.shape;barre=np.ones((int(5.5*PX),W+2*PX),np.uint8)
M=np.zeros((h+barre.shape[0]-PX//2,W+2*PX),np.uint8);M[:h,PX:PX+W]=bois;M[h-PX//2:,:]|=barre
hh,ww=M.shape;img=np.full((hh+80,ww+80,3),(214,175,150),np.uint8);Z=np.zeros((hh+80,ww+80),np.uint8);Z[40:40+hh,40:40+ww]=M
sh=cv2.GaussianBlur(np.roll(np.roll(Z,10,0),8,1).astype(np.float32),(0,0),6);img=(img*(1-.4*sh[...,None])).astype(np.uint8)
a=img.copy();a[Z>0]=(170,214,236);b=img.copy();b[Z>0]=(38,60,92)
cv2.imwrite(sys.argv[2]+'.png',np.hstack([a,b]));print('mm',round(W/PX),round(h/PX),'pièces',1,'trous',n2-2,'pixels fins',int(fin.sum()))
