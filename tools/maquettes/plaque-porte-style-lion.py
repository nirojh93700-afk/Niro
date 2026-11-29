# Girafe au style du lion : traits épais, petites cellules comblées, vrai visage gardé (rien qui tombe)
import cv2,numpy as np,sys
PX=20;src,out=sys.argv[1:3];EP_C=float(sys.argv[3]);EP_T=float(sys.argv[4]);MIN=float(sys.argv[5])
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
m=(cv2.imread(src,0)<128).astype(np.uint8);h,w=m.shape
zone=np.zeros_like(m);cv2.fillPoly(zone,[np.array([(0,0),(345,0),(345,175),(255,250),(150,335),(0,335)],np.int32)],1)
C=cv2.dilate(m,disque(max(1,int(EP_C*PX))));T=cv2.dilate(m,disque(max(1,int(EP_T*PX)))) if EP_T>0 else m
R=np.where(zone>0,T,C).astype(np.uint8)
ff=np.pad(R,1).copy();mk=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(ff,mk,(0,0),2);S=(ff[1:-1,1:-1]!=2).astype(np.uint8)
tr=S&(1-R);n,l,s,c=cv2.connectedComponentsWithStats(tr,connectivity=4)
for i in range(1,n):
    lim=0.25 if zone[int(c[i][1]),int(c[i][0])] else MIN
    if s[i,4]/PX/PX<lim:R[l==i]=1
n,l,s,c=cv2.connectedComponentsWithStats(R);big=1+np.argmax(s[1:,4])
print('morceaux à part',n-2);R=(l==big).astype(np.uint8)
cv2.imwrite(out,(1-R)*255)
from skimage.morphology import skeletonize
d=cv2.distanceTransform(R,cv2.DIST_L2,5);sk=skeletonize(R>0);print('épaisseur médiane',round(float(np.median(2*d[sk]/PX)),2))
