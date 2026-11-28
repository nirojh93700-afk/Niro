import numpy as np, cv2
U='docs/creations/plaque-monuments/dessins/'
def lire(f,box,seuil=140):
    g=cv2.imread(U+f,cv2.IMREAD_GRAYSCALE); x1,y1,x2,y2=box; g=g[y1:y2,x1:x2]
    return (g<seuil).astype(np.uint8)
def remplir(ink,k=5):
    f=cv2.morphologyEx(ink,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))
    n,lab,st,_=cv2.connectedComponentsWithStats(f); keep=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); f=(lab==keep).astype(np.uint8)
    h,w=f.shape; ff=np.pad(f,1); m=np.zeros((h+4,w+4),np.uint8); cv2.floodFill(ff,m,(0,0),2)
    return (ff[1:-1,1:-1]!=2).astype(np.uint8)
def crop(sil,ink):
    ys,xs=np.where(sil); sl=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1)); return sil[sl],(ink&sil)[sl]
M={}
# Colisée : on coupe sous la ligne de sol
ink=lire('colisee.jpg',(80,110,668,553)); sil=remplir(ink,7)
sil=cv2.morphologyEx(sil,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); M['colisee']=crop(sil,ink)
# Parthénon : sans le texte, jusqu'au haut des rochers
ink=lire('parthenon.jpg',(22,40,478,345)); sil=remplir(ink,5); M['parthenon']=crop(sil,ink)
# Tour Eiffel
ink=lire('tour-eiffel.jpg',(0,0,587,1024),120); sil=remplir(ink,5); M['eiffel']=crop(sil,ink)
# Chameau : régions blanches du corps à partir de points posés dans le dessin
g=cv2.imread(U+'pyramide-chameau.jpg',cv2.IMREAD_GRAYSCALE); ink=(g<150).astype(np.uint8)
ferme=cv2.dilate(ink,np.ones((3,3),np.uint8))
seeds=[(610,262),(565,300),(575,350),(560,420),(500,455),(440,470),(470,430),(412,520),(452,560),(540,560),(560,560),(417,600),(450,600),(546,600),(568,620)]
cam=np.zeros_like(ink)
for (x,y) in seeds:
    if ferme[y,x]: print('graine sur un trait',x,y); continue
    m=np.zeros((g.shape[0]+2,g.shape[1]+2),np.uint8); f2=ferme.copy()
    cv2.floodFill(f2,m,(x,y),2); r=(f2==2)
    if r.sum()>30000: print('fuite',x,y,r.sum()); continue
    cam|=r.astype(np.uint8)
cam=cv2.dilate(cam,np.ones((5,5),np.uint8))
cam=cv2.morphologyEx(cam,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
h,w=cam.shape; ff=np.pad(cam,1); m=np.zeros((h+4,w+4),np.uint8); cv2.floodFill(ff,m,(0,0),2); cam=(ff[1:-1,1:-1]!=2).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(cam); cam=(lab==1+np.argmax(st[1:,cv2.CC_STAT_AREA])).astype(np.uint8)
np.save('mon/cam_sil.npy',cam); np.save('mon/cam_ink.npy',ink)
for k,(s,i) in M.items(): np.save(f'mon/{k}_sil.npy',s); np.save(f'mon/{k}_ink.npy',i)
# planche de contrôle
vis=[]
for k,(s,i) in list(M.items())+[('chameau',(cam,ink&cam))]:
    im=np.full(s.shape+(3,),255,np.uint8); im[s>0]=(170,214,236); im[i>0]=(40,40,40)
    im=cv2.resize(im,(int(300*s.shape[1]/s.shape[0]),300)); vis.append(im)
cv2.imwrite('mon/controle.png',np.hstack(vis))
