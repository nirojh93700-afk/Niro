# Ajoute un animal découpé + gravé (deux masques noirs : bois et gravure, 20 points/mm) à la bibliothèque de la plaque de porte.
# Usage : python3 tools/maquettes/plaque-porte-ajouter-grave.py <dossier animaux> <id> <nom> <bois.png> <gravure.png>
import sys,json,cv2,numpy as np
D,ID,NOM,FB,FG=sys.argv[1:6];PX=20
wood=(cv2.imread(FB,0)<128).astype(np.uint8);G=(cv2.imread(FG,0)<128).astype(np.uint8)&wood;h,w=wood.shape
ff=np.pad(wood,1).copy();mk=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(ff,mk,(0,0),2);sil=(ff[1:-1,1:-1]!=2).astype(np.uint8)
trous=sil&(1-wood)
for suf,x in (('sil',sil),('grav',G),('trous-d',trous),('trous-g',trous)):cv2.imwrite(f'{D}/{ID}-{suf}.png',(1-x)*255)
vig=np.zeros((h,w,4),np.uint8);vig[wood>0]=(150,196,228,255);vig[G>0]=(40,60,95,255);cv2.imwrite(f'{D}/{ID}-vignette.png',vig)
b=json.load(open(D+'/bibliotheque.json'));L=b['themes'][0]['dessins']
d={'id':ID,'nom':NOM,'w':round(w/PX,2),'h':round(h/PX,2)}
for i,x in enumerate(L):
    if x['id']==ID:L[i]=d;break
else:L.append(d)
json.dump(b,open(D+'/bibliotheque.json','w'),ensure_ascii=False,indent=1);print('ajouté',ID,d['w'],'x',d['h'],'mm')
