# Karakter GLB'lerini yan yana render eder (önizleme)
import bpy, sys, os, math
argv = sys.argv[sys.argv.index('--') + 1:]
out = argv[0]; files = argv[1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
for i, f in enumerate(files):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f)
    for o in bpy.data.objects:
        if o not in before and o.parent is None:
            o.location.x += (i - (len(files)-1)/2) * 1.1
sc = bpy.context.scene
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
cam.location = (0, -6.5, float(os.environ.get("CAMZ", 1.2))); cam.data.lens = float(os.environ.get("LENS", 50)); cam.rotation_euler = (math.radians(90), 0, 0)
sc.camera = cam
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.rotation_euler = (math.radians(50), 0, math.radians(30)); sun.data.energy = 3
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (0.5, 0.55, 0.6, 1); bg.inputs[1].default_value = 0.8
for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = e; break
    except TypeError: pass
sc.render.resolution_x = 900; sc.render.resolution_y = 700
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('RENDER', out)
