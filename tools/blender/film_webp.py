"""Turns the film renders into the web frames. Usage: python film_webp.py <render folder> <site folder>
Wide screens get 1440x900. Phones get the middle of the picture, 700x900."""
import sys,os,glob
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
D,A=sys.argv[1],sys.argv[2]
def load(i):
    m=Image.open(f'{D}/{i:03d}.png').convert('RGBA'); b=f'{D}/{i:03d}b.png'
    if os.path.exists(b): m=Image.blend(Image.open(b).convert('RGBA'),m,(i-87)/7)
    return m
def job(i):
    m=load(i); w,h=m.size
    m.resize((1440,900),Image.LANCZOS).save(f'{A}/assets/film/l/{i:03d}.webp',quality=56,method=5,alpha_quality=70)
    c=round(h*7/9); x=round(w*.595-c/2); m.crop((x,0,x+c,h)).resize((560,720),Image.LANCZOS).save(f'{A}/assets/film/s/{i:03d}.webp',quality=52,method=5,alpha_quality=70)
if __name__=='__main__':
    for d in 'ls': os.makedirs(f'{A}/assets/film/{d}',exist_ok=True)
    N=[int(os.path.basename(f)[:3]) for f in glob.glob(D+'/???.png')]
    N=[i for i in N if not os.path.exists(f'{A}/assets/film/s/{i:03d}.webp') and (not 88<=i<=93 or os.path.exists(f'{D}/{i:03d}b.png'))]
    with ProcessPoolExecutor(4) as ex: list(ex.map(job,N))
    for d in 'ls': F=glob.glob(f'{A}/assets/film/{d}/*.webp'); print(d,len(F),round(sum(map(os.path.getsize,F))/1e6,2),'MB')
