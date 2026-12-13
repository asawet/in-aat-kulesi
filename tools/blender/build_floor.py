# Blender 5.x: prefabrik apartman katı (3 varyant) + çatı başlığı üretir ve .glb'ye aktarır.
# Çalıştırma (MCP): exec(open(r'<repo>/tools/blender/build_floor.py', encoding='utf-8').read())
# Koordinat: Blender Z yukarı, ön cephe -Y (glTF'te +Z). Orijin: katın alt orta noktası.
import bpy
import math
import random
from mathutils import Vector

W, D, H = 8.0, 6.0, 3.0
SLAB = 0.30
WALL_T = 0.25  # pencere derinliği (reveal)
OUT_DIR = globals().get('OUT_DIR', r'C:/Users/samet/Desktop/oyunlar/inşaat kulesi/public/models')

# ---------------------------------------------------------------- malzemeler
MAT_DEFS = {
    'MAT_Plaster': ((0.92, 0.88, 0.80), 0.95, 0.0),
    'MAT_Trim': ((0.93, 0.91, 0.86), 0.8, 0.0),
    'MAT_SlabBand': ((0.78, 0.76, 0.72), 0.95, 0.0),
    'MAT_Glass': ((0.10, 0.16, 0.22), 0.08, 0.3),
    'MAT_Frame': ((0.95, 0.95, 0.94), 0.45, 0.0),
    'MAT_Curtain': ((0.95, 0.90, 0.78), 0.9, 0.0),
    'MAT_Iron': ((0.06, 0.06, 0.07), 0.55, 0.8),
    'MAT_Carpet': ((0.55, 0.12, 0.10), 0.95, 0.0),
    'MAT_Terracotta': ((0.62, 0.28, 0.16), 0.9, 0.0),
    'MAT_Plant': ((0.20, 0.42, 0.16), 0.8, 0.0),
    'MAT_Flower': ((0.90, 0.25, 0.40), 0.7, 0.0),
    'MAT_AC': ((0.90, 0.90, 0.88), 0.4, 0.1),
    'MAT_Dark': ((0.08, 0.08, 0.09), 0.6, 0.2),
    'MAT_Metal': ((0.70, 0.71, 0.72), 0.35, 0.9),
    'MAT_Concrete': ((0.60, 0.59, 0.56), 1.0, 0.0),
    'MAT_Tank': ((0.85, 0.85, 0.83), 0.35, 0.5),
    'MAT_Solar': ((0.08, 0.12, 0.22), 0.15, 0.6),
    'MAT_Line': ((0.85, 0.85, 0.85), 0.6, 0.0),
}


def get_mat(name):
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
    col, rough, metal = MAT_DEFS[name]
    bsdf = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (*col, 1.0)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    m.diffuse_color = (*col, 1.0)
    return m


