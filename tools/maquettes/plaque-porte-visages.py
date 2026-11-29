import cv2,numpy as np,sys
D='docs/maquettes/assets/plaque-porte/animaux/';PX=20
OUT=sys.argv[1]
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def traiter(a,eye_xmax=None):
    global SOURCILS
    SOURCILS=(a=='singe');globals()['CONTOUR']=(a=='herisson')
    sil=(cv2.imread(D+a+'-sil.png',0)<128).astype(np.uint8); tr=(cv2.imread(D+a+'-trous-d.png',0)<128).astype(np.uint8)
    wood=sil&(1-tr); n,l,s,c=cv2.connectedComponentsWithStats(wood); big=1+np.argmax(s[1:,4])
    grav=np.zeros_like(wood); cut=np.zeros_like(wood)
    nh,lh,sh,ch=cv2.connectedComponentsWithStats(tr)
    traites={};oeils=[]
    for i in range(1,n):
        if i==big: continue
        z=(l==i).astype(np.uint8); cs,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        circ=4*np.pi*s[i,4]/cv2.arcLength(cs[0],True)**2
        # trou qui l'entoure : on le remplit
        k=cv2.dilate(z,disque(3)); hs=set(np.unique(lh[(k>0)&(tr>0)]))-{0}
        for h in hs: traites[h]=traites.get(h,[])+[(i,circ)]
    for h,iles in traites.items():
        H=(lh==h).astype(np.uint8); wood|=H
        bord=H&(1-cv2.erode(H,disque(int(0.5*PX)))); grav|=bord        # contour gravé (1 mm)
        for i,circ in iles:
            z=(l==i).astype(np.uint8); x=s[i,0]/PX
            oeil=circ>0.85 and s[i,4]<16*PX*PX and (eye_xmax is None or x<eye_xmax)
            if oeil: cut|=z; oeils.append((s[i,0]+s[i,2]/2,s[i,1]+s[i,3]/2,s[i,2],s[i,3],h))
            elif CONTOUR and cv2.distanceTransform(z,cv2.DIST_L2,5).max()>0.9*PX: grav|=z&(1-cv2.erode(z,disque(int(0.35*PX))))   # grosse forme : contour gravé seulement
            else: grav|=z
    # un seul œil trouvé (renard) : l'autre trou d'œil, de même taille et à la même hauteur, reçoit le même
    if len(oeils)==1:
        ox,oy,ow,oh_,h0=oeils[0]; a0=sh[h0,4]; cx0,cy0=ch[h0]
        best=None
        for j in range(1,nh):
            if j==h0 or j in traites: continue
            if abs(sh[j,4]-a0)<0.2*a0 and abs(ch[j][1]-cy0)<2*PX and abs(ch[j][0]-cx0)<25*PX:
                if best is None or abs(ch[j][0]-cx0)<abs(ch[best][0]-cx0): best=j
        if best:
            H=(lh==best).astype(np.uint8); wood|=H; grav|=H&(1-cv2.erode(H,disque(int(0.5*PX))))
            dx=ox-cx0; px_=int(ch[best][0]-dx); py_=int(oy-cy0+ch[best][1])
            cv2.ellipse(cut,(px_,py_),(int(ow/2),int(oh_/2)),0,0,360,1,-1); oeils.append((px_,py_,ow,oh_,best))
    if SOURCILS:
        for ox,oy,ow,oh_,h0 in oeils:
            cv2.ellipse(grav,(int(ox),int(oy-oh_*1.3)),(int(ow*0.9),int(oh_*0.55)),0,200,340,1,int(0.6*PX))
    return sil,wood,grav,cut,traites,(lh,sh,ch,l,s,c)
def rendu(sil,wood,grav,cut,name):
    h,w=sil.shape; bg=np.full((h+80,w+80,3),(214,175,150),np.uint8)
    m=np.zeros((h+80,w+80),np.uint8); W=(wood&(1-cut)); m[40:40+h,40:40+w]=W
    sh=cv2.GaussianBlur(np.roll(np.roll(m,10,0),8,1).astype(np.float32),(0,0),6)
    bg=(bg*(1-0.35*sh[...,None])).astype(np.uint8)
    col=np.array((170,214,236),np.uint8); g=np.array((45,82,128),np.uint8)
    img=bg.copy(); img[m>0]=col
    G=np.zeros_like(m); G[40:40+h,40:40+w]=grav&W; img[G>0]=g
    cv2.imwrite(OUT+name+'.png',img)
for a,ex in (('singe',None),('renard',None),('herisson',22)):
    sil,wood,grav,cut,t,info=traiter(a,ex); print(a,{h:[(i,round(c,2)) for i,c in v] for h,v in t.items()})
    rendu(sil,wood,grav,cut,a)
