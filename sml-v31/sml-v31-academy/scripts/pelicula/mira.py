# mira.py salida.jpg expo ancho alto fotograma.exr ...  : revela unos fotogramas y los pone en fila
import sys, os; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import empaqueta as E, revela as R
from PIL import Image
sal,expo,w,h=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); a=[]
for f in sys.argv[5:]:
    f=os.path.abspath(f); im,mi=R.capas(f); x=E.revela(R.une_aire(f,im,mi,cuanto=0.45),expo=expo); a.append(Image.fromarray((x*255+.5).astype('uint8')).resize((w,h),Image.LANCZOS))
o=Image.new('RGB',((w+8)*len(a)-8,h),'white')
for k,i in enumerate(a): o.paste(i,(k*(w+8),0))
o.save(sal,quality=92); print(o.size)
