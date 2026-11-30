# Héros côte à côte pour la plaque de porte : têtes à la même taille, coupés à la même ligne, découpés autour, traits gravés
import cv2,numpy as np,json,sys
S,A=sys.argv[1:3]   # dossier des images d'origine, dossier de sortie (bibliothèque)
P={'batman':(160,365),'spiderman':(15,290),'ironman':(40,290),'captain':(16,435)}
NOM={'batman':'Batman','spiderman':'Spider-Man','ironman':'Iron Man','captain':'Captain America'}
PX=20;HMM=80;HT=300;K=2.85;TOP=150;H=TOP+int(K*HT);EPG=float(sys.argv[3]) if len(sys.argv)>3 else 0.12;DIL=float(sys.argv[4]) if len(sys.argv)>4 else 0.35
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
GAPS={};COUPES=json.load(open(sys.argv[5])) if len(sys.argv)>5 else {}
L=[]
for k in P:
    g=cv2.imread(S+'/'+k+'.jpg',0)
    if k=='ironman':g[525:600,655:]=255
    if k=='captain':
        g[1290:,700:]=255
        # haut du casque coupé par le bord de l'image : on le referme (cercle passant par ses bords)
        g=np.vstack([np.full((30,g.shape[1]),255,np.uint8),g]);cv2.ellipse(g,(482,30+159),(173,173),0,232,308,0,4)
    bg=cv2.medianBlur(g,51);n=cv2.divide(g,bg,scale=255)
    t,c=P[k];s=HT/(c-t)*(HMM*PX/H)
    a=cv2.resize(n,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC);lines=(a<170).astype(np.uint8)
    y0=int(t*s)-int(TOP*HMM*PX/H);hh=HMM*PX
    if y0<0:lines=np.vstack([np.zeros((-y0,lines.shape[1]),np.uint8),lines]);y0=0
    lines=lines[y0:y0+hh]
    # contour serré : le vide qui vient de dehors (aussi par le bas : entre les bras et le corps) est découpé
    m=cv2.dilate(lines,disque(int(DIL*PX)));pad=np.pad(m,((2,0),(2,2)))
    mk=np.zeros((pad.shape[0]+2,pad.shape[1]+2),np.uint8);ff=pad.copy();cv2.floodFill(ff,mk,(0,0),2)
    sil=(ff[2:,2:-2]!=2).astype(np.uint8)
    for sx,sy in GAPS.get(k,[]):  # vides entre les bras et le corps (ouverts en bas) : découpés
        f2=m.copy();mk2=np.zeros((f2.shape[0]+2,f2.shape[1]+2),np.uint8);px,py=int(sx*PX),int(sy*PX)
        if f2[py,px]==0:cv2.floodFill(f2,mk2,(px,py),2);sil[f2==2]=0
    sil=cv2.erode(sil,disque(max(1,int(DIL*PX))))
    sil=cv2.morphologyEx(sil,cv2.MORPH_OPEN,disque(int(0.5*PX)))
    n2,l,st,cc=cv2.connectedComponentsWithStats(sil);big=1+np.argmax(st[1:,4]);keep=np.zeros_like(sil)
    for i in range(1,n2):
        if i==big or (st[i,1]+st[i,3]>=sil.shape[0]-2 and st[i,4]>(3*PX)**2):keep[l==i]=1   # bras posés sur la barre
    sil=keep
    ys,xs=np.where(sil);x0,x1=xs.min(),xs.max()+1;sil=sil[:,x0:x1];lines=lines[:,x0:x1]
    for poly in COUPES.get(k,[]):   # vides entre les bras et le corps, découpés jusqu'à la barre
        pts=np.array([[int(x*PX),int(y*PX)] for x,y in poly],np.int32);cv2.fillPoly(sil,[pts],0)
    n2,l,st,cc=cv2.connectedComponentsWithStats(sil);keep=np.zeros_like(sil)
    for i in range(1,n2):
        if st[i,4]>(3*PX)**2:keep[l==i]=1
    sil=keep
    # gravure : traits épaissis pour rester nets une fois la plaque réduite, poussières retirées
    grav=cv2.dilate(lines,disque(max(1,int(EPG*PX))))&cv2.erode(sil,disque(int(0.5*PX)))
    n2,l,st,cc=cv2.connectedComponentsWithStats(grav)
    for i in range(1,n2):
        if st[i,4]<(0.6*PX)**2:grav[l==i]=0
    h,w=sil.shape;z=np.zeros_like(sil)
    for suf,x in (('sil',sil),('grav',grav),('trous-d',z),('trous-g',z)):cv2.imwrite(A+'/'+k+'-'+suf+'.png',(1-x)*255)
    vig=np.zeros((h,w,4),np.uint8);vig[sil>0]=(150,196,228,255);vig[grav>0]=(40,60,95,255);cv2.imwrite(A+'/'+k+'-vignette.png',vig)
    L.append({'id':k,'nom':NOM[k],'w':round(w/PX,2),'h':round(h/PX,2)})
json.dump({'themes':[{'id':'heros','nom':'Nos héros','dessins':L}]},open(A+'/bibliotheque.json','w'),ensure_ascii=False,indent=1);print(L)