# ---------------------------------------------------------------- mesh kurucu
class MB:
    """Köşe/yüz/UV/malzeme biriktirir, sonunda tek nesne üretir."""

    def __init__(self):
        self.v, self.f, self.uv, self.mi, self.mats = [], [], [], [], []

    def mat(self, name):
        if name not in self.mats:
            self.mats.append(name)
        return self.mats.index(name)

    def face(self, pts, uvs, mat, normal=None):
        pts = [Vector(p) for p in pts]
        if normal is not None:
            n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
            if n.dot(Vector(normal)) < 0:
                pts.reverse()
                uvs = list(reversed(uvs))
        base = len(self.v)
        self.v.extend(pts)
        self.f.append(list(range(base, base + len(pts))))
        self.uv.append(uvs)
        self.mi.append(self.mat(mat))

    def box(self, c, s, mat, uv_scale=1.0):
        cx, cy, cz = c
        sx, sy, sz = s[0] / 2, s[1] / 2, s[2] / 2
        for axis in range(3):
            for sign in (-1, 1):
                n = [0, 0, 0]
                n[axis] = sign
                a, b = [i for i in range(3) if i != axis]
                pts = []
                for du, dv in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    p = [0, 0, 0]
                    p[axis] = sign * s[axis] / 2
                    p[a] = du * s[a] / 2
                    p[b] = dv * s[b] / 2
                    pts.append((cx + p[0], cy + p[1], cz + p[2]))
                uvs = [((cx if a == 0 else cy if a == 1 else cz) + du * s[a] / 2,
                        (cx if b == 0 else cy if b == 1 else cz) + dv * s[b] / 2)
                       for du, dv in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                uvs = [(u * uv_scale, v * uv_scale) for u, v in uvs]
                self.face(pts, uvs, mat, n)

    def cylinder(self, c, r, h, mat, seg=10, axis='Z', caps=True, r2=None):
        r2 = r if r2 is None else r2
        cx, cy, cz = c

        def P(ang, t, rad):
            x, y = math.cos(ang) * rad, math.sin(ang) * rad
            z = (t - 0.5) * h
            if axis == 'Z':
                return (cx + x, cy + y, cz + z)
            if axis == 'X':
                return (cx + z, cy + x, cz + y)
            return (cx + x, cy + z, cz + y)

        for i in range(seg):
            a0, a1 = 2 * math.pi * i / seg, 2 * math.pi * (i + 1) / seg
            pts = [P(a0, 0, r), P(a1, 0, r), P(a1, 1, r2), P(a0, 1, r2)]
            mid = Vector(P((a0 + a1) / 2, 0.5, (r + r2) / 2)) - Vector(P(0, 0.5, 0))
            self.face(pts, [(i / seg, 0), ((i + 1) / seg, 0), ((i + 1) / seg, 1), (i / seg, 1)], mat, mid)
        if caps:
            for t, rad in ((0, r), (1, r2)):
                pts = [P(2 * math.pi * i / seg, t, rad) for i in range(seg)]
                axn = Vector(P(0, 1, 0)) - Vector(P(0, 0, 0))
                self.face(pts, [(0.5 + 0.5 * math.cos(2 * math.pi * i / seg), 0.5 + 0.5 * math.sin(2 * math.pi * i / seg)) for i in range(seg)],
                          mat, axn if t == 1 else -axn)

    def build(self, name, col):
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(p) for p in self.v], [], self.f)
        uvl = me.uv_layers.new(name='UVMap')
        li = 0
        for poly, uvs in zip(me.polygons, self.uv):
            for k, loop_index in enumerate(poly.loop_indices):
                uvl.data[loop_index].uv = uvs[k]
            li += 1
        for m in self.mats:
            me.materials.append(get_mat(m))
        for poly, mi in zip(me.polygons, self.mi):
            poly.material_index = mi
            poly.use_smooth = False
        me.validate()
        me.update()
        ob = bpy.data.objects.new(name, me)
        col.objects.link(ob)
        return ob


# ---------------------------------------------------------------- duvar (pencere boşluklu)
WALLS = {
    # ad: (uzunluk, nokta fonksiyonu (u, v) -> xyz, dış normal)
    'front': (W, lambda u, v: (u, -D / 2, v), (0, -1, 0)),
    'back': (W, lambda u, v: (-u, D / 2, v), (0, 1, 0)),
    'right': (D, lambda u, v: (W / 2, u, v), (1, 0, 0)),
    'left': (D, lambda u, v: (-W / 2, -u, v), (-1, 0, 0)),
}


def wall_point(wall, u, v, depth=0.0):
    _, fn, n = WALLS[wall]
    p = Vector(fn(u, v))
    return p - Vector(n) * depth


