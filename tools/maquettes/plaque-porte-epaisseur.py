# Même épaisseur de traits pour tous les animaux : chaque trait du dessin est redessiné à la même largeur (CIBLE mm),
# les parties pleines (corps du singe, tête du zèbre…) gardent leur forme. Rien ne se détache, les pattes restent sur la barre.
# Usage : python3 tools/maquettes/plaque-porte-epaisseur.py <masque.png entrée> <masque.png sortie> [cible mm]
import sys,cv2,numpy as np
from skimage.morphology import skeletonize
PX=20;E,S=sys.argv[1:3];CIBLE=float(sys.argv[3]) if len(sys.argv)>3 else 2.0;PLEIN=2.3   # au-delà de 2,3 mm de demi-largeur : partie pleine
m=(cv2.imread(E,0)<128).astype(np.uint8);h,w=m.shape
dt=cv2.distanceTransform(m,cv2.DIST_L2,5);sk=skeletonize(m)>0
plein=(dt>PLEIN*PX).astype(np.uint8)
blobs=cv2.dilate(plein,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(PLEIN*PX)+1,)*2))&m   # les parties pleines, gardées telles quelles
o=blobs.copy();r=int(CIBLE*PX/2)
ys,xs=np.where(sk&(dt<=PLEIN*PX))
for y,x in zip(ys,xs):cv2.circle(o,(int(x),int(y)),r,1,-1)
# rien ne flotte
for t in range(30):
    n,l,s,c=cv2.connectedComponentsWithStats(o)
    if n<=2:break
    big=1+np.argmax(s[1:,4]);main=(l==big).astype(np.uint8)
    d2,lab=cv2.distanceTransformWithLabels(1-main,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    yy,xx=np.where(main);idx=np.zeros(lab.max()+1,np.int64);idx[lab[yy,xx]]=yy*w+xx
    for i in range(1,n):
        if i==big:continue
        zy,zx=np.where(l==i);j=np.argmin(d2[zy,zx]);k=idx[lab[zy[j],zx[j]]]
        cv2.line(o,(int(zx[j]),int(zy[j])),(int(k%w),int(k//w)),1,int(CIBLE*PX*0.8))
o=(cv2.GaussianBlur(o.astype(np.float32),(0,0),0.25*PX)>0.5).astype(np.uint8)
# les pattes jusqu'en bas
bas=h-1
for x in np.where(o[bas-int(2*PX):bas+1].any(0))[0]:
    col=np.where(o[:,x])[0];o[col.max():bas+1,x]=1
cv2.imwrite(S,(1-o)*255);print(S,'morceaux',cv2.connectedComponents(o)[0]-1)
