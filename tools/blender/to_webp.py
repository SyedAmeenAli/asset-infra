"""Turns the PNG renders in r/ into the WebP files the page uses. Usage: python to_webp.py <site folder>"""
import sys, glob, os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
S = os.path.dirname(os.path.abspath(__file__))

def soften(im):
    """The caught shadow comes out near black: keep its shape, lighten it and fade it at the edges."""
    a = np.array(im.convert('RGBA')).astype('float32')
    m = (a[..., 3] < 252) & (a[..., :3].max(-1) < 40)
    h, w = m.shape
    ex = np.minimum(np.arange(w), np.arange(w)[::-1]) / (w * .13)
    ey = np.minimum(np.arange(h), np.arange(h)[::-1]) / (h * .1)
    fade = np.clip(ex, 0, 1)[None] * np.clip(ey, 0, 1)[:, None]
    a[..., 3][m] *= .6 * fade[m]
    a[..., :3][m] = (14, 34, 38)
    return Image.fromarray(a.astype('uint8'))

def job(j):
    f, out, size, q, floor = j
    im = Image.open(f)
    im = soften(im) if floor else im.convert('RGB')
    im.resize(size, Image.LANCZOS).save(out, quality=q, method=4)

if __name__ == '__main__':
    A = sys.argv[1]; J = []
    for f in glob.glob(S + '/r/F[0-6].png'):
        for w in (800, 1500): J.append((f, f'{A}/assets/stages/{os.path.basename(f)[1]}-{w}.webp', (w, w), 80, False))
    for f in glob.glob(S + '/r/L[0-4].png'): J.append((f, f'{A}/assets/floor/layer-{os.path.basename(f)[1]}.webp', (1400, 1240), 82, True))
    for f in glob.glob(S + '/r/T[0-9][0-9].png'): J.append((f, f'{A}/assets/floor/turn-{os.path.basename(f)[1:3]}.webp', (1100, 974), 76, True))
    with ProcessPoolExecutor(5) as ex: list(ex.map(job, J))
    print(len(J), 'files')
