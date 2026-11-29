# Découpe les animaux des photos de la fiche « Plaque de porte enfant ». Usage : python3 tools/maquettes/plaque-porte-animaux.py docs/maquettes/assets/plaque-porte/animaux
import numpy as np, cv2, json, os, sys
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); PX=20; LARG=176
U='docs/maquettes/assets/plaque-porte/'
P='public/produits/catalogue/'
def masque(f,box=None):
    im=cv2.imread(f); b,g,r=[im[:,:,i].astype(np.float32) for i in range(3)]
    v=np.clip((r-b-4)/16,0,1)          # 0 = fond bleu, 1 = bois (doux sur les bords)
    if box: x1,y1,x2,y2=box; v=v[y1:y2,x1:x2]
    return v
def barre_haut(v):
    rows=(v>0.5).sum(1); W=v.shape[1]
    ys=[y for y in range(len(rows)) if rows[y]>0.45*W]
    # la première barre en partant du haut
    y0=ys[0]; y=y0
    while y+1<len(rows) and rows[y+1]>0.45*W: y+=1
    xs=np.where(v[(y0+y)//2]>0.5)[0]
    return y0,y,xs.max()-xs.min()
def sauver(id_,nom,m,grav=None):   # m : bois (1) / vide (0), déjà à 20 points/mm
    ys,xs=np.where(m); sl=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1)); m=m[sl]; grav=(grav[sl] if grav is not None else np.zeros_like(m))
    h,w=m.shape; ff=np.pad(m,1).astype(np.uint8); mk=np.zeros((h+4,w+4),np.uint8); cv2.floodFill(ff,mk,(0,0),2); sil=(ff[1:-1,1:-1]!=2).astype(np.uint8)
    trous=sil&(1-m)
    for suf,x in (('sil',sil),('grav',grav),('trous-d',trous),('trous-g',trous)):
        cv2.imwrite(f'{OUT}/{id_}-{suf}.png',(1-x)*255)
    # vignette couleur bois, fond transparent
    vig=np.zeros((h,w,4),np.uint8); vig[m>0]=(150,196,228,255); vig[(grav>0)&(m>0)]=(45,82,128,255); cv2.imwrite(f'{OUT}/{id_}-vignette.png',vig)
    return {'id':id_,'nom':nom,'w':round(w/PX,2),'h':round(h/PX,2)}
def animaux(f,noms,box=None,garder=None,coupe=0):
    v=masque(f,box); y0,y1,blen=barre_haut(v); k=(LARG/blen)*PX/1.0   # pixels photo -> points à 20/mm
    haut=v[:y0+coupe]
    big=cv2.resize(haut,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
    big=cv2.GaussianBlur(big,(0,0),0.9*PX/10)
    m=(big>0.5).astype(np.uint8)
    # animaux qui se touchent (renard et cerf) : on sépare sur une version amincie puis chaque pixel va au plus proche
    er=cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(1.4*PX)|1,)*2))
    n0,l0,s0,_=cv2.connectedComponentsWithStats(er)
    gros=sorted(range(1,n0),key=lambda i:-s0[i,cv2.CC_STAT_AREA])[:len(noms)]
    graine=np.zeros(m.shape,np.uint8)
    for j,i in enumerate(gros): graine[l0==i]=j+1
    _,lab_v=cv2.distanceTransformWithLabels((graine==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(graine>0); quel=np.zeros(lab_v.max()+1,np.int32); quel[lab_v[ys,xs]]=graine[ys,xs]
    lab=np.where(m>0,quel[lab_v],0).astype(np.int32)
    n=len(gros)+1; cen={i:(np.where(lab==i)[1].mean(),0) for i in range(1,n)}
    st=None
    comps=list(range(1,n))
    comps.sort(key=lambda i:cen[i][0])
    if garder: comps=garder(comps,st,cen)
    out=[]
    for i,nom in zip(comps,noms):
        mm=(lab==i).astype(np.uint8)
        nn,ll,ss,_=cv2.connectedComponentsWithStats(mm)
        mm=(ll==1+np.argmax(ss[1:,cv2.CC_STAT_AREA])).astype(np.uint8)
        # les petits morceaux posés dans un trou de l'animal (yeux, nez, sourire) : le trou devient gravé, ils restent en bois
        h_,w_=mm.shape; ff=np.pad(mm,1); mk=np.zeros((h_+4,w_+4),np.uint8); cv2.floodFill(ff,mk,(0,0),2); sil=(ff[1:-1,1:-1]!=2).astype(np.uint8)
        iles=m&sil&(1-mm)
        trous=sil&(1-mm)&(1-iles)
        grav=np.zeros_like(mm)
        # les morceaux posés dans un trou (yeux, nez et bouche du singe…) : comme sur la photo, ce sont de petites pièces
        # découpées à part et collées sur la porte dans leur trou ; seules les miettes (moins de 6 mm²) sont gravées
        ni,li,si,ci=cv2.connectedComponentsWithStats(iles)
        for j in range(1,ni):
            z=(li==j).astype(np.uint8)
            if si[j,cv2.CC_STAT_AREA]>=6*PX*PX: mm|=z
            # les miettes : laissées dans le trou (découpé), pas de marron
        nb,lb,sb,_=cv2.connectedComponentsWithStats(mm)
        if nb>2:
            gros_=(lb==1+np.argmax(sb[1:,cv2.CC_STAT_AREA])).astype(np.uint8)
            mm=(gros_|(mm&sil)).astype(np.uint8)
        trous=sil&(1-mm)
        nt,lt,stt,_=cv2.connectedComponentsWithStats(trous); dtt=cv2.distanceTransform(trous,cv2.DIST_L2,5)
        for j in range(1,nt):
            z=lt==j
            pass  # les fentes fines restent découpées, comme sur la photo
        GRAV[nom]=grav
        # les pattes reposent sur la barre : on prolonge de 1,6 mm vers le bas
        ys=np.where(mm.any(1))[0]; bas=ys.max()
        for x in np.where(mm[bas-2:bas+1].any(0))[0]: mm[bas:bas+int(1.6*PX),x]=1
        out.append((nom,mm))
    return out,k
GRAV={}
res=[]
a,k=animaux(P+'IMG_6330.png',['Zèbre','Girafe','Singe']); res+=a; print('savane',k)
a,k=animaux(U+'photo-foret-renard-cerf-herisson.jpg',['Renard','Cerf','Hérisson']); res+=a; print('foret',k)
# éléphant, lion, hibou, ours : ensemble, ils se chevauchent
a,k=animaux(P+'IMG_6324.png',['Éléphant, lion, hibou et ours'],box=(370,250,900,560)); res+=a; print('groupe',k)
ids={'Zèbre':'zebre','Girafe':'girafe','Singe':'singe','Renard':'renard','Cerf':'cerf','Hérisson':'herisson','Éléphant, lion, hibou et ours':'savane-groupe'}
bib={'themes':[{'id':'photos','nom':'Nos animaux','dessins':[sauver(ids[n],n,m,GRAV.get(n)) for n,m in res]}]}
json.dump(bib,open(OUT+'/bibliotheque.json','w'),ensure_ascii=False,indent=1); print(json.dumps(bib,ensure_ascii=False))
