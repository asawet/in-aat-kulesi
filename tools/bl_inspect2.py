import bpy, sys, os
argv = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
for p in argv:
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p)
    print('FILE', os.path.basename(p))
    for o in bpy.data.objects:
        if o in before: continue
        print(' ', o.type, o.name, 'parent', o.parent.name if o.parent else None, o.parent_type, o.parent_bone, 'mods', [(m.type, getattr(m,'object',None) and m.object.name) for m in o.modifiers], 'loc', tuple(round(v,2) for v in o.matrix_world.translation))
        if o.type=='MESH': print('   groups', [g.name for g in o.vertex_groups][:70])
        if o.type=='ARMATURE': print('   bones', [b.name for b in o.data.bones])
