# Style « gravure » : les zones où le dessin est dense deviennent des masses de bois, le reste est découpé
import cv2,numpy as np,sys
PX=20;HAUT=85;out=sys.argv[1];SIG=float(sys.argv[2]);T=int(sys.argv[3]);EP=float(sys.argv[4])
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
g=cv2.imread('source.jpg',0);ys,xs=np.where(g<140);g=g[ys.min()-5:ys.max()+6,xs.min()-5:xs.max()+6]
f=HAUT*PX/g.shape[0];G=cv2.resize(g,None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC)
B=cv2.GaussianBlur(G.astype(np.float32),(0,0),SIG*PX)
M=(B<T).astype(np.uint8)
L=(G<120).astype(np.uint8);n,l,s,c=cv2.connectedComponentsWithStats(L)
for i in range(1,n):
    if max(s[i,2],s[i,3])<6*PX:L[l==i]=0
M|=cv2.dilate(L,disque(int(EP*PX)))
h,w=M.shape;ff=np.pad(cv2.dilate(M,disque(8)),1).copy();mk=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(ff,mk,(0,0),2);S=cv2.erode((ff[1:-1,1:-1]!=2).astype(np.uint8),disque(8))
M&=S;M=cv2.morphologyEx(M,cv2.MORPH_OPEN,disque(int(0.3*PX)))
n,l,s,c=cv2.connectedComponentsWithStats(M);M=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
ff=np.pad(M,1).copy();mk=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(ff,mk,(0,0),2);Tr=((ff[1:-1,1:-1]!=2)&(M==0)).astype(np.uint8)
n,l,s,c=cv2.connectedComponentsWithStats(Tr,connectivity=4)
for i in range(1,n):
    if s[i,4]<0.5*PX*PX:M[l==i]=1
cv2.imwrite(out,(1-M)*255)
