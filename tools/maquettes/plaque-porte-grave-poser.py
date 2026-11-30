# pose une pièce gravée (bois + gravure) : penche + coupe à plat, ou descend une patte ; mêmes gestes sur les deux calques
import cv2,numpy as np,sys
PX=20;bw,bg,out,mode=sys.argv[1:5]
W=(cv2.imread(bw,0)<128).astype(np.uint8);G=(cv2.imread(bg,0)<128).astype(np.uint8)
def disque(r):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def runs(row,WR):
    d=np.diff(np.concatenate([[0],row,[0]]));st=np.where(d==1)[0];en=np.where(d==-1)[0];return [(a,e) for a,e in zip(st,en) if e-a>=WR*PX]
def rot(b,a,M=None):
    h,w=b.shape;M=cv2.getRotationMatrix2D((w/2,h/2),a,1);c,s=abs(M[0,0]),abs(M[0,1]);Wn,Hn=int(h*s+w*c),int(h*c+w*s)
    M[0,2]+=Wn/2-w/2;M[1,2]+=Hn/2-h/2;return (cv2.warpAffine(b.astype(np.float32),M,(Wn,Hn))>0.5).astype(np.uint8)
if mode=='pose':
    N,AMAX,WR,EXTRA=int(sys.argv[5]),float(sys.argv[6]),float(sys.argv[7]),float(sys.argv[8])
    best=None
    for a in np.arange(-AMAX,AMAX+0.1,0.5):
        r=rot(W,a);ys,xs=np.where(r);r=r[ys.min():ys.max()+1,xs.min():xs.max()+1];H=r.shape[0]
        for dd in range(0,int(14*PX)):
            if len(runs(r[H-1-dd],WR))>=N:break
        sc=dd+abs(a)*4
        if best is None or sc<best[0]:best=(sc,a,dd)
    _,a,dd=best;dd+=int(EXTRA*PX)
    rw=rot(W,a);rg=rot(G,a);ys,xs=np.where(rw);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    W=rw[y0:y1-dd,x0:x1];G=rg[y0:y1-dd,x0:x1];print('angle',a,'coupé',round(dd/PX,1))
elif mode=='fixe':
    a,dd=float(sys.argv[5]),int(float(sys.argv[6])*PX)
    rw=rot(W,a);rg=rot(G,a);ys,xs=np.where(rw);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    W=rw[y0:y1-dd,x0:x1];G=rg[y0:y1-dd,x0:x1]
elif mode=='descend':
    for r in sys.argv[5:]:
        H=W.shape[0];x0,x1,ya,yp,px,py=[float(v) for v in r.split(',')]
        X0,X1=int(x0*PX),int(x1*PX);YA=H-int(ya*PX);YP=H-int(yp*PX)
        win=np.zeros_like(W);win[YA:,X0:X1]=W[YA:,X0:X1]
        n,l=cv2.connectedComponents(win);yy,xx=np.where(l>0);k=np.argmin((yy-(H-py*PX))**2+(xx-px*PX)**2);C=(l==l[yy[k],xx[k]]).astype(np.uint8)
        CG=G*C;bot=np.where(C.any(1))[0].max();d=H-1-bot;W[C>0]=0;G[C>0]=0
        for y2 in range(YA,H):
            y=y2-d if y2>=YP+d else YA+(y2-YA)*(YP-YA)/(YP+d-YA);y=int(round(y))
            W[y2,X0:X1]|=C[y,X0:X1];G[y2,X0:X1]|=CG[y,X0:X1]
n,l,st,c=cv2.connectedComponentsWithStats(W);W=(l==1+np.argmax(st[1:,4])).astype(np.uint8);G=G&W
ys,xs=np.where(W);W=W[ys.min():ys.max()+1,xs.min():xs.max()+1];G=G[ys.min():ys.max()+1,xs.min():xs.max()+1]
f=90*PX/W.shape[0]
W=(cv2.resize(W.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA)>0.5).astype(np.uint8);G=(cv2.resize(G.astype(np.float32),None,fx=f,fy=f,interpolation=cv2.INTER_AREA)>0.5).astype(np.uint8)&W
cv2.imwrite(out+'-bois.png',(1-W)*255);cv2.imwrite(out+'-gravure.png',(1-G)*255)
