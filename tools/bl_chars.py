# Blender arka plan betiği: Quaternius Universal Base Characters (CC0) ->
# dayı / teyze / genç GLB'leri. Giysiler gövde dokusuna UV alanında boyanır
# (bölge = yüzün baskın kemik grubu + konum). Saç/kaş/göz tek vertex-renkli
# malzemeye birleşir: karakter başına 2 çizim çağrısı.
# Kullanım: blender -b --factory-startup --python bl_chars.py -- <ubc_kök> <ual_glb> <çıkış_klasörü>
import bpy, sys, os, math
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:]
ROOT, UAL, OUT = argv[0], argv[1], argv[2]
BASE = os.path.join(ROOT, 'Base Characters', 'Godot - UE')
HAIR = os.path.join(ROOT, 'Hairstyles', 'Rigged to Head Bone', 'glTF (Godot -Unreal)')
TEX = 1024

def srgb(h):
    c = [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]
    return np.array(c, dtype=np.float32)

SPECS = {
    'dayi': dict(base='Male', hairs=[('Hair_Buzzed', 0x8c8a86), ('Hair_Beard', 0x6e6a66), ('Eyebrows_Regular', 0x55504c)],
                 top=('plaid', 0x7a2c25, 0x2f3d5c), sleeves='short', undershirt=0xeeeae0,
                 pants=0x4b4740, shoes=0x2a201a, skirt=False),
    'teyze': dict(base='Female', hairs=[('Eyebrows_Female', 0x3a2c22)],
                  top=('solid', 0x6c3b63, None), sleeves='long', undershirt=None,
                  pants=0x2c3550, shoes=0x2a2420, skirt=('floral', 0x2c3550, 0xc7a64a), scarf=('floral', 0xe2d6c2, 0x9a3b4a)),
    'genc': dict(base='Male', hairs=[('Hair_SimpleParted', 0x2a1d14), ('Eyebrows_Regular', 0x2a1d14)],
                 top=('solid', 0x3f5a46, None), sleeves='long', undershirt=None,
                 pants=0x34507a, shoes=0xe8e6e0, skirt=False),
}
EYE_COL = 0x1d1a18

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def imp(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    return [o for o in bpy.data.objects if o not in before]

def region_of(groups, pos, spec):
    """groups: {name: weight}. Döner: bölge kodu."""
    g = max(groups, key=groups.get) if groups else 'root'
    x, y, z = pos
    if g in ('Head',):
        if spec.get('scarf'):
            # yüz önde (y<0), göz seviyesinin altında ve ortada açık kalsın
            hb = spec['_head']  # (zmin, zmax, ymin)
            hz = (z - hb[0]) / max(hb[1] - hb[0], 1e-3)
            face = y < hb[2] + 0.07 and (x / 0.066) ** 2 + ((hz - 0.36) / 0.34) ** 2 < 1.0
            return 'skin' if face else 'scarf'
        return 'skin'
    if g == 'neck_01':
        return 'scarf' if spec.get('scarf') else ('skin' if spec['top'][0] == 'plaid' else 'top')
    if g.startswith(('hand', 'index', 'middle', 'pinky', 'ring', 'thumb')):
        return 'skin'
    if g.startswith('lowerarm'):
        return 'top' if spec['sleeves'] == 'long' else 'skin'
    if g.startswith(('upperarm', 'clavicle')):
        return 'top'
    if g.startswith('spine'):
        if spec['undershirt'] is not None and y < 0 and abs(x) < 0.04 and z > 1.30:
            return 'under'
        return 'top'
    if g == 'pelvis':
        return 'skirt' if spec['skirt'] else 'pants'
    if g.startswith(('thigh', 'calf')):
        return 'skirt' if spec['skirt'] else 'pants'
    if g.startswith(('foot', 'ball')):
        return 'shoes'
    return 'skin'

REG_ID = {'skin': 0, 'top': 1, 'under': 2, 'pants': 3, 'shoes': 4, 'skirt': 5, 'scarf': 6}

def pattern(kind, c1, c2, u, v):
    """u, v: piksel ızgarası (0..1). Döner: (H, W, 3) renk."""
    a, b = srgb(c1), srgb(c2) if c2 is not None else None
    if kind == 'solid':
        return np.broadcast_to(a, u.shape + (3,)).copy()
    if kind == 'plaid':
        s = 70.0
        h = (np.sin(u * s) > 0.55).astype(np.float32)
        w = (np.sin(v * s) > 0.55).astype(np.float32)
        thin = ((np.sin(u * s * 3.0 + 1.0) > 0.93) | (np.sin(v * s * 3.0 + 1.0) > 0.93)).astype(np.float32)
        m = np.clip(h * 0.5 + w * 0.5, 0, 1)[..., None]
        col = a * (1 - m) + b * m
        col = col * (1 - thin[..., None] * 0.35) + np.array([0.85, 0.82, 0.7], np.float32) * thin[..., None] * 0.35
        return col
    if kind == 'floral':
        s = 210.0
        d = np.sin(u * s) * np.sin(v * s * 1.13 + np.sin(u * 17.0))
        dots = (d > 0.8).astype(np.float32)[..., None]
        return a * (1 - dots) + b * dots
    return np.broadcast_to(a, u.shape + (3,)).copy()

def paint_body(body, spec):
    mat = body.data.materials[0]
    tex_node = next(n for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and 'Normal' not in n.image.name and 'Rough' not in n.image.name)
    img = tex_node.image
    img.scale(TEX, TEX)
    src = np.array(img.pixels[:], dtype=np.float32).reshape(TEX, TEX, 4)[..., :3]
    regmap = np.full((TEX, TEX), 255, np.uint8)

    me = body.data
    me.calc_loop_triangles()
    uvl = me.uv_layers.active.data
    gnames = {g.index: g.name for g in body.vertex_groups}
    vreg = {}
    for v in me.vertices:
        gw = {}
        for ge in v.groups:
            gw[gnames[ge.group]] = gw.get(gnames[ge.group], 0) + ge.weight
        vreg[v.index] = gw
    mw = body.matrix_world
    scarf_polys = set()
    hv = [mw @ v.co for v in me.vertices if vreg[v.index] and max(vreg[v.index], key=vreg[v.index].get) == 'Head']
    spec['_head'] = (min(v.z for v in hv), max(v.z for v in hv), min(v.y for v in hv))
    print('HEAD', spec['_head'], len(hv))
    for tri in me.loop_triangles:
        gw = {}
        for vi in tri.vertices:
            for k, w in vreg[vi].items():
                gw[k] = gw.get(k, 0) + w
        c = mw @ tri.center
        r = REG_ID[region_of(gw, (c.x, c.y, c.z), spec)]
        if r == REG_ID['scarf']:
            scarf_polys.add(tri.polygon_index)
        uv = np.array([uvl[li].uv[:] for li in tri.loops], np.float32) * TEX
        x0, y0 = np.floor(uv.min(0)).astype(int) - 1
        x1, y1 = np.ceil(uv.max(0)).astype(int) + 1
        x0, y0 = max(x0, 0), max(y0, 0)
        x1, y1 = min(x1, TEX - 1), min(y1, TEX - 1)
        if x1 < x0 or y1 < y0:
            continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        (ax, ay), (bx, by), (cx, cy) = uv
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-9:
            continue
        l1 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / den
        l2 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / den
        l3 = 1 - l1 - l2
        e = -0.02
        inside = (l1 >= e) & (l2 >= e) & (l3 >= e)
        sub = regmap[y0:y1 + 1, x0:x1 + 1]
        sub[inside] = r
    # Dikiş taşması: boş pikselleri komşudan doldur (3 geçiş)
    for _ in range(3):
        empty = regmap == 255
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            sh = np.roll(regmap, (dy, dx), (0, 1))
            fill = empty & (sh != 255)
            regmap[fill] = sh[fill]
            empty = regmap == 255
    print('REGIONS', dict(zip(*[a.tolist() for a in np.unique(regmap, return_counts=True)])))
    # Gölge/kıvrım: orijinal parlaklığın yerel değişimi
    lum = src @ np.array([0.3, 0.59, 0.11], np.float32)
    skin_ref = np.median(lum[regmap == 0]) if np.any(regmap == 0) else 0.5
    rel = lum / max(skin_ref, 1e-3)
    rel = np.where(rel < 0.55, 0.95, rel)  # koyu iç çamaşırı bölgeleri: düz
    shade = np.clip(rel, 0.72, 1.15)[..., None]
    ys, xs = np.mgrid[0:TEX, 0:TEX].astype(np.float32) / TEX
    out = src.copy()
    top_k, c1, c2 = spec['top']
    layers = {1: pattern(top_k, c1, c2, xs, ys), 3: pattern('solid', spec['pants'], None, xs, ys),
              4: pattern('solid', spec['shoes'], None, xs, ys)}
    if spec['undershirt'] is not None:
        layers[2] = pattern('solid', spec['undershirt'], None, xs, ys)
    if spec['skirt']:
        layers[5] = pattern(*spec['skirt'], xs, ys)
    if spec.get('scarf'):
        layers[6] = pattern(*spec['scarf'], xs, ys)
    for rid, col in layers.items():
        m = regmap == rid
        out[m] = (col * shade)[m]
    # ten tonunu biraz sıcak/Anadolu tonuna çek
    m = regmap == 0
    out[m] = out[m] * np.array([1.0, 0.93, 0.86], np.float32)
    px = np.concatenate([np.clip(out, 0, 1), np.ones((TEX, TEX, 1), np.float32)], -1)
    new = bpy.data.images.new(f'T_{body.name}_painted', TEX, TEX)
    new.pixels[:] = px.ravel()
    new.pack()
    tex_node.image = new
    # normal/roughness dokularını kaldır, sabit pürüzlülük
    bsdf = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    keep = (tex_node, bsdf)
    for n in list(mat.node_tree.nodes):
        if n not in keep and n.type != 'OUTPUT_MATERIAL':
            mat.node_tree.nodes.remove(n)
    mat.node_tree.links.new(tex_node.outputs['Color'], bsdf.inputs['Base Color'])
    # fazla UV/renk katmanlarını at (dosya boyutu)
    me = body.data
    while len(me.uv_layers) > 1:
        me.uv_layers.remove(me.uv_layers[-1])
    for ca in list(me.color_attributes):
        me.color_attributes.remove(ca)
    bsdf.inputs['Roughness'].default_value = 0.85
    bsdf.inputs['Metallic'].default_value = 0.0
    mat.name = 'M_Body'
    return scarf_polys

def scarf_shell(body, polys):
    """Yemeni: baş/boyun yüzlerinin dışa itilmiş kopyası (aynı malzeme, aynı doku)."""
    import bmesh
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = body
    body.select_set(True)
    me0 = body.data
    for v in me0.vertices:
        v.select = False
    for e in me0.edges:
        e.select = False
    for p in me0.polygons:
        p.select = p.index in polys
        if p.select:
            for vi in p.vertices:
                me0.vertices[vi].select = True
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_mode(type='FACE')
    bpy.ops.mesh.duplicate()
    bpy.ops.mesh.separate(type='SELECTED')
    bpy.ops.object.mode_set(mode='OBJECT')
    shell = next(o for o in bpy.context.selected_objects if o != body)
    me = shell.data
    for v in me.vertices:
        off = 0.022
        # glTF->Blender: arka = +Y; topuz hacmi için arka-üstte fazladan şişir
        if v.co.y > 0.02 and v.co.z > 1.62:
            off += 0.035 * min(1.0, (v.co.y - 0.02) / 0.08)
        v.co += v.normal * off
    bpy.ops.object.select_all(action='DESELECT')
    shell.select_set(True)
    body.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()

def flat_vcol(obj, hexcol):
    me = obj.data
    for ca in list(me.color_attributes):
        me.color_attributes.remove(ca)
    while len(me.uv_layers):
        me.uv_layers.remove(me.uv_layers[0])
    me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    ca = me.color_attributes[0]
    c = list(srgb(hexcol)) + [1.0]
    # Blender FLOAT_COLOR doğrusal saklar
    lin = [((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c[:3]] + [1.0]
    for d in ca.data:
        d.color = lin

def build(name, spec):
    clear()
    objs = imp(os.path.join(BASE, f"Superhero_{spec['base']}_FullBody.gltf"))
    arm = next(o for o in objs if o.type == 'ARMATURE')
    for o in objs:
        if o.type == 'MESH' and not o.vertex_groups:
            bpy.data.objects.remove(o)
    body = next(o for o in bpy.data.objects if o.type == 'MESH' and o.name.lower().startswith('superhero'))
    eyes = next(o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('Eyes'))
    old_brows = next((o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('Eyebrows')), None)
    if old_brows:
        bpy.data.objects.remove(old_brows)
    extras = [eyes]
    flat_vcol(eyes, EYE_COL)
    for hname, hcol in spec['hairs']:
        new = imp(os.path.join(HAIR, hname + '.gltf'))
        for o in new:
            if o.type == 'MESH' and o.vertex_groups:
                mw = o.matrix_world.copy()
                o.parent = arm
                o.matrix_world = mw
                for m in o.modifiers:
                    if m.type == 'ARMATURE':
                        m.object = arm
                flat_vcol(o, hcol)
                extras.append(o)
        for o in new:
            if o.name in bpy.data.objects and o not in extras:
                bpy.data.objects.remove(o)
    scarf_polys = paint_body(body, spec)
    if spec.get('scarf'):
        scarf_shell(body, scarf_polys)
    # ekstraları birleştir, tek vertex-renk malzemesi
    bpy.ops.object.select_all(action='DESELECT')
    for o in extras:
        o.select_set(True)
    bpy.context.view_layer.objects.active = extras[0]
    bpy.ops.object.join()
    ex = bpy.context.view_layer.objects.active
    ex.name = 'Detail'
    m = bpy.data.materials.new('M_Detail')
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    vc = nt.nodes.new('ShaderNodeVertexColor')
    vc.layer_name = ex.data.color_attributes[0].name
    nt.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.9
    ex.data.materials.clear()
    ex.data.materials.append(m)
    body.name = 'Body'
    tris = sum(len(p.vertices) - 2 for p in body.data.polygons) + sum(len(p.vertices) - 2 for p in ex.data.polygons)
    path = os.path.join(OUT, f'char_{name}.glb')
    kw = dict(filepath=path, export_format='GLB', export_animations=False, export_yup=True,
              export_image_format='JPEG', export_jpeg_quality=82)
    try:
        bpy.ops.export_scene.gltf(**kw, export_vertex_color='MATERIAL')
    except TypeError:
        bpy.ops.export_scene.gltf(**kw)
    print('CHAR', name, 'tris', tris, 'bytes', os.path.getsize(path))

KEEP = ['Idle_Loop', 'Idle_Talking_Loop', 'Walk_Loop', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop',
        'Dance_Loop', 'Hit_Chest', 'Crouch_Idle_Loop', 'Jump_Loop', 'Interact']

def anims():
    clear()
    objs = imp(UAL)
    for o in objs:
        if o.type == 'MESH':
            bpy.data.objects.remove(o)
    for a in list(bpy.data.actions):
        if a.name not in KEEP:
            bpy.data.actions.remove(a)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    arm.name = 'Armature'
    print('ACTIONS', [a.name for a in bpy.data.actions])
    path = os.path.join(OUT, 'char_anims.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True,
                              export_animation_mode='ACTIONS', export_force_sampling=True,
                              export_optimize_animation_size=True)
    print('ANIMS bytes', os.path.getsize(path))

only = argv[3] if len(argv) > 3 else None
for n, s in SPECS.items():
    if only in (None, n):
        build(n, s)
if only in (None, 'anims'):
    anims()
