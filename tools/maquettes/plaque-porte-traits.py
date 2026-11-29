# Style « lion / éléphant » : chaque petite pièce (œil, nez, bouche, piquant) est reliée au dessin par un trait de bois.
import cv2,numpy as np,sys
from skimage.morphology import skeletonize
D='docs/maquettes/assets/plaque-porte/animaux/';PX=20
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def charge(a):
    sil=(cv2.imread(D+a+'-sil.png',0)<128).astype(np.uint8); tr=(cv2.imread(D+a+'-trous-d.png',0)<128).astype(np.uint8)
    return sil,sil&(1-tr)
def trait(m,p,q,ep):
    cv2.line(m,(int(p[0]),int(p[1])),(int(q[0]),int(q[1])),1,int(ep));cv2.circle(m,(int(q[0]),int(q[1])),int(ep/2),1,-1);cv2.circle(m,(int(p[0]),int(p[1])),int(ep/2),1,-1)
def relier(a):
    sil,wood=charge(a)
    D0=cv2.distanceTransform(wood,cv2.DIST_L2,5); ep=max(1.1*PX,min(2.0*PX,2*np.percentile(D0[D0>0],70)))   # épaisseur des traits du dessin
    for tour in range(40):
        n,l,s,c=cv2.connectedComponentsWithStats(wood)
        if n<=2:break
        big=1+np.argmax(s[1:,4]);main=(l==big).astype(np.uint8)
        dt,lab=cv2.distanceTransformWithLabels(1-main,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        ys,xs=np.where(main>0);idx=np.zeros(lab.max()+1,np.int64);idx[lab[ys,xs]]=ys*main.shape[1]+xs
        for i in range(1,n):
            if i==big:continue
            z=(l==i)
            if s[i,4]<1.5*PX*PX: wood[z]=0;continue
            zy,zx=np.where(z);
            w,h=s[i,2],s[i,3]
            if max(w,h)>2.6*min(w,h) and s[i,4]>8*PX*PX:   # pièce allongée (bouche, piquant) : on prolonge ses deux bouts
                sk=skeletonize(z).astype(np.uint8);ky,kx=np.where(sk)
                nb=cv2.filter2D(sk,-1,np.ones((3,3)))*sk;ey,ex=np.where(nb==2)
                for (y0,x0) in list(zip(ey,ex))[:2]:
                    d=dt[y0,x0];k=idx[lab[y0,x0]];q=(k%main.shape[1],k//main.shape[1])
                    trait(wood,(x0,y0),q,ep*0.8)
            else:   # œil, petite tache : un trait fin vers le dessin, l'œil garde sa forme ronde
                j=np.argmin(dt[zy,zx]);y0,x0=zy[j],zx[j];k=idx[lab[y0,x0]];q=(k%main.shape[1],k//main.shape[1])
                trait(wood,(x0,y0),q,max(1.0*PX,ep*0.5))
    return sil,wood
def rendu(sil,wood,coul=(38,60,92)):
    h,w=sil.shape;img=np.full((h+80,w+80,3),(214,175,150),np.uint8);m=np.zeros((h+80,w+80),np.uint8);m[40:40+h,40:40+w]=wood
    sh=cv2.GaussianBlur(np.roll(np.roll(m,10,0),8,1).astype(np.float32),(0,0),6);img=(img*(1-.4*sh[...,None])).astype(np.uint8);img[m>0]=coul;return img
def finir(a):
    sil,wood=relier(a)
    sm=(cv2.GaussianBlur(wood.astype(np.float32),(0,0),0.45*PX)>0.5).astype(np.uint8)   # bords lissés
    if cv2.connectedComponents(sm)[0]-1>1: sm|=wood
    return sil|sm,sm
def ecrire(a,dossier):
    # réécrit les fichiers de l'animal : silhouette, trous, plus de gravure, vignette
    sil,wood=finir(a);trous=sil&(1-wood);h,w=sil.shape
    for suf,x in (('sil',sil),('grav',np.zeros_like(sil)),('trous-d',trous),('trous-g',trous)): cv2.imwrite(f'{dossier}/{a}-{suf}.png',(1-x)*255)
    vig=np.zeros((h,w,4),np.uint8);vig[wood>0]=(150,196,228,255);cv2.imwrite(f'{dossier}/{a}-vignette.png',vig)
    return cv2.connectedComponents(wood)[0]-1
if __name__=='__main__' and sys.argv[1]=='--ecrire':
    for a in sys.argv[3:]: print(a,'morceaux',ecrire(a,sys.argv[2]))
    sys.exit()
if __name__=='__main__':
    out=sys.argv[1]
    for a in sys.argv[2:]:
        sil,wood=relier(a);n=cv2.connectedComponents(wood)[0]-1;print(a,'morceaux',n)
        cv2.imwrite(out+a+'.png',rendu(sil,wood));np.save(out+a+'.npy',wood)
