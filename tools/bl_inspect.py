import bpy, sys, os
argv = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
for p in argv:
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p)
    print('FILE', os.path.basename(p))
    for o in bpy.data.objects:
        if o in before: continue
        info = ''
        if o.type=='MESH': info = 'tris %d mats %s' % (sum(len(q.vertices)-2 for q in o.data.polygons), [m.name for m in o.data.materials])
        if o.type=='ARMATURE': info = 'bones %d' % len(o.data.bones)
        print(' ', o.type, o.name, 'dims', tuple(round(d,2) for d in o.dimensions), info)
print('ACTIONS', len(bpy.data.actions)); print([a.name for a in bpy.data.actions])
for i in bpy.data.images: print('IMG', i.name, tuple(i.size))
