"""Turns the renders into WebP files for the site."""
import glob
import os
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', 'public', 'projects')
os.makedirs(out, exist_ok=True)
for path in glob.glob(f'{here}/png/*.png'):
    name = os.path.splitext(os.path.basename(path))[0]
    Image.open(path).convert('RGB').save(f'{out}/{name}.webp', quality=84, method=6)
