# Kenney Car Kit GLB'leri -> tek cars.glb (her araç tek mesh, ortak colormap)
import bpy, sys, os, mathutils
argv = sys.argv[sys.argv.index('--') + 1:]
src, out = argv[0], argv[1]
names = ['sedan','taxi','hatchback-sports','suv','delivery','truck','van','sedan-sports','suv-luxury','police','ambulance']
bpy.ops.wm.read_factory_settings(use_empty=True)
for i,n in enumerate(names):
    p = os.path.join(src, n + '.glb')
    if not os.path.exists(p): print('YOK', n); continue
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=p)
    new = [o for o in bpy.data.objects if o not in before]
    newnames = [o.name for o in new]
    meshes = [o for o in new if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:
        mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw; o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.name = n.replace('-', '_'); o.data.name = o.name
    for nm in newnames:
        x = bpy.data.objects.get(nm)
        if x is not None and x != o: bpy.data.objects.remove(x)
    bb = [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
    print('CAR', o.name, 'x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f' % (min(v.x for v in bb), max(v.x for v in bb), min(v.y for v in bb), max(v.y for v in bb), min(v.z for v in bb), max(v.z for v in bb)), 'tris', sum(len(p.vertices)-2 for p in o.data.polygons), [m.name for m in o.data.materials])
    o.location.x = i * 6
base = bpy.data.materials['colormap']
for o in bpy.data.objects:
    if o.type=='MESH':
        for i in range(len(o.data.materials)): o.data.materials[i] = base
for m in list(bpy.data.materials):
    if m != base and m.users == 0: bpy.data.materials.remove(m)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True)
print('OK', os.path.getsize(out))