def wall_with_holes(mb, wall, holes, v0=SLAB, v1=H, mat='MAT_Plaster', uv_off=0.0):
    length, fn, n = WALLS[wall]
    us = sorted({-length / 2, length / 2, *[h[0] for h in holes], *[h[1] for h in holes]})
    for i in range(len(us) - 1):
        a, b = us[i], us[i + 1]
        mid = (a + b) / 2
        blocks = sorted([(h[2], h[3]) for h in holes if h[0] <= mid <= h[1]])
        cur = v0
        spans = []
        for bv0, bv1 in blocks:
            if bv0 > cur:
                spans.append((cur, bv0))
            cur = max(cur, bv1)
        if cur < v1:
            spans.append((cur, v1))
        for s0, s1 in spans:
            pts = [wall_point(wall, a, s0), wall_point(wall, b, s0), wall_point(wall, b, s1), wall_point(wall, a, s1)]
            uvs = [((a + uv_off) / 2, s0 / 2), ((b + uv_off) / 2, s0 / 2), ((b + uv_off) / 2, s1 / 2), ((a + uv_off) / 2, s1 / 2)]
            mb.face(pts, uvs, mat, n)
    # Pencere içi (reveal) yüzeyleri
    for (u0, u1, hv0, hv1, *_rest) in holes:
        d = WALL_T
        sides = [
            ((u0, hv0), (u1, hv0), (0, 0, 1)),   # alt (yukarı bakar)
            ((u1, hv1), (u0, hv1), (0, 0, -1)),  # üst
        ]
        for (ua, va), (ub, vb), nn in sides:
            pts = [wall_point(wall, ua, va, 0), wall_point(wall, ub, vb, 0), wall_point(wall, ub, vb, d), wall_point(wall, ua, va, d)]
            mb.face(pts, [(ua / 2, 0), (ub / 2, 0), (ub / 2, d / 2), (ua / 2, d / 2)], 'MAT_Trim', nn)
        for uu, sgn in ((u0, 1), (u1, -1)):
            tang = (wall_point(wall, 1, 0) - wall_point(wall, 0, 0)) * sgn
            pts = [wall_point(wall, uu, hv0, 0), wall_point(wall, uu, hv1, 0), wall_point(wall, uu, hv1, d), wall_point(wall, uu, hv0, d)]
            mb.face(pts, [(hv0 / 2, 0), (hv1 / 2, 0), (hv1 / 2, d / 2), (hv0 / 2, d / 2)], 'MAT_Trim', tang)


def local_box(mb, wall, u, v, out, su, sv, sout, mat):
    """Duvara göre konumlanan kutu: u (yatay), v (yükseklik), out (dışa doğru)."""
    _, fn, n = WALLS[wall]
    c = Vector(fn(u, v)) + Vector(n) * out
    t = wall_point(wall, 1, 0) - wall_point(wall, 0, 0)
    size = [0, 0, sv]
    if abs(t.x) > 0.5:
        size[0], size[1] = su, sout
    else:
        size[0], size[1] = sout, su
    mb.box(tuple(c), tuple(size), mat)


