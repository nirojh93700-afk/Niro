# Prépare la bibliothèque de dessins de l'outil « Plaque de porte » de L'atelier.
# Pour chaque dessin : <id>-sil.png (bois), <id>-grav.png (traits gravés), <id>-trous-d.png (trous de la version découpe),
# <id>-trous-g.png (trous de la version gravée, ex. le vide de la tour Eiffel). 20 points par mm, à la taille de référence.
# Usage : python3 tools/gravure/plaque-porte-bibliotheque.py   (depuis la racine du dépôt)
import json, math, random, os, numpy as np, cv2
PX=20
OUT='public/atelier-outils/plaque'
D='docs/creations/'
SRC=D+'plaque-dinosaures/dessin-bebes-dinosaures.jpg'
E_=lambda mm:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(max(3,int(mm*PX))|1,)*2)
BOX={'bebe':(5,100,360,465),'tricera':(435,15,730,360),'trex':(35,895,440,1290)}
TRAIT_MM=1.8     # largeur du bois des traits
TROU_MM2=14      # un vide plus petit reste en bois (gravé)
src=cv2.imread(SRC,cv2.IMREAD_GRAYSCALE)
def dino_grave(nom, k):
    x1,y1,x2,y2=BOX[nom]; g=src[y1:y2,x1:x2]
    g=cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
    ink=(g<140).astype(np.uint8)
    # silhouette pleine du dinosaure (le plus grand dessin de la case)
    n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(ink,np.ones((9,9),np.uint8)))
    keep=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); corps=ink&(lab==keep).astype(np.uint8)
    ferme=cv2.morphologyEx(corps,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
    h,w=ferme.shape; ff=np.pad(ferme,1); m=np.zeros((h+4,w+4),np.uint8)
    cv2.floodFill(ff,m,(0,0),2); cut=(ff[1:-1,1:-1]!=2).astype(np.uint8)
    cut=cv2.morphologyEx(cut,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
    # gravure : tous les traits intérieurs (yeux, bouche, taches, pattes), le contour extérieur est la découpe
    trait=cv2.dilate(ink,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
    dedans=cv2.distanceTransform(cut,cv2.DIST_L2,5)>0.75*PX
    grav=trait&dedans.astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(grav)
    for i in range(1,n):
        if st[i,cv2.CC_STAT_AREA]<0.25*PX*PX: grav[lab==i]=0
    ys,xs=np.where(cut); sl=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1))
    return cut[sl],grav[sl]

def dino_decoupe(nom, k):
    x1,y1,x2,y2=BOX[nom]; g=src[y1:y2,x1:x2]
    g=cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
    ink=(g<140).astype(np.uint8)
    # silhouette pleine du dinosaure (le plus grand dessin de la case)
    n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(ink,np.ones((9,9),np.uint8)))
    keep=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); corps=ink&(lab==keep).astype(np.uint8)
    ferme=cv2.morphologyEx(corps,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
    h,w=ferme.shape; ff=np.pad(ferme,1); m=np.zeros((h+4,w+4),np.uint8)
    cv2.floodFill(ff,m,(0,0),2); cut=(ff[1:-1,1:-1]!=2).astype(np.uint8)
    cut=cv2.morphologyEx(cut,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
    # ---- version DÉCOUPE : les traits intérieurs deviennent des fentes, avec des ponts pour que rien ne tombe ----
    E=lambda mm:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(max(3,int(mm*PX))|1,)*2)
    bord=cv2.distanceTransform(cut,cv2.DIST_L2,5)
    # pupilles : les taches noires pleines de l'oeil -> un rond découpé (le reflet blanc est inclus dans le trou)
    dti=cv2.distanceTransform(ink,cv2.DIST_L2,5)
    n,lab,st,_=cv2.connectedComponentsWithStats(ink)
    pup=np.zeros_like(ink)
    for i in range(1,n):
        m=lab==i
        if dti[m].max()>0.55*PX and st[i,cv2.CC_STAT_AREA]<40*PX*PX:
            p=np.zeros_like(ink); p[m]=1
            ys,xs=np.where(m); cv2.fillPoly(p,[cv2.convexHull(np.stack([xs,ys],1).astype(np.int32))],1); pup|=p
    autour=cv2.dilate(pup,E(3.2))
    fente=cv2.dilate(ink,E(0.35))&(1-autour)           # trait du dessin -> fente d'environ 1 mm (pas autour des yeux)
    fente|=pup
    fente&=(bord>1.7*PX).astype(np.uint8)              # jamais à moins de 1,7 mm du bord : le bord tient
    bois=cut&(1-fente)
    # bois trop fin entre deux fentes (dents, doigts) : réuni avec la fente (détail simplifié)
    ouvert=cv2.morphologyEx(bois,cv2.MORPH_OPEN,E(1.4))
    fin=bois&(1-ouvert)&cv2.dilate(fente,E(1.0))&(bord>1.0*PX).astype(np.uint8)&(1-autour)
    bois&=1-fin
    # îlots : les tout petits (reflet de l'oeil) tombent dans le trou, les autres sont accrochés par 2 ponts
    n,lab,st,_=cv2.connectedComponentsWithStats(bois,connectivity=4)
    main=1+np.argmax(st[1:,cv2.CC_STAT_AREA])
    for i in range(1,n):
        if i!=main and st[i,cv2.CC_STAT_AREA]<1.2*PX*PX: bois[lab==i]=0
    for _ in range(6):
        n,lab,st,_=cv2.connectedComponentsWithStats(bois,connectivity=4)
        if n<=2: break
        main=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); M_=(lab==main).astype(np.uint8)
        dm=cv2.distanceTransform(1-M_,cv2.DIST_L2,5)
        for i in range(1,n):
            if i==main: continue
            ys,xs=np.where(lab==i); d=dm[ys,xs]
            j=np.argmin(d); p1=(xs[j],ys[j])
            loin=(xs-p1[0])**2+(ys-p1[1])**2; cand=d<d[j]+1.2*PX
            score=np.where(cand,loin,-1); j2=np.argmax(score)
            pts=[p1]+([(xs[j2],ys[j2])] if score[j2]>(4*PX)**2 else [])
            for (px,py) in pts:
                r=int(dm[py,px])+3; y1,x1=max(0,py-r),max(0,px-r)
                sy,sx=np.where(M_[y1:py+r+1,x1:px+r+1]); q=np.argmin((sy+y1-py)**2+(sx+x1-px)**2)
                cv2.line(bois,(int(px),int(py)),(int(sx[q]+x1),int(sy[q]+y1)),1,int(1.2*PX))
        bois&=cut
    n,_=cv2.connectedComponents(bois,connectivity=4); assert n==2,"%s : %d morceaux"%(nom,n-1)
    cut=bois; grav=np.zeros_like(cut)
    ys,xs=np.where(cut); sl=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1))
    return cut[sl],grav[sl]

