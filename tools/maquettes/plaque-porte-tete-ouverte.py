# Tête ajourée : on garde le contour, l'œil, la narine, la bouche, les oreilles ; les petits traits en plus sont découpés (plus d'ouverture)
import cv2,numpy as np,sys
PX=20;corps,out=sys.argv[1:3];R0=int(float(sys.argv[3])*PX);BAND=int(float(sys.argv[4])*PX)
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def silh(x):
    h,w=x.shape;ff=np.pad(x,1).copy();mk=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(ff,mk,(0,0),2);return (ff[1:-1,1:-1]!=2).astype(np.uint8)
C=(cv2.imread(corps,0)<128).astype(np.uint8);S=silh(C)
zone=np.zeros_like(C);cv2.fillPoly(zone,[np.array([(70,85),(300,85),(300,175),(240,215),(190,262),(150,320),(25,320),(25,200)],np.int32)],1)
o=cv2.morphologyEx(C,cv2.MORPH_OPEN,disque(R0))           # les traits fins disparaissent, les gros restent
bande=S&(1-cv2.erode(S,disque(BAND)))
garde=np.zeros_like(C)
for (x,y,a,b) in [(192,168,48,36),(82,262,26,22),(70,305,58,18),(44,288,18,20)]:cv2.ellipse(garde,(x,y),(a,b),0,0,360,1,-1)  # œil, narine, bouche, lèvre
t=o|bande|(C&garde)
R=C.copy();R[zone>0]=t[zone>0]
n,l,s,c=cv2.connectedComponentsWithStats(R);big=1+np.argmax(s[1:,4]);print('morceaux retirés',n-2);R=(l==big).astype(np.uint8)
T=silh(R)&(1-R);n,l,s,c=cv2.connectedComponentsWithStats(T,connectivity=4)
for i in range(1,n):
    if zone[int(c[i][1]),int(c[i][0])] and s[i,4]<0.3*PX*PX:R[l==i]=1
cv2.imwrite(out,(1-R)*255)
cv2.imwrite(out.replace('.png','-tete.png'),cv2.resize(np.where(R[:360,:380]>0,40,255).astype(np.uint8),None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST))
