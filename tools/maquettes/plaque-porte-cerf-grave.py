import cv2,numpy as np,sys
PX=20;src,out=sys.argv[1:3]
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
C=(cv2.imread(src,0)<128).astype(np.uint8);h,w=C.shape
Cs=cv2.morphologyEx(np.pad(C,60),cv2.MORPH_CLOSE,disque(int(0.3*PX)))[60:-60,60:-60]
f=np.pad(Cs,2);mk=np.zeros((h+6,w+6),np.uint8);cv2.floodFill(f,mk,(0,0),2)
W=(f[2:-2,2:-2]!=2).astype(np.uint8)|C
n,l,st,c=cv2.connectedComponentsWithStats(W);W=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
G=C&W
cv2.imwrite(out+'-bois.png',(1-W)*255);cv2.imwrite(out+'-gravure.png',(1-G)*255)
bar=int(5*PX);M=np.zeros((h+bar,w+2*PX),np.uint8);M[:h,PX:PX+w]=W;M[h-int(0.8*PX):,:]=1
GG=np.zeros_like(M);GG[:h,PX:PX+w]=G
hh,ww=M.shape;img=np.full((hh+80,ww+80,3),(214,175,150),np.uint8);Z=np.zeros((hh+80,ww+80),np.uint8);Z[40:40+hh,40:40+ww]=M
sh=cv2.GaussianBlur(np.roll(np.roll(Z,10,0),8,1).astype(np.float32),(0,0),6);img=(img*(1-.4*sh[...,None])).astype(np.uint8);img[Z>0]=(150,196,226)
Gz=np.zeros_like(Z);Gz[40:40+hh,40:40+ww]=GG;gb=cv2.GaussianBlur(Gz.astype(np.float32),(0,0),1.0)
img=(img*(1-0.8*gb[...,None])+np.array([40,60,95])*0.8*gb[...,None]).astype(np.uint8)
cv2.imwrite(out+'.png',img)
# zones fines du bois (moins de 1 mm)
fin=W-cv2.morphologyEx(W,cv2.MORPH_OPEN,disque(int(0.5*PX)));print('mm',round(w/PX,1),round(h/PX,1),'pixels bois < 1 mm',int(fin.sum()))