def window(mb, wall, u0, u1, v0, v1, door=False, curtain=True, pediment=True):
    d = WALL_T
    _, fn, n = WALLS[wall]
    nV = Vector(n)
    w, h = u1 - u0, v1 - v0
    uc = (u0 + u1) / 2
    # Cam
    pts = [wall_point(wall, u0, v0, d), wall_point(wall, u1, v0, d), wall_point(wall, u1, v1, d), wall_point(wall, u0, v1, d)]
    mb.face(pts, [(0, 0), (1, 0), (1, 1), (0, 1)], 'MAT_Glass', n)
    # Perde (camın hemen içinde, iki kanat)
    if curtain:
        for a, b in ((u0, u0 + w * 0.3), (u1 - w * 0.26, u1)):
            pts = [wall_point(wall, a, v0 + 0.05, d + 0.02), wall_point(wall, b, v0 + 0.05, d + 0.02),
                   wall_point(wall, b, v1 - 0.05, d + 0.02), wall_point(wall, a, v1 - 0.05, d + 0.02)]
            mb.face(pts, [(0, 0), (1, 0), (1, 1), (0, 1)], 'MAT_Curtain', n)
    # PVC kasa: çerçeve + kayıt
    fw = 0.06
    fo = -(d - 0.03)  # camın biraz önü
    local_box(mb, wall, uc, v0 + fw / 2, fo, w, fw, 0.06, 'MAT_Frame')
    local_box(mb, wall, uc, v1 - fw / 2, fo, w, fw, 0.06, 'MAT_Frame')
    local_box(mb, wall, u0 + fw / 2, (v0 + v1) / 2, fo, fw, h, 0.06, 'MAT_Frame')
    local_box(mb, wall, u1 - fw / 2, (v0 + v1) / 2, fo, fw, h, 0.06, 'MAT_Frame')
    local_box(mb, wall, uc, (v0 + v1) / 2, fo, 0.05, h, 0.05, 'MAT_Frame')
    if not door:
        local_box(mb, wall, uc, v0 + h * 0.72, fo, w, 0.05, 0.05, 'MAT_Frame')
    # Söve (dış çerçeve), denizlik, alın
    sw = 0.13
    local_box(mb, wall, u0 - sw / 2, (v0 + v1) / 2, 0.02, sw, h + sw, 0.05, 'MAT_Trim')
    local_box(mb, wall, u1 + sw / 2, (v0 + v1) / 2, 0.02, sw, h + sw, 0.05, 'MAT_Trim')
    local_box(mb, wall, uc, v1 + sw / 2, 0.02, w + 2 * sw, sw, 0.05, 'MAT_Trim')
    if not door:
        local_box(mb, wall, uc, v0 - 0.035, 0.07, w + 0.32, 0.07, 0.16, 'MAT_Trim')
        if pediment:
            local_box(mb, wall, uc, v1 + sw + 0.05, 0.06, w + 0.4, 0.1, 0.13, 'MAT_Trim')


# ---------------------------------------------------------------- donatılar (PROP_)
def railing(mb, x0, x1, y_front, y_back, z0, height=0.95):
    zt = z0 + height
    # üst ve alt lama
    mb.box(((x0 + x1) / 2, y_front, zt), (x1 - x0 + 0.04, 0.05, 0.05), 'MAT_Iron')
    mb.box(((x0 + x1) / 2, y_front, z0 + 0.08), (x1 - x0, 0.03, 0.03), 'MAT_Iron')
    mb.box(((x0 + x1) / 2, y_front, z0 + height * 0.55), (x1 - x0, 0.02, 0.02), 'MAT_Iron')
    for x in (x0, x1):
        mb.box((x, (y_front + y_back) / 2, zt), (0.05, abs(y_back - y_front), 0.05), 'MAT_Iron')
        mb.box((x, (y_front + y_back) / 2, z0 + 0.08), (0.03, abs(y_back - y_front), 0.03), 'MAT_Iron')
    n = int((x1 - x0) / 0.13)
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        mb.box((x, y_front, z0 + height / 2), (0.022, 0.022, height), 'MAT_Iron')
    m = int(abs(y_back - y_front) / 0.13)
    for x in (x0, x1):
        for i in range(1, m):
            y = y_front + (y_back - y_front) * i / m
            mb.box((x, y, z0 + height / 2), (0.022, 0.022, height), 'MAT_Iron')


def carpet(mb, x, y_rail, z_top, w=1.0, h=1.45, seed=0):
    rnd = random.Random(seed)
    nu, nv = 6, 10
    ph = rnd.random() * 6
    pts_grid = []
    for j in range(nv + 1):
        row = []
        for i in range(nu + 1):
            u = i / nu
            v = j / nv
            wave = math.sin(u * 7 + ph) * 0.02 + math.sin(v * 5 + ph) * 0.015
            row.append((x - w / 2 + u * w, y_rail - 0.035 - wave - v * 0.02, z_top - v * h))
        pts_grid.append(row)
    for j in range(nv):
        for i in range(nu):
            p = [pts_grid[j][i], pts_grid[j][i + 1], pts_grid[j + 1][i + 1], pts_grid[j + 1][i]]
            uv = [(i / nu, 1 - j / nv), ((i + 1) / nu, 1 - j / nv), ((i + 1) / nu, 1 - (j + 1) / nv), (i / nu, 1 - (j + 1) / nv)]
            mb.face(p, uv, 'MAT_Carpet', (0, -1, 0))
    # rayın üstünden içe kıvrılan kısa parça
    mb.box((x, y_rail + 0.05, z_top - 0.12), (w, 0.02, 0.25), 'MAT_Carpet')


