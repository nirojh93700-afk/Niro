import sys
exec(open(__file__.replace('plaque-monuments.py','plaque-helpers.py')).read())
MODE=sys.argv[3] if len(sys.argv)>3 else 'grave'
E_=lambda mm:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(max(3,int(mm*PX))|1,)*2)
def charger(nom,h_mm):
    s=np.load(f'mon/{nom}_sil.npy'); i=np.load(f'mon/{nom}_ink.npy')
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
    H=int(h_mm*PX); W=int(H*1.97); s=np.zeros((H,W),np.uint8)
    cv2.fillPoly(s,[np.array([[W//2,0],[0,H-1],[W-1,H-1]],np.int32)],1)
    i=np.zeros_like(s); t=max(2,int(0.3*PX))
    cv2.line(i,(W//2,0),(int(W*0.53),H-1),1,t)                      # arête
    for k,y in enumerate(np.arange(0.16,0.99,0.085)*H):              # assises de pierres
        y=int(y); xl=int(W/2-(W/2)*y/H); xr=int(W/2+(W/2)*y/H); xm=int(W/2+0.03*W*y/H)
        cv2.line(i,(xl,y),(xr,y),1,t)
        pas=int(3.2*PX); dec=pas//2 if k%2 else 0
        for x in range(xl+dec+pas//2,xr,pas):
            cv2.line(i,(x,y),(x,min(H-1,int(y+0.085*H))),1,t)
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

# ---- placement (mm) : de l'arrière vers l'avant ----
HAUT=108; EP_BARRE=5.5; SOL=HAUT-EP_BARRE+1.6
PLAN=[('pyramide',60,'c',87),('colisee',44,'g',2),('parthenon',40,'d',174),('eiffel',100,'c',88)] if MODE=='grave' else \
     [('colisee',40,'g',2),('pyramide',36,'g',47),('eiffel',100,'c',96),('parthenon',36,'d',174)]
haut=np.zeros((int(HAUT*PX),int(W_MM*PX)),np.uint8); gravH=np.zeros_like(haut); boisH=np.zeros_like(haut)
for nom,h,ali,x in PLAN:
    if nom=='pyramide': s,i=pyramide(h)
    else:
        s,i,_=charger(nom,h)
        if nom in ('parthenon','colisee'): s=socle(s)
    w=s.shape[1]/PX; x0={'g':x,'d':x-w,'c':x-w/2}[ali]
    S_=np.zeros_like(haut); I_=np.zeros_like(haut); T_=np.zeros_like(haut)
    poser(S_,s,x0,SOL); poser(I_,i,x0,SOL)
    if MODE=='decoupe': poser(T_,trous(nom,s,i),x0,SOL)
    boisH=(boisH&(1-S_))|(S_&(1-T_))
    gravH=(gravH&(1-S_))|(I_&S_)
    print(nom,"%.1f x %.1f mm à x=%.1f"%(w,h,x0))
poser(boisH,barre(W_MM,EP_BARRE),0,HAUT)
if MODE=='decoupe':
    gravH[:]=0
    # tout morceau détaché est raccroché par des ponts
    for _ in range(8):
        n,lab,st,_=cv2.connectedComponentsWithStats(boisH,connectivity=4)
        if n<=2: break
        main=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); Mm=(lab==main).astype(np.uint8); dm=cv2.distanceTransform(1-Mm,cv2.DIST_L2,5)
        for j in range(1,n):
            if j==main: continue
            if st[j,cv2.CC_STAT_AREA]<1.5*PX*PX: boisH[lab==j]=0; continue
            ys,xs=np.where(lab==j); d=dm[ys,xs]; q=np.argmin(d); px,py=xs[q],ys[q]
            r=int(d[q])+3; y1,x1=max(0,py-r),max(0,px-r); sy,sx=np.where(Mm[y1:py+r+1,x1:px+r+1]); k2=np.argmin((sy+y1-py)**2+(sx+x1-px)**2)
            cv2.line(boisH,(int(px),int(py)),(int(sx[k2]+x1),int(sy[k2]+y1)),1,int(1.2*PX))
else:
    gravH&=(cv2.distanceTransform(boisH,cv2.DIST_L2,5)>0.45*PX).astype(np.uint8)
haut=boisH
n,_=cv2.connectedComponents(haut,connectivity=4); assert n==2,"pièce du haut en %d morceaux"%(n-1)
bas=barre(W_MM,EP_BARRE)
nom,grav=prenom(NOM,30)
VIDE=20.0                                               # vide entre les deux barres
# planche : pièces rangées l'une sous l'autre, 2 mm de marge
M=2; y1=M; y2=y1+HAUT+4; y3=y2+EP_BARRE+4
xn=M+(W_MM-nom.shape[1]/PX)/2
PW=W_MM+2*M; PH=y3+nom.shape[0]/PX+M
R='fill="none" stroke="#FF0000" stroke-width="0.1"'
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{PW}mm" height="{PH:.1f}mm" viewBox="0 0 {PW} {PH:.1f}">
<!-- Niv Création · plaque dinosaures « {NOM} » · contreplaqué 3 mm · rouge = découpe, noir = gravure · taille réelle en mm -->
<path id="piece-1-dinosaures-et-barre" {R} d="{chemins(haut,M,y1)}"/>
<path id="piece-1-gravure" fill="#000000" stroke="none" d="{chemins(gravH,M,y1)}"/>
<path id="piece-2-barre-du-bas" {R} d="{chemins(bas,M,y2)}"/>
<path id="piece-3-prenom-gravure" fill="#000000" stroke="none" fill-rule="evenodd" d="{chemins(grav,xn,y3)}"/>
<path id="piece-3-prenom-decoupe" {R} d="{chemins(nom,xn,y3)}"/>
</svg>'''
slug=NOM.lower(); open(f'{OUT}/plaque-monuments-{MODE}-{slug}-decoupe.svg','w').write(svg)

# ---- aperçu monté ----
S2=6; pad=14; AH=HAUT+VIDE+EP_BARRE+2*pad; AW=W_MM+2*pad
img=np.full((int(AH*S2),int(AW*S2),3),(214,178,150),np.uint8)   # bleu de la photo (BGR)
def couche(a,x_mm,y_mm,coul,ombre=True,g=None):
    global img
    m=cv2.resize(a*255,None,fx=S2/PX,fy=S2/PX,interpolation=cv2.INTER_AREA)
    full=np.zeros(img.shape[:2],np.uint8); x=int(x_mm*S2); y=int(y_mm*S2); full[y:y+m.shape[0],x:x+m.shape[1]]=m
    if ombre:
        o=cv2.GaussianBlur(np.roll(np.roll(full,5,0),4,1),(0,0),3).astype(float)/255*0.45
        img=(img*(1-o[...,None])).astype(np.uint8)
    al=full.astype(float)[...,None]/255; img=(img*(1-al)+np.array(coul)*al).astype(np.uint8)
    if g is not None:
        gm=cv2.resize(g*255,None,fx=S2/PX,fy=S2/PX,interpolation=cv2.INTER_AREA); fg=np.zeros(img.shape[:2],np.uint8); fg[y:y+gm.shape[0],x:x+gm.shape[1]]=gm
        al=fg.astype(float)[...,None]/255; img=(img*(1-al)+np.array((45,82,128))*al).astype(np.uint8)
BOIS=(170,214,236)
couche(haut,pad,pad,BOIS,True,gravH); couche(bas,pad,pad+HAUT+VIDE,BOIS)
yn=pad+HAUT-EP_BARRE/2+ (VIDE+EP_BARRE)/2 - nom.shape[0]/PX/2
couche(nom,pad+(W_MM-nom.shape[1]/PX)/2,yn,(178,220,240),True,grav)
cv2.imwrite(f'{OUT}/plaque-monuments-{MODE}-{slug}-apercu.png',img)
# planche en image, pour contrôle
import subprocess
print("planche %.0f x %.0f mm · prénom %.0f x %.0f mm · monté %.0f x %.0f mm"%(PW,PH,nom.shape[1]/PX,nom.shape[0]/PX,W_MM,HAUT+VIDE+EP_BARRE))
