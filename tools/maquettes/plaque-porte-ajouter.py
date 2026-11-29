# Ajoute un animal déjà prêt (masque noir = bois, 20 points/mm) à la bibliothèque des animaux de la plaque de porte.
# Usage : python3 tools/maquettes/plaque-porte-ajouter.py <dossier animaux> <id> <nom> <masque.png>
import sys,json,cv2,numpy as np
D,ID,NOM,F=sys.argv[1:5];PX=20;EP=float(sys.argv[5]) if len(sys.argv)>5 else 0
wood=(cv2.imread(F,0)<128).astype(np.uint8)
if EP>0: wood=cv2.dilate(wood,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(EP*PX)+1,)*2))   # traits renforcés : ils restent assez épais une fois la plaque réduite
h,w=wood.shape
ff=np.pad(wood,1).copy();mk=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(ff,mk,(0,0),2);sil=(ff[1:-1,1:-1]!=2).astype(np.uint8)
trous=sil&(1-wood)
for suf,x in (('sil',sil),('grav',np.zeros_like(sil)),('trous-d',trous),('trous-g',trous)):cv2.imwrite(f'{D}/{ID}-{suf}.png',(1-x)*255)
vig=np.zeros((h,w,4),np.uint8);vig[wood>0]=(150,196,228,255);cv2.imwrite(f'{D}/{ID}-vignette.png',vig)
b=json.load(open(D+'/bibliotheque.json'));L=b['themes'][0]['dessins'];L[:]=[d for d in L if d['id']!=ID]
L.append({'id':ID,'nom':NOM,'w':round(w/PX,2),'h':round(h/PX,2)});json.dump(b,open(D+'/bibliotheque.json','w'),ensure_ascii=False,indent=1)
print('ajouté',ID,round(w/PX,1),'x',round(h/PX,1),'mm')