def flower_box(mb, c, length=0.7, seed=0):
    rnd = random.Random(seed)
    x, y, z = c
    mb.box((x, y, z + 0.08), (length, 0.2, 0.16), 'MAT_Terracotta')
    for i in range(6):
        px = x - length / 2 + 0.08 + i * (length - 0.16) / 5
        mb.box((px, y + rnd.uniform(-0.04, 0.04), z + 0.22), (0.14, 0.12, rnd.uniform(0.12, 0.2)), 'MAT_Plant')
        if rnd.random() < 0.75:
            mb.box((px + rnd.uniform(-0.03, 0.03), y - 0.03, z + 0.33), (0.07, 0.07, 0.06), 'MAT_Flower')


def pot(mb, c, seed=0):
    rnd = random.Random(seed)
    x, y, z = c
    mb.cylinder((x, y, z + 0.13), 0.13, 0.26, 'MAT_Terracotta', seg=8, r2=0.16)
    mb.box((x, y, z + 0.38), (0.26, 0.26, 0.22), 'MAT_Plant')
    if rnd.random() < 0.6:
        mb.box((x + 0.05, y - 0.08, z + 0.5), (0.08, 0.08, 0.07), 'MAT_Flower')


def ac_unit(mb, wall, u, v, seed=0):
    # duvara bağlı klima dış ünitesi: gövde + fan ızgarası + braket
    local_box(mb, wall, u, v, 0.18, 0.82, 0.56, 0.3, 'MAT_AC')
    _, fn, n = WALLS[wall]
    c = Vector(fn(u - 0.1, v)) + Vector(n) * 0.335
    ax = 'Y' if abs(n[1]) > 0.5 else 'X'
    mb.cylinder(tuple(c), 0.2, 0.02, 'MAT_Dark', seg=12, axis=ax)
    local_box(mb, wall, u, v - 0.32, 0.18, 0.7, 0.04, 0.34, 'MAT_Metal')


def dish(mb, c, facing=(0, -1, 0.5)):
    # Çanak anten: yarım küre kabuk + kol + LNB + direk
    x, y, z = c
    f = Vector(facing).normalized()
    up = Vector((0, 0, 1))
    side = f.cross(up).normalized()
    up2 = side.cross(f).normalized()
    R, depth = 0.32, 0.12
    seg_r, seg_a = 4, 12
    center = Vector((x, y, z))

    def P(rr, a):
        off = side * math.cos(a) * rr + up2 * math.sin(a) * rr
        dz = depth * (rr / R) ** 2
        return center + off + f * dz

    for i in range(seg_r):
        r0, r1 = R * i / seg_r, R * (i + 1) / seg_r
        for k in range(seg_a):
            a0, a1 = 2 * math.pi * k / seg_a, 2 * math.pi * (k + 1) / seg_a
            pts = [P(r0, a0), P(r1, a0), P(r1, a1), P(r0, a1)] if i > 0 else [P(r1, a0), P(r1, a1), center]
            uv = [(0, 0), (1, 0), (1, 1), (0, 1)][:len(pts)]
            mb.face(pts, uv, 'MAT_AC', f)
            mb.face(list(reversed(pts)), uv, 'MAT_AC', -f)
    lnb = center + f * 0.35
    mb.box(tuple(lnb), (0.06, 0.06, 0.06), 'MAT_Dark')
    mid = (center + lnb) / 2 - up2 * 0.12
    mb.box(tuple(mid), (0.025, 0.025, 0.025), 'MAT_Dark')
    mb.cylinder((x, y, z - 0.25), 0.025, 0.5, 'MAT_Metal', seg=6)


def drain_pipe(mb, x, y):
    mb.cylinder((x, y, H / 2), 0.055, H, 'MAT_Metal', seg=8, caps=False)
    mb.box((x, y + (0.06 if y < 0 else -0.06), H * 0.5), (0.1, 0.06, 0.04), 'MAT_Metal')