def charger(nom,h_mm):
    s=np.load(f'{TMP}/{nom}_sil.npy'); i=np.load(f'{TMP}/{nom}_ink.npy')
    k=h_mm*PX/s.shape[0]
    s=(cv2.resize(s*255,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)>127).astype(np.uint8)
    i=(cv2.resize(i.astype(np.float32),(s.shape[1],s.shape[0]),interpolation=cv2.INTER_AREA)>0.28).astype(np.uint8)&s
    return s,i,k
def socle(s):
    # remplit sous chaque colonne jusqu'en bas : base bien droite pour poser sur la barre
    s=s.copy(); h=s.shape[0]
    for x in range(s.shape[1]):
        ys=np.where(s[:,x])[0]
        if len(ys) and ys.max()>h-0.18*h: s[ys.max():,x]=1
    return s
def pyramide(h_mm):
    """Pyramide de Gizeh dessinée comme une vraie : assises de blocs irréguliers, arête, face au soleil claire,
    face à l'ombre hachurée, bords en escalier, sommet un peu tronqué, quelques blocs abîmés."""
    rnd=random.Random(11)
    H=int(h_mm*PX); W=int(H*1.6); ax=int(W*0.47)            # sommet un peu à gauche, comme vu de trois quarts
    rx=int(W*0.56)                                          # pied de l'arête
    s=np.zeros((H,W),np.uint8); i=np.zeros_like(s); t=max(2,int(0.16*PX))
    top=int(0.035*H)                                        # sommet tronqué (le pyramidion a disparu)
    # assises : plus fines en haut, plus hautes en bas
    ys=[top]; y=top
    while y<H-1:
        y+=max(int(0.9*PX),int((0.9+1.0*y/H)*PX*rnd.uniform(0.9,1.1))); ys.append(min(y,H-1))
    gx=lambda y:int(ax-(ax)*(y)/H)                           # bord gauche
    dx=lambda y:int(ax+(W-1-ax)*(y)/H)                       # bord droit
    rid=lambda y:int(ax+(rx-ax)*(y)/H)                       # arête
    # silhouette en escalier : chaque assise dépasse un peu
    for y0,y1 in zip(ys,ys[1:]):
        cv2.rectangle(s,(gx(y1),y0),(dx(y1),y1),1,-1)
    cv2.rectangle(s,(gx(top)-int(0.6*PX),0),(dx(top)+int(0.6*PX),top),0,-1)
    for y0,y1 in zip(ys,ys[1:]):
        # ligne d'assise, avec de petites interruptions (blocs usés)
        x=gx(y0)
        while x<dx(y0):
            l=int(rnd.uniform(4,11)*PX)
            if rnd.random()<0.88: cv2.line(i,(x,y0),(min(x+l,dx(y0)),y0),1,t)
            x+=l+int(rnd.uniform(0.2,0.6)*PX)
        # joints verticaux entre blocs, décalés d'une assise à l'autre
        x=gx(y1)+int(rnd.uniform(0.5,2.5)*PX)
        while x<dx(y1)-int(0.8*PX):
            if abs(x-rid(y0))>int(0.5*PX): cv2.line(i,(x,y0),(x,y1),1,t)
            x+=int(rnd.uniform(1.6,3.4)*PX)
        # quelques blocs abîmés : petit éclat noir
        if rnd.random()<0.5:
            xc=int(rnd.uniform(gx(y1),dx(y1))); cv2.ellipse(i,(xc,(y0+y1)//2),(int(0.5*PX),max(2,(y1-y0)//3)),0,0,360,1,-1)
    # arête
    cv2.line(i,(ax,top),(rx,H-1),1,int(0.28*PX))
    # face à l'ombre (à droite de l'arête) : hachures fines en biais
    ombre=np.zeros_like(s); cv2.fillPoly(ombre,[np.array([[ax,top],[rx,H-1],[W-1,H-1],[dx(top),top]],np.int32)],1)
    hach=np.zeros_like(s); pas=int(0.6*PX)
    for k in range(-H,W,pas): cv2.line(hach,(k,0),(k+H//2,H),1,max(2,int(0.14*PX)))
    i|=hach&ombre
    # sable au pied
    for k in range(14):
        xc=int(rnd.uniform(0.05,0.95)*W); cv2.ellipse(i,(xc,H-int(0.5*PX)),(int(rnd.uniform(1,2.5)*PX),int(0.25*PX)),0,180,360,1,t)
    return s,i&s
def trous(nom,s,i):
    """Version découpe : ce qui devient un trou dans chaque monument."""
    bord=cv2.distanceTransform(s,cv2.DIST_L2,5)
    if nom=='eiffel':
        vide=cv2.erode(s&(1-i),E_(0.5))
        n,lab,st,_=cv2.connectedComponentsWithStats(vide); dt=cv2.distanceTransform(vide,cv2.DIST_L2,5); h=np.zeros_like(s)
        for j in range(1,n):
            m=lab==j
            if st[j,cv2.CC_STAT_AREA]>0.5*PX*PX and dt[m].max()>0.28*PX: h[m]=1
        return h&(bord>0.9*PX)
    if nom=='pyramide':
        f=cv2.morphologyEx(i,cv2.MORPH_OPEN,np.ones((1,int(4*PX)),np.uint8))   # seulement les assises (lignes horizontales)
        f=cv2.dilate(f,E_(0.6))
        # ponts : on coupe les fentes tous les 9 mm
        for x in range(0,s.shape[1],int(9*PX)): f[:,x:x+int(1.3*PX)]=0
        return f&(bord>1.6*PX)
    if nom=='colisee':
        dense=cv2.blur(i.astype(np.float32),(int(1.6*PX),)*2)>0.36
        h=cv2.morphologyEx(dense.astype(np.uint8),cv2.MORPH_OPEN,E_(1.5))
        n,lab,st,_=cv2.connectedComponentsWithStats(h)
        for j in range(1,n):                       # on ne garde que les arches (plus hautes que larges)
            if st[j,cv2.CC_STAT_HEIGHT]<1.1*st[j,cv2.CC_STAT_WIDTH] or st[j,cv2.CC_STAT_AREA]<2*PX*PX: h[lab==j]=0
        return h&(bord>1.2*PX)
    h=np.zeros_like(s)
    vide=s&(1-cv2.dilate(i,E_(0.5))); n,lab,st,_=cv2.connectedComponentsWithStats(vide)
    for j in range(1,n):
        hh,ww=st[j,cv2.CC_STAT_HEIGHT],st[j,cv2.CC_STAT_WIDTH]
        if hh>2.6*ww and hh>6*PX and st[j,cv2.CC_STAT_AREA]>4*PX*PX: h[lab==j]=1
    return h&(bord>1.2*PX)


def remplir_trous(c):
    h,w=c.shape; ff=np.pad(c,1); m=np.zeros((h+4,w+4),np.uint8); cv2.floodFill(ff,m,(0,0),2); return (ff[1:-1,1:-1]!=2).astype(np.uint8)
def sauver(id_, sil, grav, td, tg):
    os.makedirs(OUT,exist_ok=True)
    for suf,m in (('sil',sil),('grav',grav),('trous-d',td),('trous-g',tg)):
        cv2.imwrite(f'{OUT}/{id_}-{suf}.png',(1-m.astype(np.uint8))*255)   # noir = présent
    return {'w':round(sil.shape[1]/PX,2),'h':round(sil.shape[0]/PX,2)}
TMP='/tmp/plaque-porte-prep'; os.makedirs(TMP,exist_ok=True)
U=D+'plaque-monuments/dessins/'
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
for k,(s,i) in M.items(): np.save(f'{TMP}/{k}_sil.npy',s); np.save(f'{TMP}/{k}_ink.npy',i)

bib={'themes':[]}
# --- dinosaures : la même découpe à la même échelle pour les deux versions
src=cv2.imread(SRC,cv2.IMREAD_GRAYSCALE)
th={'id':'dinosaures','nom':'Dinosaures','dessins':[]}
for id_,nom in (('bebe','Petit dinosaure'),('trex','T-rex'),('tricera','Tricératops')):
    cg,gg=dino_grave(id_,3.3); cd,_=dino_decoupe(id_,3.3)
    sil=remplir_trous(cd) if cd.shape==cg.shape else cg
    H=max(cg.shape[0],cd.shape[0]); W=max(cg.shape[1],cd.shape[1])
    pad=lambda m:np.pad(m,((0,H-m.shape[0]),(0,W-m.shape[1])))
    cg,gg,cd=pad(cg),pad(gg),pad(cd)
    td=cg&(1-cd)
    info=sauver('dino-'+id_,cg,gg,td,np.zeros_like(cg)); info.update(id='dino-'+id_,nom=nom); th['dessins'].append(info)
bib['themes'].append(th)
# --- monuments
th={'id':'monuments','nom':'Monuments','dessins':[]}
MODE='decoupe'
for id_,nom,h in (('colisee','Colisée',44),('pyramide','Pyramide',60),('eiffel','Tour Eiffel',100),('parthenon','Parthénon',40)):
    if id_=='pyramide': s,i=pyramide(h)
    else:
        s,i,_=charger(id_,h)
        if id_ in ('parthenon','colisee'): s=socle(s)
    td=trous(id_,s,i) if id_!='pyramide' else trous('pyramide',s,i)
    tg=np.zeros_like(s)
    if id_=='eiffel':
        vide=s&(1-cv2.dilate(i,E_(0.4))); n,lab,st,_=cv2.connectedComponentsWithStats(vide); dt=cv2.distanceTransform(vide,cv2.DIST_L2,5)
        for j in range(1,n):
            m=lab==j
            if st[j,cv2.CC_STAT_AREA]>12*PX*PX and dt[m].max()>1.5*PX: tg[m]=1
    info=sauver('mon-'+id_,s,i,td,tg); info.update(id='mon-'+id_,nom=nom); th['dessins'].append(info)
bib['themes'].append(th)
json.dump(bib,open(OUT+'/bibliotheque.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(bib,ensure_ascii=False))
