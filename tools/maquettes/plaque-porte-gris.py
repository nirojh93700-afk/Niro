# Gravure en niveaux de gris pour un thème déjà fait (traits lissés, pas de points perdus en réduisant).
# Écrit <id>-photo.png (gris, alpha = bois gravé hors trous) et "photo":true,"photoSeule":true dans bibliotheque.json.
# python3 plaque-porte-gris.py <dossier du thème> [...]
import cv2,numpy as np,json,sys,os
for A in sys.argv[1:]:
    b=json.load(open(f'{A}/bibliotheque.json'))
    for t in b['themes']:
        for d in t['dessins']:
            k=d['id']
            if d.get('photo') and not d.get('photoSeule'): continue   # vraie photo (Marvel) : déjà faite
            sil=cv2.imread(f'{A}/{k}-sil.png',0)<128;grav=cv2.imread(f'{A}/{k}-grav.png',0)<128
            tg=f'{A}/{k}-trous-g.png';tr=(cv2.imread(tg,0)<128) if os.path.exists(tg) else np.zeros_like(sil)
            g=np.where(grav,0,255).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),0.7)
            al=(sil&~tr).astype(np.uint8)*255
            ph=np.dstack([g,g,g,al]).clip(0,255).astype(np.uint8);cv2.imwrite(f'{A}/{k}-photo.png',ph)
            d['photo']=True;d['photoSeule']=True
    json.dump(b,open(f'{A}/bibliotheque.json','w'),ensure_ascii=False,indent=1);print(A,'ok')
