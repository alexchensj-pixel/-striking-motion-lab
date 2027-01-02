# fotos.py : las fotos reales, con la misma luz y el mismo color que la película (azul frío y sombras densas; solo la piel y el rojo de los guantes conservan su color).
# Solo luz y color: no se retoca a nadie ni se quita nada. Se ejecuta desde la raíz del proyecto y las deja en public/images/cine.
import os
import numpy as np
from PIL import Image


def hsv(a):
    mx,mn=a.max(2),a.min(2); d=mx-mn+1e-6; r,g,b=a[...,0],a[...,1],a[...,2]
    return np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
def banda(h,c,w): return np.clip(1-np.abs(((h-c+180)%360)-180)/w,0,1)[...,None]
def cine(im,media=.27,techo=.66,vin=.42,foco=None,abre=.0):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; H,W=a.shape[:2]
    L=lambda a:(a*[.2126,.7152,.0722]).sum(2,keepdims=True)
    l=L(a); lo=np.percentile(l,.6); a=np.clip((a-lo*.7)/(1-lo*.7),0,1)
    # color: la piel y los rojos se quedan; verdes y azules, más callados
    mx,mn=a.max(2,keepdims=True),a.min(2,keepdims=True); pur=np.clip((mx-mn)/(mx+1e-4)*1.6,0,1); h=hsv(a)
    k=.40+.34*banda(h,16,20)*pur+.42*banda(h,354,16)*pur-.26*banda(h,92,58)*pur-.10*banda(h,45,22)*pur; l=L(a); a=l+(a-l)*k
    # luz: una sola curva, siempre creciente. Las sombras casi no se mueven y las luces se recogen bajo un techo
    l=np.clip(L(a),1e-4,1); q=2.1; f=lambda l,g:techo*(1-np.exp(-q*l**g))/(1-np.exp(-q)); g=1.0
    for _ in range(18):
        m=f(l,g).mean(); g=float(np.clip(g*(1+.9*(m-media)),.85,1.55))
    n=f(l,g); n=n*(1-.30*np.clip(1-n/.16,0,1)); a=a*(n/l)
    if abre: u=np.clip(n/.34,0,1); a=a*(1+abre*(1-u)**1.2*np.clip(n/.02,0,1))  # fotos a contraluz: se abre un poco la sombra
    # sombras frías, luces apenas cálidas
    t=np.clip(n/.5,0,1); a=a*(np.array([.80,.97,1.22])*(1-t)+np.array([.93,.995,1.09])*t)+np.array([.006,.011,.022])*(1-t)**2
    y,x=np.mgrid[0:H,0:W].astype(np.float32); cx,cy=(foco or (.5,.5)); r=np.hypot((x/W-cx),(y/H-cy)); a*=(1-vin*np.clip((r-.16)/.56,0,1)**1.3)[...,None]
    return Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'))


# foto: (original, dónde está la gente, para que la luz se quede ahí)
F={'IMG_3476':('public/IMG_3476.webp',(.70,.42)),'IMG_4695':('public/images/IMG_4695.webp',(.5,.5)),'IMG_4696':('public/images/IMG_4696.webp',(.76,.5)),'IMG_4697':('public/images/IMG_4697.webp',(.55,.6)),
'IMG_4698':('public/images/IMG_4698.webp',(.4,.58)),'IMG_4699':('public/images/IMG_4699.webp',(.62,.66)),'IMG_4700':('public/images/IMG_4700.webp',(.6,.5)),'IMG_3489':('public/IMG_3489.webp',(.5,.46)),'IMG_3492':('public/IMG_3492.webp',(.66,.62)),
'IMG_3495':('public/IMG_3495.webp',(.5,.5)),'IMG_3491':('public/IMG_3491.webp',(.5,.66)),'exterior-poster':('src/Assets/Images/entrenamiento/exterior-poster.jpg',(.52,.6)),
'chen-azotea':('src/Assets/Images/chen-azotea.webp',(.58,.62)),'chen-ring':('src/Assets/Images/chen-ring.webp',(.25,.5))}
X={'chen-azotea':dict(media=.31,vin=.34,abre=.75),'IMG_4696':dict(abre=.7),'IMG_4699':dict(abre=.6),'IMG_4695':dict(abre=.3),'IMG_4700':dict(abre=.5),'IMG_3491':dict(abre=.3)}  # a contraluz: se abre la sombra
SALE = 'public/images/cine/'
os.makedirs(SALE, exist_ok=True)
for n, (f, donde) in F.items():
    cine(Image.open(f).convert('RGB'), foco=donde, **X.get(n, {})).save(f'{SALE}{n}.webp', quality=80, method=5)
    print(n, os.path.getsize(f'{SALE}{n}.webp') // 1024, 'KB')
