# Plaque "trois dinosaures + prénom" en morceaux à découper. Sortie : SVG en mm (rouge = découpe, noir = gravure) + aperçu.
import sys, math, random, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
PX=20            # points par mm
W_MM=176
NOM=sys.argv[1] if len(sys.argv)>1 else "Ishaan"
OUT=sys.argv[2] if len(sys.argv)>2 else "."
EMOJI='f/NotoEmoji[wght].ttf'; LETTRES='f/AlfaSlabOne-Regular.ttf'

def glyphe(code, h_mm, miroir=False):
    f=ImageFont.truetype(EMOJI,900); f.set_variation_by_axes([700])
    im=Image.new('L',(1400,1400),0); ImageDraw.Draw(im).text((150,100),chr(code),font=f,fill=255)
    a=np.array(im)>127
    ys,xs=np.where(a); a=a[ys.min():ys.max()+1, xs.min():xs.max()+1]
    k=h_mm*PX/a.shape[0]
    a=cv2.resize(a.astype(np.uint8)*255,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)>127
    if miroir: a=a[:,::-1]
    return attacher(a.astype(np.uint8))

def attacher(a):
    """Tout morceau de bois isolé (oeil, tache) est relié au dessin s'il est tout près, sinon retiré : rien ne doit tomber."""
    n,lab,st,cen=cv2.connectedComponentsWithStats(a,connectivity=8)
    if n<=2: return a
    main=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); out=(lab==main).astype(np.uint8)
    dist=cv2.distanceTransform(1-out,cv2.DIST_L2,5)
    for i in range(1,n):
        if i==main: continue
        m=(lab==i); d=math.sqrt(st[i,cv2.CC_STAT_AREA]*4/math.pi)
        ys,xs=np.where(m); j=np.argmin(dist[ys,xs]); dm=dist[ys[j],xs[j]]
        if d>=1.6*PX and dm<1.5*d and cen[i][1]<0.3*a.shape[0]:
            out[m]=1
            # pont : du point de l'île le plus proche vers le bois
            y0,x0=ys[j],xs[j]; best=None
            r=int(dm)+3; y1,y2,x1,x2=max(0,y0-r),y0+r+1,max(0,x0-r),x0+r+1
            sub=(lab[y1:y2,x1:x2]==main); sy,sx=np.where(sub)
            q=np.argmin((sy+y1-y0)**2+(sx+x1-x0)**2)
            cy,cx=cen[i][1],cen[i][0]
            cv2.line(out,(int(cx),int(cy)),(int(sx[q]+x1),int(sy[q]+y1)),1,max(int(d*0.75),int(1.6*PX)))
    return out

