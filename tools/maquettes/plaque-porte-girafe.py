import cv2,numpy as np,sys
PX=20;HAUT=float(sys.argv[1]);out=sys.argv[2]
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
g=cv2.imread('girafe/source.jpg',0)
K=3;G=cv2.resize(g,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC)
# le contour de la girafe : les traits noirs épais (l'herbe et les nuages sont fins et gris)
fort=(G<90).astype(np.uint8);fort=cv2.morphologyEx(fort,cv2.MORPH_OPEN,disque(2))
zone=np.zeros_like(fort);pts=np.array([(150,40),(330,40),(330,120),(420,380),(600,560),(610,700),(600,1005),(270,1005),(270,560),(300,450),(240,200),(150,200)],np.int32)*K
cv2.fillPoly(zone,[pts],1);fort&=zone
tous=(G<150).astype(np.uint8)&zone
tous[int(830*K):,:]=fort[int(830*K):,:]          # dans l'herbe : seulement les traits noirs des pattes
R0=int(sys.argv[3]);epa=cv2.dilate(tous,disque(R0))
h,w=epa.shape;ext=(1-epa).copy();mk=np.zeros((h+2,w+2),np.uint8);cv2.floodFill(ext,mk,(0,0),2)
plein=(ext!=2).astype(np.uint8);sil=cv2.erode(plein,disque(R0))

n,l,s,c=cv2.connectedComponentsWithStats(sil);big=1+np.argmax(s[1:,4]);sil=(l==big).astype(np.uint8)
# les taches, l'œil, l'oreille : les zones blanches fermées par des traits, à l'intérieur
lig=(G<150).astype(np.uint8)
blanc=(1-lig)&sil
n,l,s,c=cv2.connectedComponentsWithStats(blanc,connectivity=4)
f=HAUT*PX/((1005-40)*K)
trous=np.zeros_like(sil);aire=s[:,4]*f*f/(PX*PX)
for i in range(1,n):
    if 1.0<aire[i]<60: trous[l==i]=1
bois=sil&(1-trous)
B=cv2.resize(bois.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA);bois=(B>0.5).astype(np.uint8)
# les cloisons entre taches : au moins 0,8 mm
bois=cv2.morphologyEx(bois,cv2.MORPH_CLOSE,disque(int(0.25*PX)))
n,l,s,c=cv2.connectedComponentsWithStats(bois);big=1+np.argmax(s[1:,4]);bois=(l==big).astype(np.uint8)
# l'herbe : traits fins qui dépassent des pattes, retirés sous le ventre
y0=int(bois.shape[0]*0.0);ysb=np.where(bois.any(1))[0];bas=ysb.min()+int((ysb.max()-ysb.min())*0.655)
o=cv2.morphologyEx(bois,cv2.MORPH_OPEN,disque(int(0.45*PX)));bois[bas:]=o[bas:]
n,l,s2,c=cv2.connectedComponentsWithStats(bois);big=1+np.argmax(s2[1:,4]);bois=(l==big).astype(np.uint8)
ys,xs=np.where(bois);bois=bois[ys.min():ys.max()+1,xs.min():xs.max()+1]
cv2.imwrite(out+'-bois.png',(1-bois)*255)
h,W=bois.shape;barre=np.ones((int(5.5*PX),W+2*PX),np.uint8)
M=np.zeros((h+barre.shape[0]-PX//2,W+2*PX),np.uint8);M[:h,PX:PX+W]=bois;M[h-PX//2:,:]|=barre
hh,ww=M.shape;img=np.full((hh+80,ww+80,3),(214,175,150),np.uint8);Z=np.zeros((hh+80,ww+80),np.uint8);Z[40:40+hh,40:40+ww]=M
sh=cv2.GaussianBlur(np.roll(np.roll(Z,10,0),8,1).astype(np.float32),(0,0),6);img=(img*(1-.4*sh[...,None])).astype(np.uint8)
a=img.copy();a[Z>0]=(170,214,236);b=img.copy();b[Z>0]=(38,60,92)
cv2.imwrite(out+'.png',np.hstack([a,b]));print('mm',round(W/PX),round(h/PX),'trous',int(trous.sum()>0))
