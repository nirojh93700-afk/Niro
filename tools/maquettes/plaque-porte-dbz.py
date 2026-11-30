# Dragon Ball Z pour la plaque de porte : personnages (images HD Pinterest) découpés au contour, traits gravés ; déco (Shenron, boule de cristal)
import cv2,numpy as np,json,sys,os
SRC,A=sys.argv[1:3];PX=20
TROUS={};COUPES=json.load(open(sys.argv[3])) if len(sys.argv)>3 and os.path.exists(sys.argv[3]) else {}
P=[('goku','Goku','goku-05.jpg',80),('vegeta','Vegeta','vegeta-05.jpg',78),('gohan','Gohan','gohan-13.jpg',79),('piccolo','Piccolo','piccolo-07.jpg',86),
   ('freezer','Freezer','freezer-13.png',78),('trunks','Trunks','trunks-01.jpg',80),('shenron','Shenron (déco)','shenron-00.png',90)]
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def charger(f):
    a=cv2.imread(f,cv2.IMREAD_UNCHANGED)
    if a.ndim==3 and a.shape[2]==4:al=a[...,3:]/255.;a=(a[...,:3]*al+255*(1-al)).astype(np.uint8)
    return cv2.cvtColor(a,cv2.COLOR_BGR2GRAY) if a.ndim==3 else a
def piece(g,hmm,id):
    lines=(g<170).astype(np.uint8)
    n,l,st,c=cv2.connectedComponentsWithStats(cv2.dilate(lines,disque(5)));big=1+np.argmax(st[1:,4]);main=(l==big)
    tous=lines.copy();lines=lines&main.astype(np.uint8)
    cl=cv2.morphologyEx(lines,cv2.MORPH_CLOSE,disque(5));p=np.pad(cl,3);mk=np.zeros((p.shape[0]+2,p.shape[1]+2),np.uint8);cv2.floodFill(p,mk,(0,0),2)
    sil=(p[3:-3,3:-3]!=2).astype(np.uint8);lines=tous&cv2.dilate(sil,disque(2))
    ys,xs=np.where(sil);sil=sil[ys.min():ys.max()+1,xs.min():xs.max()+1];lines=lines[ys.min():ys.max()+1,xs.min():xs.max()+1]
    f=hmm*PX/sil.shape[0]
    sil=(cv2.resize(sil.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA)>0.5).astype(np.uint8)
    lines=(cv2.resize(lines.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA)>0.3).astype(np.uint8)
    sil=(cv2.erode(sil,disque(int(0.2*PX)))|lines)&sil
    for sx,sy in TROUS.get(id,[]):   # vides enfermés (boucle de la queue, entre bras et corps) : découpés
        w=(1-cv2.dilate(lines,disque(2))).astype(np.uint8);mk=np.zeros((w.shape[0]+2,w.shape[1]+2),np.uint8);px,py=int(sx*PX),int(sy*PX)
        if w[py,px]:cv2.floodFill(w,mk,(px,py),2);sil[cv2.dilate((w==2).astype(np.uint8),disque(2))>0]=0
    for poly in COUPES.get(id,[]):cv2.fillPoly(sil,[np.array([[int(x*PX),int(y*PX)] for x,y in poly],np.int32)],0)
    n,l,st,c=cv2.connectedComponentsWithStats(sil);sil=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    grav=cv2.dilate(lines,disque(2))&cv2.erode(sil,disque(int(0.35*PX)))
    n,l,st,c=cv2.connectedComponentsWithStats(grav)
    for i in range(1,n):
        if st[i,4]<(0.5*PX)**2:grav[l==i]=0
    return sil,grav
L=[]
for id,nom,f,hmm in P:
    g=charger(os.path.join(SRC,f))
    if id=='shenron':   # le dragon seul : les boules autour sont retirées
        m=(g<170).astype(np.uint8);n,l,st,c=cv2.connectedComponentsWithStats(cv2.dilate(m,disque(4)));big=1+np.argmax(st[1:,4]);g=np.where(l==big,g,255).astype(np.uint8)
    if id=='piccolo':g=np.where(np.arange(g.shape[1])[None,:]>g.shape[1]*0.97,255,g).astype(np.uint8)
    sil,grav=piece(g,hmm,id)
    h,w=sil.shape;z=np.zeros_like(sil)
    for suf,x in (('sil',sil),('grav',grav),('trous-d',z),('trous-g',z)):cv2.imwrite(f'{A}/{id}-{suf}.png',(1-x)*255)
    vig=np.zeros((h,w,4),np.uint8);vig[sil>0]=(150,196,228,255);vig[grav>0]=(40,60,95,255);cv2.imwrite(f'{A}/{id}-vignette.png',vig)
    L.append({'id':id,'nom':nom,'w':round(w/PX,2),'h':round(h/PX,2)})
# boule de cristal à 4 étoiles, dessinée (cercle découpé, étoiles et reflet gravés)
D=int(34*PX);sil=np.zeros((D,D),np.uint8);cv2.circle(sil,(D//2,D//2),D//2-2,1,-1);grav=np.zeros_like(sil)
cv2.circle(grav,(D//2,D//2),D//2-int(1.4*PX),1,int(0.5*PX))
def etoile(cx,cy,r):
    pts=[];import math
    for k in range(10):
        a=-math.pi/2+k*math.pi/5;rr=r if k%2==0 else r*0.42;pts.append([int(cx+rr*math.cos(a)),int(cy+rr*math.sin(a))])
    cv2.fillPoly(grav,[np.array(pts,np.int32)],1)
for dx,dy in [(-0.17,-0.15),(0.17,-0.15),(-0.17,0.17),(0.17,0.17)]:etoile(D/2+dx*D,D/2+dy*D,0.11*D)
cv2.ellipse(grav,(int(D*0.33),int(D*0.27)),(int(D*0.09),int(D*0.045)),-35,0,360,1,int(0.4*PX))
z=np.zeros_like(sil)
for suf,x in (('sil',sil),('grav',grav),('trous-d',z),('trous-g',z)):cv2.imwrite(f'{A}/boule-{suf}.png',(1-x)*255)
vig=np.zeros((D,D,4),np.uint8);vig[sil>0]=(150,196,228,255);vig[grav>0]=(40,60,95,255);cv2.imwrite(f'{A}/boule-vignette.png',vig)
L.append({'id':'boule','nom':'Boule de cristal (déco)','w':34,'h':34})
json.dump({'themes':[{'id':'dbz','nom':'Dragon Ball Z','dessins':L}]},open(A+'/bibliotheque.json','w'),ensure_ascii=False,indent=1)
print([(d['id'],d['w'],d['h']) for d in L])