def spline(pts, ferme=False, n=16):
    P=[np.array(p,float) for p in pts]; res=[]
    m=len(P); rng=range(m if ferme else m-1)
    for i in rng:
        p0=P[(i-1)%m] if (ferme or i>0) else P[i]; p1=P[i]; p2=P[(i+1)%m]
        p3=P[(i+2)%m] if (ferme or i+2<m) else P[i+1]
        for t in np.linspace(0,1,n,endpoint=False):
            res.append(0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    if not ferme: res.append(P[-1])
    return np.array(res)

def stegosaure(h_mm, ep_mm):
    """Dessiné ici, dans le même trait rond que les deux autres. Boîte 104 x 72 unités, tête à gauche."""
    U=h_mm*PX/72.0; S=4
    im=np.zeros((int(74*U*S)+8,int(106*U*S)+8),np.uint8); e=int(ep_mm*PX*S)
    def T(pts): return (np.array(pts,float)*U*S+4).astype(np.int32)
    def trait(pts,ferme=False,ep=e,lisse=True):
        c=T(spline(pts,ferme) if lisse else pts); cv2.polylines(im,[c.reshape(-1,1,2)],ferme,255,ep,cv2.LINE_AA)
        for p in c[:: max(1,len(c)//400)]: cv2.circle(im,tuple(int(v) for v in p),ep//2,255,-1,cv2.LINE_AA)
    corps=[(4,49),(9,43),(18,41),(27,35),(38,25),(53,20),(68,24),(80,33),(92,34),(101,27),(95,40),(84,46),(74,51),(55,54),(36,54),(24,56),(13,57),(6,55)]
    # plaques du dos (pleines), puis le corps
    dos=spline(corps[3:9]); 
    for q,(t,l,ht) in enumerate([(0.10,9,11),(0.30,11,15),(0.50,12,17),(0.70,11,15),(0.90,9,11)]):
        i=int(t*(len(dos)-1)); p=dos[i]; d=dos[min(i+2,len(dos)-1)]-dos[max(i-2,0)]; d/=np.linalg.norm(d); nrm=np.array([d[1],-d[0]])
        if nrm[1]>0: nrm=-nrm
        base=p-nrm*1.0; poly=[base-d*l/2, base-d*l*0.42+nrm*ht*0.55, base+nrm*ht, base+d*l*0.42+nrm*ht*0.55, base+d*l/2]
        c=T(spline(poly,True,8)); cv2.fillPoly(im,[c.reshape(-1,1,2)],255,cv2.LINE_AA)
    trait(corps,True)
    # tête pleine avec l'oeil en trou + sourire
    tete=T(spline([(4,49),(9,43),(18,41),(22,48),(20,56),(13,57),(6,55)],True,10)); cv2.fillPoly(im,[tete.reshape(-1,1,2)],255,cv2.LINE_AA)
    cv2.circle(im,tuple(int(v) for v in T([(13.5,48)])[0]),int(1.9*U*S),0,-1,cv2.LINE_AA)
    # pattes
    for x1,x2 in ((30,42),(62,75)):
        trait([(x1,53),(x1-0.5,69),(x2+0.5,69),(x2,53)],False,lisse=False)
    # pointes de la queue
    trait([(93,34),(96,23)],lisse=False); trait([(98,30),(104,22)],lisse=False)
    # taches du flanc, reliées au ventre par leur tige (rien ne tombe)
    for p in ([(43,23),(41,38),(44,54)],[(56,20),(54,37),(57,54)],[(69,24),(67,38),(69,52)]):
        trait(p,False,int(e*0.8))
    a=cv2.resize(im,None,fx=1/S,fy=1/S,interpolation=cv2.INTER_AREA)>127
    ys,xs=np.where(a); return a[ys.min():ys.max()+1, xs.min():xs.max()+1].astype(np.uint8)

def barre(l_mm,h_mm):
    a=np.zeros((int(h_mm*PX),int(l_mm*PX)),np.uint8); r=a.shape[0]//2
    cv2.rectangle(a,(r,0),(a.shape[1]-r-1,a.shape[0]-1),1,-1); cv2.circle(a,(r,r),r,1,-1); cv2.circle(a,(a.shape[1]-r-1,a.shape[0]-r-1),r,1,-1)
    return a

def poser(toile,a,x_mm,bas_mm):
    x=int(x_mm*PX); y=int(bas_mm*PX)-a.shape[0]
    toile[y:y+a.shape[0], x:x+a.shape[1]] |= a

def prenom(txt,h_mm,larg_max=150):
    f=ImageFont.truetype(LETTRES,1000)
    for serre in range(34,400,12):          # resserre les lettres jusqu'à ce qu'elles se touchent : une seule pièce
        x=60; im=Image.new('L',(1000*len(txt)+400,1700),0); d=ImageDraw.Draw(im)
        for ch in txt:
            d.text((x,150),ch,font=f,fill=255); x+=int(f.getlength(ch)-serre)
        b0=np.array(im)>127; ys,xs=np.where(b0); b0=b0[ys.min():ys.max()+1, xs.min():xs.max()+1]
        h=h_mm
        if b0.shape[1]/b0.shape[0]*h>larg_max: h=larg_max*b0.shape[0]/b0.shape[1]
        k=h*PX/b0.shape[0]; a=(cv2.resize(b0.astype(np.uint8)*255,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)>127).astype(np.uint8)
        a=cv2.copyMakeBorder(a,PX,PX,PX,PX,cv2.BORDER_CONSTANT,value=0)
        a=cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(0.9*PX),int(0.9*PX))))
        n,lab,st,_=cv2.connectedComponentsWithStats(a)
        # chaque jointure entre deux lettres doit faire au moins 3 mm de haut pour tenir
        if n==2:
            break
    assert n==2, "les lettres ne se touchent pas"
    print("prénom : resserrage",serre,"hauteur %.1f mm"%h)
    # gravure : peau de dinosaure (taches) à l'intérieur, bord de bois gardé
    dedans=cv2.erode(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(3.2*PX),int(3.2*PX))))
    rnd=random.Random(7); g=np.zeros_like(a); pts=[]
    H,Wd=a.shape; essais=0
    while essais<9000:
        essais+=1; x=rnd.uniform(0,Wd); y=rnd.uniform(0,H); r=rnd.uniform(0.75,1.5)*PX
        if any((x-px)**2+(y-py)**2<(r+pr+0.55*PX)**2 for px,py,pr in pts): continue
        pts.append((x,y,r)); 
        ang=rnd.uniform(0,math.pi); poly=[(x+r*rnd.uniform(0.75,1.15)*math.cos(ang+t), y+r*rnd.uniform(0.6,1.0)*math.sin(ang+t)) for t in np.linspace(0,2*math.pi,7,endpoint=False)]
        cv2.fillPoly(g,[np.array(spline(poly,True,6)).astype(np.int32).reshape(-1,1,2)],1)
    g&=dedans; g=cv2.morphologyEx(g,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(0.7*PX),int(0.7*PX))))
    if 'MOTIF_FN' in globals(): g=MOTIF_FN(a,dedans)
    return a,g

