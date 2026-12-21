"""Pick the best art per book: the single 2:3 generations where they exist, grid tiles for the rest.
usage: python3 assemble_art.py <singles dir, files sorted by time> <grid art dir> <out art dir>"""
import sys, shutil
from pathlib import Path
from PIL import Image
from split_grids import to_23

# order the user generated the single covers in (checked by eye against the prompts)
SINGLES = list(range(0, 18)) + [19, 20, 22, 24, 23, 27, 29, 30, 31, 32, 33, 35, 37, 39, 40, 43]
singles, grid, out = map(Path, sys.argv[1:4])
out.mkdir(parents=True, exist_ok=True)
for f in grid.glob('*.jpg'):
    shutil.copy(f, out / f.name)
shutil.copy(grid / '12.jpg', out / '45.jpg')   # Persuasion collector's edition = the grid version
files = sorted(singles.glob('*.png'))
assert len(files) == len(SINGLES), len(files)
for f, b in zip(files, SINGLES):
    to_23(Image.open(f).convert('RGB')).save(out / f'{b:02d}.jpg', quality=92)
print('art', len(list(out.glob('*.png'))))
