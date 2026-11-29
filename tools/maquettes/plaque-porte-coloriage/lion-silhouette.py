import cv2,numpy as np,sys
PX=20;HAUT=float(sys.argv[1]);out=sys.argv[2]
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
g=cv2.imread('lion3/source.png',0).astype(np.float32)
CIBLE=840.;HAUTJ=690.
roc_x=[0,110,230,330,370,480,560,700,720];roc_y=[842,822,812,828,840,855,858,862,862]
f=HAUT*PX/(CIBLE-12)
G=cv2.resize(g,None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC)
bois=(G<128).astype(np.uint8);H,W=bois.shape
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
r=np.interp(xx/f,roc_x,roc_y)*f
bois[yy>r-0.3*PX]=0                                   # le rocher est retiré
# le bas des pattes redressé : les quatre pattes à la même hauteur
dy=CIBLE*f-r;w=np.clip((yy-HAUTJ*f)/np.maximum(CIBLE*f-HAUTJ*f,1),0,1)
src=(yy-dy*w).astype(np.float32)
bois=(cv2.remap(bois.astype(np.float32),xx,src,cv2.INTER_LINEAR)>0.5).astype(np.uint8)
bois[int((CIBLE-0.5)*f):,:]=0
# traits trop fins renforcés (0,8 mm mini), miettes et trous minuscules retirés
bois=cv2.morphologyEx(bois,cv2.MORPH_CLOSE,disque(int(0.2*PX)))
inv=1-bois;n,l,s,c=cv2.connectedComponentsWithStats(inv,connectivity=4)
for i in range(1,n):
    if s[i,4]<0.6*PX*PX: bois[l==i]=1
n,l,s,c=cv2.connectedComponentsWithStats(bois);big=1+np.argmax(s[1:,4])
for i in range(1,n):
    if i!=big and s[i,4]<1.5*PX*PX: bois[l==i]=0
# morceaux isolés : reliés au plus proche
for t in range(20):
    n,l,s,c=cv2.connectedComponentsWithStats(bois)
    if n<=2:break
    big=1+np.argmax(s[1:,4]);main=(l==big).astype(np.uint8)
    dt,lab=cv2.distanceTransformWithLabels(1-main,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(main);idx=np.zeros(lab.max()+1,np.int64);idx[lab[ys,xs]]=ys*W+xs
    for i in range(1,n):
        if i==big:continue
        zy,zx=np.where(l==i);j=np.argmin(dt[zy,zx]);k=idx[lab[zy[j],zx[j]]]
        cv2.line(bois,(int(zx[j]),int(zy[j])),(int(k%W),int(k//W)),1,int(0.9*PX))
ys=np.where(bois.any(1))[0];bas=ys.max()
for x in np.where(bois[bas-int(1.5*PX):bas+1].any(0))[0]:
    col=np.where(bois[:,x])[0];bois[col.max():bas+1,x]=1
ys,xs=np.where(bois);bois=bois[ys.min():ys.max()+1,xs.min():xs.max()+1]
np.save(out+'.npy',bois);h,w2=bois.shape
dmin=cv2.distanceTransform(bois,cv2.DIST_L2,5)
print('morceaux',cv2.connectedComponents(bois)[0]-1,'mm',round(w2/PX),round(h/PX))
barre=np.ones((int(5.5*PX),w2+2*PX),np.uint8)
M=np.zeros((h+barre.shape[0]-PX//2,w2+2*PX),np.uint8);M[:h,PX:PX+w2]=bois;M[h-PX//2:,:]|=barre
hh,ww=M.shape;img=np.full((hh+80,ww+80,3),(214,175,150),np.uint8);Z=np.zeros((hh+80,ww+80),np.uint8);Z[40:40+hh,40:40+ww]=M
sh=cv2.GaussianBlur(np.roll(np.roll(Z,10,0),8,1).astype(np.float32),(0,0),6);img=(img*(1-.4*sh[...,None])).astype(np.uint8)
a=img.copy();a[Z>0]=(170,214,236);b=img.copy();b[Z>0]=(38,60,92)
cv2.imwrite(out+'.png',np.hstack([a,b]))
