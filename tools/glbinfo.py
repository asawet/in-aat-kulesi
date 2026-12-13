import json, struct, sys
for p in sys.argv[1:]:
    b = open(p, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    print(p.split('/')[-1], 'images', [(i.get('name'), i.get('mimeType')) for i in j.get('images', [])])
    for m in j.get('materials', []): print('  mat', m.get('name'), json.dumps(m.get('pbrMetallicRoughness', {}))[:200])
    for me in j.get('meshes', []): print('  mesh', me['name'], [list(p['attributes'].keys()) for p in me['primitives']])
    print('  anims', [a.get('name') for a in j.get('animations', [])], 'skins', len(j.get('skins', [])), 'nodes', len(j.get('nodes', [])))