def awning(mb, wall, u, v, w):
    # Kiremitli küçük saçak (pencere üstü)
    _, fn, n = WALLS[wall]
    for i in range(4):
        out = 0.12 + i * 0.13
        local_box(mb, wall, u, v - i * 0.06, out, w, 0.04, 0.14, 'MAT_Terracotta')


# ---------------------------------------------------------------- kat
FRONT_HOLES = [(-3.25, -1.95, 1.15, 2.6), (-0.6, 0.6, SLAB + 0.02, 2.55), (1.95, 3.25, 1.15, 2.6)]
BACK_HOLES = [(-3.0, -1.8, 1.15, 2.6), (-0.6, 0.6, 1.15, 2.6), (1.8, 3.0, 1.15, 2.6)]
SIDE_HOLES = [(-1.9, -0.9, 1.15, 2.6), (0.9, 1.9, 1.15, 2.6)]


def build_floor(variant, col):
    base = MB()
    props = MB()
    # Kat döşemesi (cepheden taşan kuşak)
    base.box((0, 0, SLAB / 2), (W + 0.24, D + 0.24, SLAB), 'MAT_SlabBand', uv_scale=0.5)
    # Tavan: asılı kat yukarıdan görülünce içi boş görünmesin
    base.box((0, 0, H - 0.03), (W, D, 0.06), 'MAT_Concrete', uv_scale=0.5)
    for wall, holes in (('front', FRONT_HOLES), ('back', BACK_HOLES), ('right', SIDE_HOLES), ('left', SIDE_HOLES)):
        wall_with_holes(base, wall, holes, uv_off={'front': 0, 'right': 8, 'back': 14, 'left': 22}[wall])
        for (u0, u1, v0, v1) in holes:
            is_door = wall == 'front' and abs(u0 + 0.6) < 0.01
            window(base, wall, u0, u1, v0, v1, door=is_door, pediment=(variant != 'C'))

    yb = -D / 2  # ön yüz
    # Balkon (ön orta)
    bx0, bx1, depth = -1.6, 1.6, 1.3
    if variant in ('A', 'B'):
        base.box((0, yb - depth / 2, SLAB - 0.08), (bx1 - bx0, depth, 0.16), 'MAT_SlabBand', uv_scale=0.5)
        railing(props if False else base, bx0, bx1, yb - depth, yb, SLAB)
        # çamaşır ipi direkleri + ip
        for x in (bx0 + 0.08, bx1 - 0.08):
            props.box((x, yb - depth + 0.08, SLAB + 1.1), (0.04, 0.04, 2.2), 'MAT_Metal')
        props.box((0, yb - depth + 0.08, SLAB + 2.18), (bx1 - bx0 - 0.16, 0.015, 0.015), 'MAT_Line')
    else:
        # Kapalı balkon: alüminyum doğramalı cam
        base.box((0, yb - depth / 2, SLAB - 0.08), (bx1 - bx0, depth, 0.16), 'MAT_SlabBand', uv_scale=0.5)
        base.box((0, yb - depth, SLAB + 0.45), (bx1 - bx0, 0.1, 0.9), 'MAT_Plaster')
        for x in (bx0, bx1):
            base.box((x, yb - depth / 2, SLAB + 0.45), (0.1, depth, 0.9), 'MAT_Plaster')
        gz0, gz1 = SLAB + 0.9, SLAB + 2.55
        base.face([(bx0, yb - depth + 0.02, gz0), (bx1, yb - depth + 0.02, gz0), (bx1, yb - depth + 0.02, gz1), (bx0, yb - depth + 0.02, gz1)],
                  [(0, 0), (1, 0), (1, 1), (0, 1)], 'MAT_Glass', (0, -1, 0))
        for i in range(5):
            x = bx0 + (bx1 - bx0) * i / 4
            base.box((x, yb - depth, (gz0 + gz1) / 2), (0.05, 0.05, gz1 - gz0), 'MAT_Frame')
        base.box((0, yb - depth, gz1), (bx1 - bx0 + 0.05, 0.06, 0.06), 'MAT_Frame')
        base.box((0, yb - depth / 2, gz1 + 0.05), (bx1 - bx0 + 0.1, depth + 0.05, 0.08), 'MAT_SlabBand')
        for x in (bx0, bx1):
            base.face([(x, yb - depth, gz0), (x, yb, gz0), (x, yb, gz1), (x, yb - depth, gz1)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'MAT_Glass', (math.copysign(1, x), 0, 0))

    rail_y = yb - depth
    if variant == 'A':
        carpet(props, -0.55, rail_y, SLAB + 0.95, seed=1)
        flower_box(props, (0.95, rail_y - 0.12, SLAB + 0.97), 0.8, seed=2)
        pot(props, (1.25, yb - 0.3, SLAB), seed=3)
        dish(props, (-1.35, rail_y + 0.25, SLAB + 1.5), facing=(-0.3, -1, 0.6))
        ac_unit(props, 'front', 2.6, 0.75)
        flower_box(props, (-2.6, yb - 0.18, 1.12 - 0.0), 0.9, seed=4)
    elif variant == 'B':
        flower_box(props, (-0.9, rail_y - 0.12, SLAB + 0.97), 0.8, seed=5)
        flower_box(props, (0.9, rail_y - 0.12, SLAB + 0.97), 0.8, seed=6)
        carpet(props, 0.5, rail_y, SLAB + 0.95, w=0.9, h=1.2, seed=7)
        ac_unit(props, 'front', -2.6, 0.75)
        awning(props, 'front', 2.6, 2.95, 1.6)
        flower_box(props, (2.6, yb - 0.18, 1.12), 0.9, seed=8)
        dish(props, (3.4, yb - 0.45, 2.2), facing=(0.2, -1, 0.6))
    else:  # C: kapalı balkon
        ac_unit(props, 'front', 2.6, 0.75)
        ac_unit(props, 'right', 1.4, 0.75)
        awning(props, 'front', -2.6, 2.95, 1.6)
        dish(props, (-3.4, yb - 0.45, 2.2), facing=(-0.2, -1, 0.6))
        flower_box(props, (-2.6, yb - 0.18, 1.12), 0.9, seed=9)
    drain_pipe(props, -W / 2 + 0.12, -D / 2 - 0.08)
    if variant != 'C':
        ac_unit(props, 'right', -1.4, 0.75)

    root = bpy.data.objects.new(f'FLOOR_{variant}', None)
    col.objects.link(root)
    b = base.build(f'FLOOR_{variant}_Base', col)
    p = props.build(f'FLOOR_{variant}_PROP', col)
    b.parent = root
    p.parent = root
    # Karakter ve çamaşır bağlantı noktaları
    slots = {
        'SLOT_L': (-2.6, yb, 1.85),
        'SLOT_R': (2.6, yb, 1.85),
        'LAUNDRY_L': (bx0 + 0.08, yb - depth + 0.08, SLAB + 2.18),
        'LAUNDRY_R': (bx1 - 0.08, yb - depth + 0.08, SLAB + 2.18),
    }
    if variant in ('A', 'B'):
        slots['SLOT_B'] = (0.0, yb - 0.7, SLAB)
    for name, loc in slots.items():
        e = bpy.data.objects.new(f'{name}_{variant}', None)
        e.empty_display_size = 0.2
        e.location = loc
        e.parent = root
        col.objects.link(e)
    return root


def build_roof(col):
    mb = MB()
    t = 0.18
    ph = 0.55
    mb.box((0, 0, 0.06), (W + 0.1, D + 0.1, 0.12), 'MAT_Concrete', uv_scale=0.5)
    mb.box((0, -D / 2 + t / 2, ph / 2), (W + 0.1, t, ph), 'MAT_Plaster')
    mb.box((0, D / 2 - t / 2, ph / 2), (W + 0.1, t, ph), 'MAT_Plaster')
    mb.box((-W / 2 + t / 2, 0, ph / 2), (t, D, ph), 'MAT_Plaster')
    mb.box((W / 2 - t / 2, 0, ph / 2), (t, D, ph), 'MAT_Plaster')
    for y in (-D / 2 + t / 2, D / 2 - t / 2):
        mb.box((0, y, ph + 0.03), (W + 0.16, t + 0.08, 0.06), 'MAT_Trim')
    for x in (-W / 2 + t / 2, W / 2 - t / 2):
        mb.box((x, 0, ph + 0.03), (t + 0.08, D, 0.06), 'MAT_Trim')
    # Merdiven kulesi / asansör çıkışı
    mb.box((2.2, 1.4, 1.1), (2.2, 2.2, 2.0), 'MAT_Plaster')
    mb.box((2.2, 1.4, 2.15), (2.4, 2.4, 0.1), 'MAT_Concrete')
    mb.box((2.2, 0.28, 0.95), (0.9, 0.04, 1.75), 'MAT_Metal')
    # Su deposu + güneş enerjisi paneli (Türk çatılarının vazgeçilmezi)
    for i, x in enumerate((-2.6, -0.6)):
        mb.box((x, -0.6, 0.55), (1.9, 1.1, 0.06), 'MAT_Solar')
        mb.box((x, -0.6, 0.48), (2.0, 1.2, 0.04), 'MAT_Metal')
        mb.cylinder((x, 0.25, 1.05), 0.28, 1.8, 'MAT_Tank', seg=12, axis='X')
        for dx in (-0.8, 0.8):
            mb.box((x + dx, -0.2, 0.3), (0.04, 1.4, 0.5), 'MAT_Metal')
    # Havalandırma, anten, çanaklar
    mb.box((-2.8, 2.0, 0.35), (0.5, 0.5, 0.5), 'MAT_Concrete')
    mb.box((-2.8, 2.0, 0.65), (0.6, 0.6, 0.08), 'MAT_Concrete')
    mb.cylinder((0.4, 2.3, 1.3), 0.025, 2.4, 'MAT_Metal', seg=6)
    for z in (1.9, 2.2, 2.45):
        mb.box((0.4, 2.3, z), (0.9, 0.03, 0.03), 'MAT_Metal')
    dish(mb, (3.3, -2.3, 0.9), facing=(0.2, -1, 0.7))
    dish(mb, (-3.4, 2.4, 0.9), facing=(-0.4, -1, 0.6))
    ob = mb.build('ROOFCAP', col)
    return ob


def main():
    # Temiz sahne
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for me in list(bpy.data.meshes):
        bpy.data.meshes.remove(me)
    col = bpy.data.collections.get('COL_Floors') or bpy.data.collections.new('COL_Floors')
    if col.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(col)
    roots = []
    for i, v in enumerate(('A', 'B', 'C')):
        r = build_floor(v, col)
        r.location = (i * 10 - 10, 0, 0)
        roots.append(r)
    roof = build_roof(col)
    roof.location = (20, 0, 0)
    tris = 0
    for ob in col.objects:
        if ob.type == 'MESH':
            tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)
    print('TRIS_TOTAL', tris)
    for ob in col.objects:
        if ob.type == 'MESH':
            print(ob.name, sum(len(p.vertices) - 2 for p in ob.data.polygons), [m.name for m in ob.data.materials])


def export(path):
    bpy.ops.object.select_all(action='DESELECT')
    col = bpy.data.collections['COL_Floors']
    for ob in col.objects:
        ob.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=path, export_format='GLB', use_selection=True, export_yup=True,
        export_apply=True, export_extras=False, export_cameras=False, export_lights=False,
        export_materials='EXPORT', export_image_format='AUTO',
    )
    print('EXPORTED', path)


main()
if globals().get('DO_EXPORT'):
    import os
    os.makedirs(OUT_DIR, exist_ok=True)
    export(OUT_DIR + '/floors.glb')
