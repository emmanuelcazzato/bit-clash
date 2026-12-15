"""Copie les couches dans sprites/visages/ (PNG optimisés pour téléphone) et écrit rigs.js."""
import sys, os, json, glob, shutil
from PIL import Image
from spec import ORDER, SPEC
SRC, DST = sys.argv[1], sys.argv[2]
os.makedirs(DST, exist_ok=True)
tot = 0
rigs = {}
for cid in ORDER:
    os.makedirs(f'{DST}/{cid}', exist_ok=True)
    for p in sorted(glob.glob(f'{SRC}/{cid}/*.png')):
        im = Image.open(p).convert('RGBA')
        q = im.quantize(colors=160, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        out = f'{DST}/{cid}/{os.path.basename(p)}'; q.save(out, optimize=True); tot += os.path.getsize(out)
    shutil.copy(f'{SRC}/{cid}.obone', f'{DST}/{cid}.obone')
    d = json.load(open(f'{SRC}/{cid}.obone'))
    r = json.load(open(f'{SRC}/{cid}/rig.json'))
    rigs[cid] = dict(doc=json.dumps(d, separators=(',', ':'), ensure_ascii=False), crop=r['crop'], neutral=r['neutral'])
js = ('// Bit Clash — rigs OpenBone des visages (générés par outils/visages, sources : sprites/visages/<id>.obone).\n'
      '// crop = cadre du visage en pixels du portrait (sprites/<id>-repos.png).\n'
      'window.BCFACE_RIGS = ' + json.dumps(rigs, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(f'{DST}/rigs.js', 'w').write(js)
print('PNG', tot // 1024, 'Ko ; rigs.js', len(js) // 1024, 'Ko')