def chemins(a, ox_mm, oy_mm):
    cs,h=cv2.findContours(a.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); d=[]
    for c in cs:
        if len(c)<8: continue
        c=cv2.approxPolyDP(c,0.9,True).reshape(-1,2)
        d.append("M"+" L".join("%.2f %.2f"%(x/PX+ox_mm,y/PX+oy_mm) for x,y in c)+" Z")
    return " ".join(d)

# ---- dinosaures tirés du dessin donné ----
SRC=sys.argv[3] if len(sys.argv)>3 else 'docs/creations/plaque-dinosaures/dessin-bebes-dinosaures.jpg'
BOX={'bebe':(5,100,360,465),'tricera':(435,15,730,360),'trex':(35,895,440,1290)}
TRAIT_MM=1.8     # largeur du bois des traits
TROU_MM2=14      # un vide plus petit reste en bois (gravé)
src=cv2.imread(SRC,cv2.IMREAD_GRAYSCALE)
def dino(nom, k):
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

# ---- composition ----
EP_BARRE=5.5
haut=np.zeros((int(84*PX),int(W_MM*PX)),np.uint8)
gravH=np.zeros_like(haut)
SOL=84-EP_BARRE+1.6
def ranger(ds, ecart_mm=2.0):
    H=int(84*PX); t=np.zeros((H,int(400*PX)),np.uint8); xs=[]; x=0
    ker=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2*ecart_mm*PX),)*2)
    for d in ds:
        y=int(SOL*PX)-d.shape[0]
        if xs:
            gros=cv2.dilate(t,ker); x=max(0,xs[-1])
            while (gros[y:y+d.shape[0],x:x+d.shape[1]]&d).any(): x+=4
        t[y:y+d.shape[0],x:x+d.shape[1]]|=d; xs.append(x)
    return xs,(xs[-1]+ds[-1].shape[1])/PX
for k in np.arange(4.6,2.5,-0.1):
    pcs=[dino(n,k) for n in ('bebe','trex','tricera')]
    if max(c.shape[0] for c,_ in pcs)/PX>76: continue
    xs,tot=ranger([c for c,_ in pcs])
    if tot<=W_MM-8: break
