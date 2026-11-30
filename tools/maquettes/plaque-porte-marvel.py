# Thème « Marvel » de la plaque de porte : héros et décor tirés d'images HD, posés tels quels
# (seul le fond a été retiré). Bois = la silhouette ; gravure = l'image tramée en points (laser).
# python3 plaque-porte-marvel.py <dossier images> <dossier sortie>
import cv2,numpy as np,json,sys
from PIL import Image,ImageOps,ImageEnhance
D,A=sys.argv[1:3];PX=20
TID,TNOM='marvel','Marvel'
L=[('m-strange','Doctor Strange','strange.png',80),('m-widow','Black Widow','widow.png',76),('m-thor','Thor','thor.png',82),
   ('m-captain','Captain America','captain.png',78),('m-ironman','Iron Man','ironman.png',84),('m-hulk','Hulk','hulk.png',86),
   ('m-panther','Black Panther','panther.png',80),('m-spiderman','Spider-Man','spiderman-debout.png',76),
   ('m-captainmarvel','Captain Marvel','captainmarvel.png',78),('m-hawkeye','Hawkeye','hawkeye.png',78),
   ('m-bouclier','Bouclier de Captain America','bouclier.png',34),('m-marteau','Marteau de Thor','marteau.png',36),
   ('m-casque','Casque d\'Iron Man','casque.png',36),('m-gant','Gant de l\'infini','gant.png',38),
   ('m-quinjet','Quinjet','quinjet2.png',40),('m-helicarrier','Helicarrier','helicarrier.png',30)]
if len(sys.argv)>3:   # autre thème : fichier JSON {id, nom, dessins:[[id, nom, fichier, hauteur mm], …]}
    J=json.load(open(sys.argv[3]));TID,TNOM=J['id'],J['nom'];L=[tuple(x) for x in J['dessins']]
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
out=[]
for k,nom,f,hmm in L:
    im=Image.open(f'{D}/{f}').convert('RGBA');a=np.array(im)[...,3]
    bb=Image.fromarray((a>40).astype(np.uint8)*255).getbbox();im=im.crop(bb)
    h=int(hmm*PX);w=int(im.width*h/im.height);im=im.resize((w,h),Image.LANCZOS)
    m=(np.array(im)[...,3]>110).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,disque(3))
    n,lab,st,_=cv2.connectedComponentsWithStats(m);keep=1+np.argmax(st[1:,4]);m=(lab==keep).astype(np.uint8)
    ff=np.pad(m,1)*255;cv2.floodFill(ff,None,(0,0),128);sil=(ff[1:-1,1:-1]!=128).astype(np.uint8)
    # gravure : image en niveaux de gris tramée (Floyd-Steinberg) + un trait fin autour
    fond=Image.new('RGBA',im.size,'white');fond.alpha_composite(im);g=ImageOps.autocontrast(ImageOps.grayscale(fond),cutoff=1);g=ImageEnhance.Contrast(g).enhance(1.1)
    # le trait fin autour = gravure vectorielle ; l'image elle-même reste en niveaux de gris (fichier -photo.png)
    bord=sil-cv2.erode(sil,disque(5))
    grav=((bord>0)&(sil>0)).astype(np.uint8)
    ph=np.zeros((h,w,4),np.uint8);gg0=np.array(g);ph[...,0]=gg0;ph[...,1]=gg0;ph[...,2]=gg0;ph[...,3]=sil*255
    cv2.imwrite(f'{A}/{k}-photo.png',ph)
    for suf,x in (('sil',sil),('grav',grav),('trous-d',np.zeros_like(sil)),('trous-g',np.zeros_like(sil))):cv2.imwrite(f'{A}/{k}-{suf}.png',(1-x)*255)
    vig=np.zeros((h,w,4),np.uint8);vig[sil>0]=(150,196,228,255)
    gg=np.array(g);vv=(np.array([150,196,228])*(gg[...,None]/255)+np.array([40,60,95])*(1-gg[...,None]/255)).astype(np.uint8)
    vig[sil>0,:3]=vv[sil>0];cv2.imwrite(f'{A}/{k}-vignette.png',vig)
    out.append({'id':k,'nom':nom,'w':round(w/PX,2),'h':round(h/PX,2),'photo':True})
json.dump({'themes':[{'id':TID,'nom':TNOM,'dessins':out}]},open(f'{A}/bibliotheque.json','w'),ensure_ascii=False,indent=1);print(len(out))
