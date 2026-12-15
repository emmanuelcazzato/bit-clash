"""Couches de visage des personnages de Bit Clash, à la même échelle que le portrait (pose repos).
Sorties dans OUT/<id>/ : tete.png (1 px = 1 px du portrait) et les autres couches dessinées à 2x,
plus rig.json (positions, tailles, polygones de détourage) que build_rig.mjs transforme en .obone."""
import sys, os, json, math
import numpy as np, cv2, cairocffi as cairo
from PIL import Image
from spec import SPEC, ORDER, INK

SPR = sys.argv[1]           # dossier sprites/ du dépôt
OUT = sys.argv[2]           # dossier de sortie (sprites/visages)
D = 2                       # densité des couches dessinées
WHITE = (250, 247, 238)

def rgb(c, a=1.0): return (c[0] / 255, c[1] / 255, c[2] / 255, a)

def surface(w, h):
    W, H = max(2, int(math.ceil(w * D))), max(2, int(math.ceil(h * D)))
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(s); c.scale(D, D); c.translate(w / 2, h / 2)
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    return s, c

def save(s, path):
    a = np.frombuffer(s.get_data(), np.uint8).reshape(s.get_height(), s.get_stride() // 4, 4)[:, :s.get_width()]
    b, g, r, al = [a[..., i].astype(np.float32) for i in range(4)]
    m = np.maximum(al, 1) / 255
    img = np.dstack([np.clip(r / m, 0, 255), np.clip(g / m, 0, 255), np.clip(b / m, 0, 255), al]).astype(np.uint8)
    Image.fromarray(img, 'RGBA').save(path, optimize=True)
    return s.get_width(), s.get_height()

# ---------------------------------------------------------------- formes
def eye_shape(style, w, h):
    """(k_haut, k_bas, décalage) : courbes de Bézier du haut et du bas, coins à y = décalage."""
    if style == 'toon': return (0.22 * h, 1.18 * h, -0.36 * h)
    return (0.74 * h, 0.6 * h, 0.06 * h)

def eye_path(c, style, w, h, grow=0.0):
    kt, kb, oy = eye_shape(style, w, h)
    x0, x1 = -w / 2 - grow, w / 2 + grow
    c.move_to(x0, oy)
    c.curve_to(-w / 4, oy - kt - grow, w / 4, oy - kt - grow, x1, oy)
    c.curve_to(w / 4, oy + kb + grow, -w / 4, oy + kb + grow, x0, oy)
    c.close_path()

def eye_poly(style, w, h, tilt, n=14):
    kt, kb, oy = eye_shape(style, w, h)
    pts = []
    def bez(p0, p1, p2, p3, t):
        return [(1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * p1[i] + 3 * (1 - t) * t * t * p2[i] + t ** 3 * p3[i] for i in (0, 1)]
    for k in range(n): pts.append(bez((-w / 2, oy), (-w / 4, oy - kt), (w / 4, oy - kt), (w / 2, oy), k / n))
    for k in range(n): pts.append(bez((w / 2, oy), (w / 4, oy + kb), (-w / 4, oy + kb), (-w / 2, oy), k / n))
    a = math.radians(tilt)
    return [(x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)) for x, y in pts]

def lid_line(c, style, w, h, closed):
    kt, kb, oy = eye_shape(style, w, h)
    c.move_to(-w / 2, oy)
    k = (0.34 * h if style == 'human' else 0.5 * h) if closed else -0.05 * h
    c.curve_to(-w / 4, oy + k, w / 4, oy + k, w / 2, oy)

# ---------------------------------------------------------------- tête sans yeux ni bouche
def head_layer(cid, sp, portrait):
    x0, y0, x1, y1 = sp['crop']
    crop = portrait[y0:y1, x0:x1].copy()
    rgbc, alpha = crop[..., :3].copy(), crop[..., 3]
    H, W = alpha.shape
    mask = np.zeros((H, W), np.uint8)
    if 'erase_rect' in sp:
        for (a, b, c2, d) in sp['erase_rect']: mask[max(0, b - y0):d - y0, max(0, a - x0):c2 - x0] = 255
        if sp['fill'] == 'auto':  # le noir du corps, mesuré hors des zones effacées
            dk = rgbc[(alpha >= 245) & (mask == 0) & (rgbc.max(axis=2) < 40)]
            sp['fill'] = tuple(int(v) for v in np.median(dk, 0))
        rgbc[mask > 0] = sp['fill']
    else:
        yy, xx = np.mgrid[0:H, 0:W]
        for (cx, cy, rx, ry) in sp['erase']:
            mask[((xx + x0 + .5 - cx) / rx) ** 2 + ((yy + y0 + .5 - cy) / ry) ** 2 <= 1] = 255
        mask &= (alpha >= 245).astype(np.uint8) * 255
        ring = cv2.dilate(mask, np.ones((7, 7), np.uint8)) & ~mask
        # couleur de peau : la teinte la plus fréquente du visage, hors traits effacés
        px = rgbc[(alpha >= 245) & (mask == 0)].astype(np.int32)
        q = (px // 12)
        keys, inv, cnt = np.unique(q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2], return_inverse=True, return_counts=True)
        skin = px[inv.ravel() == np.argmax(cnt)].mean(0)
        sp['_skin'] = tuple(int(v) for v in skin)
        # les traits sombres du pourtour ne doivent pas déborder dans le remplissage
        tmp = rgbc.copy().astype(np.float32)
        far = (ring > 0) & (np.linalg.norm(tmp - skin, axis=2) > 42)
        tmp[far] = skin
        bgr = cv2.cvtColor(np.clip(tmp, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
        out = cv2.inpaint(bgr, mask, 5, cv2.INPAINT_TELEA)
        rgbc = cv2.cvtColor(out, cv2.COLOR_BGR2RGB)
    if 'fill' in sp: sp['_skin'] = sp['fill']
    a2 = np.where(alpha >= 245, alpha, 0).astype(np.uint8)
    head = np.dstack([rgbc, a2])
    Image.fromarray(head, 'RGBA').save(f'{OUT}/{cid}/tete.png', optimize=True)
    # lunettes : la monture redessinée au-dessus des yeux et des sourcils
    g = sp.get('glasses')
    if g:
        gm = np.zeros((H, W), bool); yy, xx = np.mgrid[0:H, 0:W]; X, Y = xx + x0 + .5, yy + y0 + .5
        for (cx, cy, rx, ry) in g.get('ellipses', []):
            d = np.hypot((X - cx) / rx, (Y - cy) / ry); gm |= np.abs(d - 1) * min(rx, ry) <= g['band']
        for (a, b, c2, d) in g.get('boxes', []): gm |= (X >= a) & (X <= c2) & (Y >= b) & (Y <= d)
        em = np.zeros((H, W), np.uint8)
        for e in sp['eyes']:
            cx, cy = e['c']; em[((X - cx) / (e['w'] / 2 + .3)) ** 2 + ((Y - cy) / (e['h'] / 2 + .3)) ** 2 <= 1] = 1
        far = np.linalg.norm(crop[..., :3].astype(np.float32) - np.array(sp['_skin'], np.float32), axis=2) > g['tol']
        keep = gm & far & (em == 0) & (alpha >= 245)
        keep = cv2.dilate(keep.astype(np.uint8), np.ones((2, 2), np.uint8)).astype(bool) & gm & (em == 0)
        lay = np.dstack([crop[..., :3], np.where(keep, 255, 0).astype(np.uint8)])
        Image.fromarray(lay, 'RGBA').save(f'{OUT}/{cid}/lunettes.png', optimize=True)
    return (W, H)

# ---------------------------------------------------------------- yeux
def eye_layers(cid, sp, k, e, side):
    st = sp['style']; w, h = e['w'], e['h']; tilt = e.get('tilt', 0)
    skin = sp['_skin']; lt, lb = sp.get('lt', 1.5), sp.get('lb', 0.75)
    pad = lt * 2 + 2; W, Hh = w + pad * 2, h + pad * 2
    files = {}
    def rot(c): c.rotate(math.radians(tilt))
    if st == 'pix':
        return pix_eye(cid, sp, e, side)
    # blanc (fond seul)
    s, c = surface(W, Hh); rot(c); eye_path(c, st, w, h); c.set_source_rgba(*rgb(WHITE)); c.fill()
    files['blanc'] = (f'blanc-{side}.png', save(s, f'{OUT}/{cid}/blanc-{side}.png'))
    # contour : trait de cils épais en haut, fin en bas (dessiné au-dessus de la pupille)
    s, c = surface(W, Hh); rot(c)
    kt, kb, oy = eye_shape(st, w, h)
    c.set_source_rgba(*rgb(INK)); c.set_line_width(lt)
    c.move_to(-w / 2 - lt * .2, oy + lt * .1); c.curve_to(-w / 4, oy - kt, w / 4, oy - kt, w / 2 + lt * .2, oy + lt * .1); c.stroke()
    c.set_line_width(lb); c.move_to(w / 2, oy); c.curve_to(w / 4, oy + kb, -w / 4, oy + kb, -w / 2, oy); c.stroke()
    if sp.get('fem'):  # petit trait de cil au coin extérieur
        sx = -1 if side == 'g' else 1
        c.set_line_width(lt * .8); c.move_to(sx * w / 2, oy); c.line_to(sx * (w / 2 + 1.6), oy - 1.8); c.stroke()
    files['contour'] = (f'contour-{side}.png', save(s, f'{OUT}/{cid}/contour-{side}.png'))
    # pupille : iris, pupille, reflet
    r = sp['ir']; s, c = surface(r * 2 + 2, r * 2 + 2)
    c.arc(0, 0, r, 0, 2 * math.pi); c.set_source_rgba(*rgb(sp['iris'])); c.fill()
    if st == 'human':
        c.arc(0, 0, r * .52, 0, 2 * math.pi); c.set_source_rgba(*rgb((12, 8, 10))); c.fill()
        c.arc(0, 0, r, 0, 2 * math.pi); c.set_source_rgba(*rgb((12, 8, 10), .55)); c.set_line_width(.5); c.stroke()
    c.arc(-r * .38, -r * .4, max(.75, r * .24), 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, .95); c.fill()
    files['pupille'] = (f'pupille-{side}.png', save(s, f'{OUT}/{cid}/pupille-{side}.png'))
    # paupières : mi-close et fermée (couleur de peau, trait de cils)
    for kind in ('leger', 'mi', 'fermee'):
        s, c = surface(W, Hh); rot(c)
        if kind == 'leger':
            k2 = -.5 * h + .28 * h * 1.0
            c.save(); eye_path(c, st, w, h, grow=lt * .45); c.clip()
            c.new_path(); c.move_to(-w / 2 - 3, oy - kt - 6); c.line_to(w / 2 + 3, oy - kt - 6); c.line_to(w / 2 + 3, oy - .02 * h)
            c.curve_to(w / 4, -.21 * h, -w / 4, -.21 * h, -w / 2 - 3, oy - .02 * h); c.close_path()
            c.set_source_rgba(*rgb(skin)); c.fill(); c.restore()
            c.set_source_rgba(*rgb(INK)); c.set_line_width(lt)
            c.move_to(-w / 2, oy); c.curve_to(-w / 4, -.21 * h, w / 4, -.21 * h, w / 2, oy); c.stroke()
            c.set_line_width(lb * .8); c.move_to(-w / 2, oy); c.curve_to(-w / 4, oy - kt, w / 4, oy - kt, w / 2, oy); c.stroke()
        elif kind == 'fermee':
            eye_path(c, st, w, h, grow=lt * .45 if st == 'human' else lt + lb); c.set_source_rgba(*rgb(skin)); c.fill()
            c.set_source_rgba(*rgb(INK)); c.set_line_width(lt); lid_line(c, st, w, h, True); c.stroke()
        else:
            c.save(); eye_path(c, st, w, h, grow=lt * .45 if st == 'human' else lt * .7); c.clip()
            c.move_to(-w, oy - kt - 4); c.line_to(w, oy - kt - 4); c.line_to(w / 2 + 2, oy); lid_line(c, st, w, h, False)
            c.new_path(); c.move_to(-w / 2 - 3, oy - kt - 6); c.line_to(w / 2 + 3, oy - kt - 6); c.line_to(w / 2 + 3, oy)
            c.curve_to(w / 4, oy - .05 * h, -w / 4, oy - .05 * h, -w / 2 - 3, oy); c.close_path()
            c.set_source_rgba(*rgb(skin)); c.fill(); c.restore()
            c.set_source_rgba(*rgb(INK)); c.set_line_width(lt); lid_line(c, st, w, h, False); c.stroke()
            c.set_line_width(lb); c.move_to(-w / 2, oy); c.curve_to(-w / 4, oy - kt, w / 4, oy - kt, w / 2, oy); c.stroke()
        files[kind] = (f'paupiere-{kind}-{side}.png', save(s, f'{OUT}/{cid}/paupiere-{kind}-{side}.png'))
    gx = max(1.0, (w / 2 - r) * .75); gy = max(.6, h * .22) if st == 'human' else (h / 2 - r) * .7
    return dict(c=e['c'], files=files, clip=eye_poly(st, w, h, tilt), gx=gx, gy=gy)

def pix_rects(c, rects, col, a=1.0):
    c.set_source_rgba(*rgb(col, a))
    for (x, y, w, h) in rects: c.rectangle(x, y, w, h)
    c.fill()

def pix_eye(cid, sp, e, side):
    """Glitch : œil en pixels cyan (blocs de 11 px), pupille en blocs blancs, paupières en blocs noirs."""
    cx, cy = e['c']; B = 11; files = {}
    # forme de l'œil, en blocs, autour du centre (comme sur le dessin d'origine)
    rows = [(-1, 0, 2), (0, -2, 2), (1, -3, 2), (2, -3, 1)]   # (ligne, colonne début, colonne fin) relatives
    rects = []
    for (r, a, b) in [(-2, 1, 2), (-1, -2, 2), (0, -3, 3), (1, -3, 3), (2, -2, 2)]:
        rects.append((a * B - B / 2, r * B - B / 2, (b - a) * B, B))
    W, H = 8 * B, 7 * B
    s, c = surface(W + 24, H + 24)
    # halo
    for g in range(6, 0, -1): pix_rects(c, [(x - g, y - g, w + 2 * g, h + 2 * g) for x, y, w, h in rects], (46, 230, 255), .05)
    pix_rects(c, rects, (40, 236, 255))
    files['blanc'] = ('blanc-g.png', save(s, f'{OUT}/{cid}/blanc-g.png'))
    s, c = surface(W + 24, H + 24); files['contour'] = ('contour-g.png', save(s, f'{OUT}/{cid}/contour-g.png'))
    s, c = surface(2 * B + 4, 2 * B + 4)
    pix_rects(c, [(-B, -B, B, B), (0, -B, B, B), (-B, 0, B, B)], (250, 252, 255)); pix_rects(c, [(0, 0, B, B)], (190, 250, 255))
    files['pupille'] = ('pupille-g.png', save(s, f'{OUT}/{cid}/pupille-g.png'))
    blk = tuple(sp['_skin'])
    s, c = surface(W + 24, H + 24)
    pix_rects(c, [r for r in rects if r[1] < 0], blk)
    pix_rects(c, [(rects[1][0], -B / 2 - 3, rects[1][2], 3)], (40, 236, 255))
    files['mi'] = ('paupiere-mi-g.png', save(s, f'{OUT}/{cid}/paupiere-mi-g.png'))
    s, c = surface(W + 24, H + 24)
    pix_rects(c, [(x - 1, y - 1, w + 2, h + 2) for x, y, w, h in rects], blk)
    pix_rects(c, [(-3 * B - B / 2, B / 2 - 2, 6 * B, 4)], (40, 236, 255))
    files['fermee'] = ('paupiere-fermee-g.png', save(s, f'{OUT}/{cid}/paupiere-fermee-g.png'))
    poly = []
    for (x, y, w, h) in [(-2.5 * B, -2.5 * B, 0, 0)]: pass
    poly = [(-1.5 * B, -1.5 * B), (2.5 * B, -1.5 * B), (2.5 * B, 2.5 * B), (-2.5 * B, 2.5 * B), (-3.5 * B, 1.5 * B), (-3.5 * B, -.5 * B), (-1.5 * B, -1.5 * B)]
    poly = [(-3.5 * B, -1.5 * B), (2.5 * B, -1.5 * B), (2.5 * B, 2.5 * B), (-3.5 * B, 2.5 * B)]
    return dict(c=e['c'], files=files, clip=poly, gx=B * 1.2, gy=B * .9)

# ---------------------------------------------------------------- sourcils
def brow_layer(cid, sp, b, side):
    (x0, y0), (x1, y1) = b['p0'], b['p1']; t = b['t']
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    L = math.hypot(x1 - x0, y1 - y0) + t * 2 + 4
    s, c = surface(L, L)
    if sp['style'] == 'pix':
        B = 11; pix_rects(c, [(-2.5 * B + k * B, -B / 2, B, B * .9) for k in range(5)], sp['brow'])
    else:
        ax, ay = x0 - cx, y0 - cy; bx, by = x1 - cx, y1 - cy
        nx, ny = -(by - ay), (bx - ax); nl = math.hypot(nx, ny) or 1; nx, ny = nx / nl, ny / nl
        if ny > 0: nx, ny = -nx, -ny
        mx, my = nx * b['arch'], ny * b['arch']
        # épais côté nez, plus fin vers la tempe
        inner_first = (side == 'd')
        c.set_source_rgba(*rgb(sp['brow']))
        steps = 18
        for k in range(steps):
            u = k / (steps - 1)
            px = (1 - u) ** 2 * ax + 2 * (1 - u) * u * (mx + (ax + bx) / 2) + u * u * bx
            py = (1 - u) ** 2 * ay + 2 * (1 - u) * u * (my + (ay + by) / 2) + u * u * by
            f = (1 - u) if not inner_first else u
            w = t * (0.62 + 0.38 * (1 - f)) if not inner_first else t * (0.62 + 0.38 * u)
            w = t * (0.6 + 0.4 * (u if inner_first else 1 - u))
            c.arc(px, py, w / 2, 0, 2 * math.pi); c.fill()
    return dict(c=(cx, cy), file=(f'sourcil-{side}.png', save(s, f'{OUT}/{cid}/sourcil-{side}.png')))

# ---------------------------------------------------------------- bouches
def mouth_layers(cid, sp):
    m = sp['mouth']; w = m['w']; kind = m['kind']; files = {}
    size = (w * 1.25 + 8, w * 0.9 + 8) if kind not in ('smile',) else (w * 1.1, w * 0.62)
    if kind == 'pix': size = (w + 30, 70)
    dark, tongue = (74, 16, 26), (214, 92, 100)
    def fin(name, s): files[name] = (f'bouche-{name}.png', save(s, f'{OUT}/{cid}/bouche-{name}.png'))
    if kind == 'pix':
        B = 11; mag = (220, 110, 240); blk = tuple(sp['_skin'])
        s, c = surface(*size)
        ys = [-1, 0, 1, 2, 1, 0, -1, -2]
        pix_rects(c, [(-4 * B + k * B, ys[k] * B * .9 - B / 2, B, B * .9) for k in range(8)], mag); fin('fermee', s)
        s, c = surface(*size)
        pix_rects(c, [(-2 * B, -B, 4 * B, 3 * B)], mag); pix_rects(c, [(-B, 0, 2 * B, B)], blk); fin('parole', s)
        s, c = surface(*size)
        pix_rects(c, [(-3.5 * B, -1.4 * B, 7 * B, 3.4 * B)], mag); pix_rects(c, [(-2.5 * B, -.4 * B, 5 * B, 1.4 * B)], blk)
        pix_rects(c, [(-2.5 * B + k * B, -.4 * B, B / 2, B / 2) for k in range(5)], (250, 252, 255)); fin('panique', s)
        return files
    lw = 1.25 if w < 40 else (4.6 if w < 100 else 9)
    # fermée
    s, c = surface(*size); c.set_source_rgba(*rgb(INK)); c.set_line_width(lw)
    if kind == 'lips':
        lip = m['lip']; h = w * .2
        c.move_to(-w / 2, 0); c.curve_to(-w / 4, -h * .9, -w * .08, -h * .7, 0, -h * .45); c.curve_to(w * .08, -h * .7, w / 4, -h * .9, w / 2, 0)
        c.curve_to(w / 4, h * 1.25, -w / 4, h * 1.25, -w / 2, 0); c.close_path(); c.set_source_rgba(*rgb(lip)); c.fill()
        c.set_source_rgba(*rgb(tuple(int(v * .62) for v in lip))); c.set_line_width(.9)
        c.move_to(-w / 2 + .5, 0); c.curve_to(-w / 5, h * .25, w / 5, h * .25, w / 2 - .5, 0); c.stroke()
    elif kind == 'line':
        c.set_source_rgba(*rgb(m['line'])); c.move_to(-w / 2, -.4); c.curve_to(-w / 5, 1.2, w / 5, 1.2, w / 2, -.6); c.stroke()
        c.set_source_rgba(*rgb(m['line'], .45)); c.set_line_width(1.1); c.move_to(-w * .18, 3.4); c.curve_to(-w * .06, 4.4, w * .06, 4.4, w * .18, 3.4); c.stroke()
    elif kind == 'smirk':
        c.move_to(-w / 2, -6); c.curve_to(-w / 4, 6, w / 5, 8, w / 2 - 6, -6); c.stroke()
        c.move_to(w / 2 - 12, -7); c.curve_to(w / 2 - 6, -9, w / 2 - 2, -8, w / 2 + 2, -4); c.stroke()
        c.set_line_width(3); c.move_to(4, 12); c.line_to(13, 9); c.stroke()
    else:  # smile (l'Overflow)
        c.move_to(-w / 2, -14); c.curve_to(-w / 4, 30, w / 4, 28, w / 2 - 8, -26); c.stroke()
        c.move_to(w / 2 - 22, -28); c.curve_to(w / 2 - 12, -34, w / 2 - 4, -32, w / 2 + 2, -24); c.stroke()
        c.set_line_width(5); c.move_to(w * .1, 36); c.curve_to(w * .18, 34, w * .24, 30, w * .28, 22); c.stroke()
    fin('fermee', s)
    if sp.get('neutral'): return files   # Margaret Hamilton : expression neutre, bouche fermée seulement
    # parole et panique : bouche ouverte
    for name, ow, oh in (('parole', .5, .36), ('panique', .78, .56)):
        s, c = surface(*size)
        W2, H2 = w * ow / 2, w * ow * oh / ow / 2 * (1 if kind in ('lips', 'line') else 1.05)
        if kind == 'smile': W2, H2 = w * ow / 2.4, w * oh / 2.6
        top = -H2 * (.55 if name == 'parole' else .75)
        def shape():
            c.new_path()
            if name == 'parole':
                c.move_to(-W2, top); c.curve_to(-W2 * .5, top - H2 * .18, W2 * .5, top - H2 * .18, W2, top)
                c.curve_to(W2 * 1.05, H2 * 1.2, -W2 * 1.05, H2 * 1.2, -W2, top)
            else:  # panique : grande ouverture, coins tirés vers le bas
                c.move_to(-W2, top + H2 * .25); c.curve_to(-W2 * .6, top - H2 * .2, W2 * .6, top - H2 * .2, W2, top + H2 * .25)
                c.curve_to(W2 * 1.1, H2 * 1.1, W2 * .4, H2 * 1.05, 0, H2 * 1.02)
                c.curve_to(-W2 * .4, H2 * 1.05, -W2 * 1.1, H2 * 1.1, -W2, top + H2 * .25)
            c.close_path()
        shape(); c.set_source_rgba(*rgb(dark)); c.fill()
        c.save(); shape(); c.clip()
        c.arc(0, H2 * 1.05, W2 * .75, 0, 2 * math.pi); c.set_source_rgba(*rgb(tongue)); c.fill()
        if name == 'panique':
            c.set_source_rgba(*rgb(WHITE)); c.rectangle(-W2, top - H2, W2 * 2, H2 * 1.05 + H2 * .02); c.fill()
            c.set_source_rgba(*rgb((150, 140, 140))); c.set_line_width(max(.5, lw * .35))
            for k in range(-2, 3): c.move_to(k * W2 * .3, top - H2 * .1); c.line_to(k * W2 * .3, top + H2 * .4); c.stroke()
            c.rectangle(-W2, top + H2 * .42, W2 * 2, .1); c.stroke()
        c.restore()
        if kind == 'lips':
            shape(); c.set_source_rgba(*rgb(m['lip'])); c.set_line_width(max(1.6, w * .1)); c.stroke()
        shape(); c.set_source_rgba(*rgb(INK)); c.set_line_width(lw * (1 if kind in ('lips', 'line') else .8)); c.stroke()
        fin(name, s)
    return files

# ---------------------------------------------------------------- tout un personnage
def build(cid):
    sp = SPEC[cid]; os.makedirs(f'{OUT}/{cid}', exist_ok=True)
    portrait = np.array(Image.open(f'{SPR}/{cid}-repos.png').convert('RGBA'))
    W, H = head_layer(cid, sp, portrait)
    x0, y0 = sp['crop'][:2]
    eyes = [eye_layers(cid, sp, k, e, 'g' if k == 0 else 'd') for k, e in enumerate(sp['eyes'])]
    brows = [brow_layer(cid, sp, b, 'g' if k == 0 else 'd') for k, b in enumerate(sp['brows'])]
    mouths = mouth_layers(cid, sp)
    sp_m = sp['mouth']
    loc = lambda p: [round(p[0] - x0, 2), round(p[1] - y0, 2)]
    rig = dict(id=cid, width=W, height=H, density=D, crop=sp['crop'], style=sp['style'], neutral=bool(sp.get('neutral')),
               rest=sp.get('rest'), look=sp.get('look', (0, 0)), glasses=bool(sp.get('glasses')),
               eyes=[dict(c=loc(e['c']), files=e['files'], clip=[[round(x, 2), round(y, 2)] for x, y in e['clip']], gx=round(e['gx'], 2), gy=round(e['gy'], 2)) for e in eyes],
               brows=[dict(c=loc(b['c']), file=b['file']) for b in brows],
               mouth=dict(c=loc(sp['mouth']['c']), files=mouths))
    json.dump(rig, open(f'{OUT}/{cid}/rig.json', 'w'), indent=1)
    return rig

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for cid in (sys.argv[3:] or ORDER):
        r = build(cid); print(cid, r['width'], r['height'], 'skin', SPEC[cid].get('_skin'), 'mouths', list(r['mouth']['files']))
