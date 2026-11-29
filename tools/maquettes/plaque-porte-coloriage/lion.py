import cv2,numpy as np,sys
PX=20;HAUT=float(sys.argv[1]);EP=float(sys.argv[2]);out=sys.argv[3]
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
g=cv2.imread('lion2/source.jpg',0).astype(np.float32)
f=HAUT*PX/(470-80)                       # pixels de l'image -> points à 20/mm (lion + rocher)
G=cv2.resize(g,None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC)
lig=(G<150).astype(np.uint8)
P=lambda pts:(np.array(pts,np.float32)*f).astype(np.int32)
lion=[(95,80),(150,74),(197,92),(217,128),(226,190),(240,238),(272,262),(296,266),(300,272),(312,268),(326,276),(334,300),(331,340),(322,366),(306,372),(301,388),(311,420),(316,447),(280,447),(262,437),(240,432),(205,436),(185,418),(130,416),(75,418),(62,400),(72,330),(58,282),(44,230),(48,170),(58,118)]
rocher=[(47,426),(79,418),(234,423),(274,436),(325,452),(325,470),(47,470)]
zone=np.zeros_like(lig);cv2.fillPoly(zone,[P(lion)],1)
traits=lig&zone
n,l,st,c=cv2.connectedComponentsWithStats(traits,connectivity=8);keep=np.zeros(n,bool);keep[1:]=st[1:,4]>(1.2*PX)**2;traits=keep[l].astype(np.uint8)
# sans rocher : le bas des pattes est redressé pour que les quatre pattes arrivent à la même hauteur
def roc(x): return np.interp(x/f,[60,110,225,300,330],[414,414,432,455,460])*f
CIBLE=436*f;HAUTJ=330*f
H_,W_=traits.shape;yy,xx=np.mgrid[0:H_,0:W_].astype(np.float32)
r=roc(xx);dy=CIBLE-r;w=np.clip((yy-HAUTJ)/np.maximum(r-HAUTJ,1),0,1.4)
src_y=(yy-dy*np.clip((yy-HAUTJ)/np.maximum(CIBLE-HAUTJ,1),0,1)).astype(np.float32)
traits=(cv2.remap(traits.astype(np.float32),xx,src_y,cv2.INTER_LINEAR)>0.3).astype(np.uint8)
traits[int(CIBLE+0.4*PX):,:]=0
bois=cv2.dilate(traits,disque(int(EP*PX/2)))
socle=np.zeros_like(lig);cv2.fillPoly(socle,[P(rocher)],1);socle=socle&(1-cv2.erode(socle,disque(int(1.1*PX))))   # le rocher : seulement son contour
n,l,s,c=cv2.connectedComponentsWithStats(bois);big=1+np.argmax(s[1:,4]);print('morceaux',n-1)
for t in range(20):
    n,l,s2,c2=cv2.connectedComponentsWithStats(bois)
    if n<=2:break
    big=1+np.argmax(s2[1:,4]);main=(l==big).astype(np.uint8)
    dt,lab=cv2.distanceTransformWithLabels(1-main,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    yy,xx=np.where(main);idx=np.zeros(lab.max()+1,np.int64);idx[lab[yy,xx]]=yy*main.shape[1]+xx
    for i in range(1,n):
        if i==big:continue
        zy,zx=np.where(l==i);j=np.argmin(dt[zy,zx]);k=idx[lab[zy[j],zx[j]]]
        cv2.line(bois,(int(zx[j]),int(zy[j])),(int(k%main.shape[1]),int(k//main.shape[1])),1,int(EP*PX))
ys2=np.where(bois.any(1))[0];bas=ys2.max()
for x in np.where(bois[bas-int(1.5*PX):bas+1].any(0))[0]:
    col=np.where(bois[:,x])[0];bois[col.max():bas+1,x]=1
print('apres liaison',cv2.connectedComponents(bois)[0]-1)
ys,xs=np.where(bois);bois=bois[ys.min():ys.max()+1,xs.min():xs.max()+1]
np.save(out+'.npy',bois)
hh,ww=bois.shape;img=np.full((hh+80,ww+80,3),(214,175,150),np.uint8);M=np.zeros((hh+80,ww+80),np.uint8);M[40:40+hh,40:40+ww]=bois
sh=cv2.GaussianBlur(np.roll(np.roll(M,10,0),8,1).astype(np.float32),(0,0),6);img=(img*(1-.4*sh[...,None])).astype(np.uint8)
a=img.copy();a[M>0]=(170,214,236);b=img.copy();b[M>0]=(38,60,92)
cv2.imwrite(out+'.png',np.hstack([a,b]));print('mm',round(ww/PX),round(hh/PX))
