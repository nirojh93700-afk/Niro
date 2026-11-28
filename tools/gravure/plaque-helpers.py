# Plaque "trois dinosaures + prénom" en morceaux à découper. Sortie : SVG en mm (rouge = découpe, noir = gravure) + aperçu.
import sys, math, random, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
PX=20            # points par mm
W_MM=176
NOM=sys.argv[1] if len(sys.argv)>1 else 'SANJAY'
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
    if globals().get('MOTIF')=='fleurs': g=fleurs(a,dedans)
    return a,g

def fleurs(a,dedans):
    """Petites fleurs gravées dans le prénom : 5 pétales pleins, coeur réservé en bois, petites feuilles et points."""
    rnd=random.Random(5); g=np.zeros_like(a); pts=[]; H,Wd=a.shape
    # zone utile : là où une fleur entière tient dans la lettre
    for essai in range(20000):
        r=rnd.uniform(1.6,2.8)*PX; x=rnd.uniform(0,Wd); y=rnd.uniform(0,H)
        xi,yi=int(x),int(y)
        if not dedans[min(H-1,yi),min(Wd-1,xi)]: continue
        if any((x-px)**2+(y-py)**2<(r+pr+0.5*PX)**2 for px,py,pr in pts): continue
        pts.append((x,y,r))
    zone=dedans.copy()
    for (x,y,r) in pts:
        f=np.zeros_like(a); rot=rnd.uniform(0,72)
        for k in range(5):
            t=math.radians(rot+72*k); cx=x+0.52*r*math.cos(t); cy=y+0.52*r*math.sin(t)
            cv2.ellipse(f,(int(cx),int(cy)),(int(0.5*r),int(0.3*r)),math.degrees(t),0,360,1,-1,cv2.LINE_AA)
        cv2.circle(f,(int(x),int(y)),int(0.24*r),0,-1,cv2.LINE_AA)               # coeur de la fleur en bois
        cv2.circle(f,(int(x),int(y)),max(2,int(0.09*r)),1,-1,cv2.LINE_AA)        # petit point au centre
        g|=f
    # petits points dans les vides
    for essai in range(6000):
        x=rnd.uniform(0,Wd); y=rnd.uniform(0,H); rr=rnd.uniform(0.25,0.4)*PX
        if not dedans[min(H-1,int(y)),min(Wd-1,int(x))]: continue
        if any((x-px)**2+(y-py)**2<(rr+pr+0.45*PX)**2 for px,py,pr in pts): continue
        pts.append((x,y,rr)); cv2.circle(g,(int(x),int(y)),int(rr),1,-1,cv2.LINE_AA)
    return g&zone

def chemins(a, ox_mm, oy_mm):
    cs,h=cv2.findContours(a.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); d=[]
    for c in cs:
        if len(c)<8: continue
        c=cv2.approxPolyDP(c,0.9,True).reshape(-1,2)
        d.append("M"+" L".join("%.2f %.2f"%(x/PX+ox_mm,y/PX+oy_mm) for x,y in c)+" Z")
    return " ".join(d)