poser(haut,barre(W_MM,EP_BARRE),0,84)
x0=(W_MM-tot)/2
for (c,g),x in zip(pcs,xs): poser(haut,c,x0+x/PX,SOL); poser(gravH,g,x0+x/PX,SOL)
print("échelle",round(k,2),"hauteurs mm",[round(c.shape[0]/PX,1) for c,_ in pcs],"largeur",round(tot,1))
haut=cv2.morphologyEx(haut,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
n,lab,st,_=cv2.connectedComponentsWithStats(haut); assert n==2, "pièce du haut en %d morceaux"%(n-1)
# ---- motif du prénom : petits dinosaures (les mêmes que sur la plaque) ----
def _tampons():
    out=[]
    for c,_ in pcs:
        h,w=c.shape; ff=np.pad(c,1); m=np.zeros((h+4,w+4),np.uint8); cv2.floodFill(ff,m,(0,0),2)
        out.append((ff[1:-1,1:-1]!=2).astype(np.uint8))
    return out
TAMPONS=_tampons()
def empreinte(a,x,y,r,ang):
    """Trace de patte de dinosaure : un talon et trois doigts pointus, orientée selon ang (sens de la marche)."""
    p=np.zeros_like(a)
    def P(u,v): return (x+u*math.cos(ang)-v*math.sin(ang), y+u*math.sin(ang)+v*math.cos(ang))
    cv2.ellipse(p,tuple(int(c) for c in P(-0.15*r,0)),(int(0.42*r),int(0.36*r)),math.degrees(ang),0,360,1,-1,cv2.LINE_AA)
    for d in (-0.62,0,0.62):
        b0=P(0.15*r*math.cos(d),0.15*r*math.sin(d))
        bout=P(1.15*r*math.cos(d)*(1 if d==0 else 0.92),1.15*r*math.sin(d))
        l=0.2*r; cx,cy=b0; bx,by=bout; nx,ny=-(by-cy),(bx-cx); nn=math.hypot(nx,ny) or 1; nx,ny=nx/nn*l,ny/nn*l
        cv2.fillPoly(p,[np.array([[cx+nx,cy+ny],[bx,by],[cx-nx,cy-ny]],np.int32)],1,cv2.LINE_AA)
    return p
def MOTIF_FN(a,dedans):
    rnd=random.Random(4); g=np.zeros_like(a); H,Wd=a.shape; occ=np.zeros_like(a)
    marge=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(0.8*PX),)*2)
    def poser_trace(x,y,r,ang):
        p=empreinte(a,x,y,r,ang)
        if (p&(1-dedans)).any() or (p&occ).any(): return False
        g[:]|=p; occ[:]|=cv2.dilate(p,marge); return True
    # pistes : des pas qui avancent en alternant gauche / droite
    for piste in range(16):
        x=rnd.uniform(0,Wd); y=rnd.uniform(0,H); ang=rnd.uniform(0,2*math.pi); r=rnd.uniform(2.3,2.8)*PX
        for pas in range(18):
            c=-1 if pas%2 else 1
            px=x+c*0.9*r*math.cos(ang+math.pi/2); py=y+c*0.9*r*math.sin(ang+math.pi/2)
            poser_trace(px,py,r,ang+c*0.12)
            x+=2.6*r*math.cos(ang); y+=2.6*r*math.sin(ang); ang+=rnd.uniform(-0.25,0.25)
    # puis des traces seules dans les vides
    for essai in range(5000):
        r=rnd.uniform(1.9,2.5)*PX; poser_trace(rnd.uniform(0,Wd),rnd.uniform(0,H),r,rnd.uniform(0,2*math.pi))
    return g
bas=barre(W_MM,EP_BARRE)
nom,grav=prenom(NOM,30)
VIDE=20.0                                               # vide entre les deux barres
# planche : pièces rangées l'une sous l'autre, 2 mm de marge
M=2; y1=M; y2=y1+84+4; y3=y2+EP_BARRE+4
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
slug=NOM.lower(); open(f'{OUT}/plaque-dinosaures-decoupe-{slug}-motif-traces-decoupe.svg','w').write(svg)

# ---- aperçu monté ----
S2=6; pad=14; AH=84+VIDE+EP_BARRE+2*pad; AW=W_MM+2*pad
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
couche(haut,pad,pad,BOIS,True,gravH); couche(bas,pad,pad+84+VIDE,BOIS)
yn=pad+84-EP_BARRE/2+ (VIDE+EP_BARRE)/2 - nom.shape[0]/PX/2
couche(nom,pad+(W_MM-nom.shape[1]/PX)/2,yn,(178,220,240),True,grav)
cv2.imwrite(f'{OUT}/plaque-dinosaures-decoupe-{slug}-motif-traces-apercu.png',img)
# planche en image, pour contrôle
import subprocess
print("planche %.0f x %.0f mm · prénom %.0f x %.0f mm · monté %.0f x %.0f mm"%(PW,PH,nom.shape[1]/PX,nom.shape[0]/PX,W_MM,84+VIDE+EP_BARRE))
