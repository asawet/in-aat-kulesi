# Blender arka plan betiği: Quaternius Nature FBX -> tek GLB (her model ayrı düğüm)
import bpy, sys, os
argv = sys.argv[sys.argv.index('--') + 1:]
src, out = argv[0], argv[1]
names = ['Bush_1','Bush_2','BushBerries_1','Flowers','Plant_1']  # ağaçlar Neon QA sonrası çıkarıldı (R4)
bpy.ops.wm.read_factory_settings(use_empty=True)
for n in names:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=os.path.join(src, n + '.fbx'))
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']
    for o in new:
        if o.type != 'MESH':
            for c in o.children: c.parent = None
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    o.name = n; o.data.name = n
    for x in new:
        if x.name in bpy.data.objects and x.type != 'MESH': bpy.data.objects.remove(x)
    bb = [o.matrix_world @ __import__('mathutils').Vector(c) for c in o.bound_box]
    zs=[v.z for v in bb]; xs=[v.x for v in bb]; ys=[v.y for v in bb]
    print('MODEL', n, 'h=%.2f w=%.2f d=%.2f zmin=%.2f' % (max(zs)-min(zs), max(xs)-min(xs), max(ys)-min(ys), min(zs)),
          'mats', [m.name for m in o.data.materials], 'tris', sum(len(p.vertices)-2 for p in o.data.polygons))
for i,o in enumerate(bpy.data.objects): o.location = (i*12, 0, 0)
for m in bpy.data.materials:
    b = next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'), None) if m.use_nodes else None
    print('MAT', m.name, tuple(round(c,3) for c in b.inputs['Base Color'].default_value) if b else None)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True)
print('OK', os.path.getsize(out))
