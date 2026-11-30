# Bébés animaux (planche de coloriage) pour la plaque de porte : chaque animal découpé à son contour, ses traits gravés
import cv2,numpy as np,json,sys
SRC,A=sys.argv[1:3];PX=20
B=[('elephant','Éléphant',25,60,191,190),('lion','Lion',226,53,164,198),('girafe','Girafe',400,27,155,243),('zebre','Zèbre',549,54,163,215),
   ('hippo','Hippopotame',25,293,152,181),('rhino','Rhinocéros',181,300,193,172),('singe','Singe',372,299,157,182),('croco','Crocodile',525,322,187,158),
   ('guepard','Guépard',24,514,135,177),('suricate','Suricate',164,494,118,200),('autruche','Autruche',392,485,131,217),('gorille','Gorille',547,492,157,206),
   ('gazelle','Gazelle',23,710,128,221),('phacochere','Phacochère',165,745,175,174),('tortue','Tortue',335,766,212,136),('perroquet','Perroquet',552,719,153,211)]
FERME={'tortue':14};K=4;MM=80/243   # la girafe (243 px) fait 80 mm, les autres à proportion
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
g0=cv2.imread(SRC,0);L=[]
for id,nom,x,y,w,h in B:
    g=g0[y:y+h,x:x+w].copy()
    if id=='tortue':g[134:,:40]=255   # la petite fleur sous la tortue
    g=cv2.resize(g,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC)
    lines=(g<150).astype(np.uint8)
    n,l,st,c=cv2.connectedComponentsWithStats(cv2.dilate(lines,disque(6)));big=1+np.argmax(st[1:,4])
    tous=lines.copy();lines&=(l==big).astype(np.uint8)
    # silhouette : tout ce qui est enfermé par le trait extérieur
    cl=cv2.morphologyEx(lines,cv2.MORPH_CLOSE,disque(FERME.get(id,4)));p=np.pad(cl,2);mk=np.zeros((p.shape[0]+2,p.shape[1]+2),np.uint8);cv2.floodFill(p,mk,(0,0),2)
    sil=(p[2:-2,2:-2]!=2).astype(np.uint8);lines=tous&cv2.dilate(sil,disque(2))
    ys,xs=np.where(sil);sil=sil[ys.min():ys.max()+1,xs.min():xs.max()+1];lines=lines[ys.min():ys.max()+1,xs.min():xs.max()+1]
    hmm=h*MM;f=hmm*PX/sil.shape[0]
    sil=(cv2.resize(sil.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA)>0.5).astype(np.uint8)
    lines=(cv2.resize(lines.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA)>0.35).astype(np.uint8)
    grav=cv2.dilate(lines,disque(2))&cv2.erode(sil,disque(int(0.4*PX)))
    n,l,st,c=cv2.connectedComponentsWithStats(sil);sil=(l==1+np.argmax(st[1:,4])).astype(np.uint8);grav&=sil
    hh,ww=sil.shape;z=np.zeros_like(sil)
    for suf,xx in (('sil',sil),('grav',grav),('trous-d',z),('trous-g',z)):cv2.imwrite(f'{A}/b-{id}-{suf}.png',(1-xx)*255)
    vig=np.zeros((hh,ww,4),np.uint8);vig[sil>0]=(150,196,228,255);vig[grav>0]=(40,60,95,255);cv2.imwrite(f'{A}/b-{id}-vignette.png',vig)
    L.append({'id':'b-'+id,'nom':nom,'w':round(ww/PX,2),'h':round(hh/PX,2)})
json.dump({'themes':[{'id':'bebes','nom':'Bébés animaux','dessins':L}]},open(A+'/bibliotheque.json','w'),ensure_ascii=False,indent=1)
print([(d['id'],d['w'],d['h']) for d in L])
