"""Planche en couches par personnage : portrait, tête sans yeux ni bouche, chaque couche, états rendus par le rig.
python3 sheets.py <dossier visages> <dossier états rendus> <dossier sprites> <dossier de travail>"""
import sys, json, glob, os
from PIL import Image, ImageDraw, ImageFont
from spec import ORDER

VIS, STATES, SPR, OUTD = sys.argv[1:5]
F = '/usr/share/fonts/truetype/dejavu/'
font = lambda s, b=False: ImageFont.truetype(F + ('DejaVuSans-Bold.ttf' if b else 'DejaVuSans.ttf'), s)
NAMES = dict(ada='Ada Lovelace', turing='Alan Turing', hopper='Grace Hopper', shannon='Claude Shannon', hamilton='Margaret Hamilton',
             vonneumann='John von Neumann', bug='Le Bug', overflow="L'Overflow", glitch='Le Glitch')
NUIT, VIOLET, LUNE, OR, PL = (13, 12, 36), (36, 31, 82), (244, 238, 216), (242, 193, 78), (143, 138, 180)
STATE_L = [('neutre', 'repos'), ('clignement', 'clignement'), ('regard-gauche', 'regard à gauche'), ('regard-droite', 'regard à droite'),
           ('regard-bas', 'regard en bas'), ('parole', 'parole'), ('stress', 'stress'), ('panique', 'panique'), ('soulagement', 'soulagement')]

def checker(w, h, s=8):
    im = Image.new('RGB', (w, h), (58, 54, 96)); d = ImageDraw.Draw(im)
    for y in range(0, h, s):
        for x in range((y // s % 2) * s, w, 2 * s): d.rectangle([x, y, x + s - 1, y + s - 1], fill=(70, 66, 112))
    return im

def tile(img, label, z, maxw=None):
    w, h = int(img.width * z), int(img.height * z)
    im = img.resize((w, h), Image.LANCZOS)
    tw = max(w, 110) + 16
    t = Image.new('RGB', (tw, h + 46), NUIT); bg = checker(w, h); bg.paste(im, (0, 0), im); t.paste(bg, ((tw - w) // 2, 8))
    d = ImageDraw.Draw(t); d.text((tw // 2, h + 16), label, fill=LUNE, font=font(14), anchor='mt')
    return t

def row(tiles, gap=12):
    W = sum(t.width for t in tiles) + gap * (len(tiles) - 1); H = max(t.height for t in tiles)
    r = Image.new('RGB', (W, H), NUIT); x = 0
    for t in tiles: r.paste(t, (x, 0)); x += t.width + gap
    return r

for cid in ORDER:
    r = json.load(open(f'{VIS}/{cid}.obone'))
    rig = {s['name']: s for s in r['slots']} if 'slots' in r else {}
    files = sorted(os.path.basename(p) for p in glob.glob(f'{VIS}/{cid}/*.png'))
    W, H = r['width'], r['height']
    z = 5 if W < 90 else (2.4 if W < 160 else 1.6)
    zl = z / 2   # couches dessinées à 2x
    crop = json.load(open(f'{OUTD}/{cid}/rig.json'))['crop']
    por = Image.open(f'{SPR}/{cid}-repos.png').convert('RGBA').crop(tuple(crop))
    head = Image.open(f'{VIS}/{cid}/tete.png').convert('RGBA')
    t1 = [tile(por, 'portrait d’origine', z), tile(head, 'tête sans yeux ni bouche', z)]
    if os.path.exists(f'{VIS}/{cid}/lunettes.png'): t1.append(tile(Image.open(f'{VIS}/{cid}/lunettes.png').convert('RGBA'), 'lunettes (au-dessus)', z))
    order = [('blanc', 'blanc'), ('pupille', 'pupille'), ('contour', 'contour'), ('paupiere-leger', 'paupière légère'), ('paupiere-mi', 'paupière mi-close'),
             ('paupiere-fermee', 'paupière fermée'), ('sourcil', 'sourcil'), ('bouche-fermee', 'bouche fermée'), ('bouche-parole', 'bouche parole'), ('bouche-panique', 'bouche panique')]
    t2 = []
    for pre, lab in order:
        for f in files:
            if f.startswith(pre + '-') or f == pre + '.png':
                side = f[len(pre):-4].strip('-')
                t2.append(tile(Image.open(f'{VIS}/{cid}/{f}').convert('RGBA'), lab + ({'g': ' (g)', 'd': ' (d)'}.get(side, '')), zl * (1.6 if W < 90 else 1)))
    st = [s for s in STATE_L if os.path.exists(f'{STATES}/{cid}-{s[0]}.png')]
    if cid == 'hamilton': st = [s for s in st if s[0] in ('neutre', 'clignement', 'regard-gauche', 'regard-droite', 'regard-bas')]
    sz = 4
    t3 = [tile(Image.open(f'{STATES}/{cid}-{s}.png').convert('RGBA'), lab, z / sz) for s, lab in st]
    rows = [row(t1), *[row(t2[i:i + 7]) for i in range(0, len(t2), 7)], row(t3[:5]), *([row(t3[5:])] if len(t3) > 5 else [])]
    Wt = max(rr.width for rr in rows) + 64
    head_h = 108
    Ht = head_h + sum(rr.height + 40 for rr in rows) + 70
    sh = Image.new('RGB', (Wt, Ht), NUIT); d = ImageDraw.Draw(sh)
    d.rectangle([0, 0, Wt, head_h - 20], fill=VIOLET)
    d.text((32, 18), f'{NAMES[cid]} — visage en couches', fill=OR, font=font(30, True))
    d.text((32, 58), f'Rig OpenBone « visage-{cid} » (licence MIT) · même vue et même échelle que le portrait sprites/{cid}-repos.png', fill=PL, font=font(15))
    y = head_h
    titles = ['Portrait et tête', *['Couches' for _ in range(0, len(t2), 7)], 'États rendus par le rig', *(['États rendus par le rig (suite)'] if len(t3) > 5 else [])]
    for rr, ti in zip(rows, titles):
        d.text((32, y), ti, fill=OR, font=font(18, True)); y += 28
        sh.paste(rr, (32, y)); y += rr.height + 12
    note = ('Margaret Hamilton est vivante : expression neutre, bouche fermée seulement, ni parole, ni panique, ni soulagement ; '
            'elle cligne des yeux et regarde.') if cid == 'hamilton' else \
           'Entrées du rig : regardX, regardY, stress, parle, soulage, cligne. Les poses attaque, touché et K.O. gardent les visages dessinés.'
    d.text((32, Ht - 46), note, fill=PL, font=font(14))
    sh.save(f'{VIS}/{cid}-planche.png', optimize=True)
    print(cid, sh.size, os.path.getsize(f'{VIS}/{cid}-planche.png') // 1024, 'Ko')
