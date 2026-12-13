// Model ve doku yükleme. Oyun, assets hazır olmadan başlamaz.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

const BASE = import.meta.env.BASE_URL;

export const assets = {
  ready: false,
  floors: {}, // A, B, C → { node, slots }
  roof: null,
  tex: {},
  hdr: null, // CC0 gökyüzü (Poly Haven) → scene.environment
  nature: {}, // Quaternius ağaç/çalı: ad → Mesh (CC0)
  cars: {}, // Kenney Car Kit: ad → Mesh (CC0)
  chars: {}, // dayi/teyze/genc → gltf.scene (Quaternius UBC, CC0)
  clips: [], // Quaternius UAL animasyonları (CC0)
};

function loadGLB(loader, name) {
  return new Promise((res) => loader.load(`${BASE}models/${name}`, res, undefined, () => res(null)));
}

// Üst düzey düğümler (Mesh ya da çok malzemeli Group), ada göre
function meshesByName(gltf) {
  const out = {};
  if (!gltf) return out;
  for (const o of gltf.scene.children) out[o.name] = o;
  return out;
}

function loadTex(loader, name, repeat = true, srgb = true) {
  return new Promise((resolve) => {
    loader.load(
      `${BASE}textures/${name}`,
      (t) => {
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 8;
        resolve(t);
      },
      undefined,
      () => resolve(null) // doku yoksa oyun yine açılsın
    );
  });
}

export async function loadAssets(onProgress = () => {}) {
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_url, loaded, total) => onProgress(loaded / total);
  const tl = new THREE.TextureLoader(manager);
  const gl = new GLTFLoader(manager);

  const extra = Promise.all([
    loadTex(tl, 'concrete2.jpg'),
    loadTex(tl, 'concrete2_n.jpg', true, false),
    loadTex(tl, 'siteground.jpg'),
    loadTex(tl, 'siteground_n.jpg', true, false),
    loadTex(tl, 'panorama.webp', false),
    new Promise((res) => new HDRLoader(manager).load(`${BASE}textures/sky_1k.hdr`, res, undefined, () => res(null))),
    loadGLB(gl, 'nature.glb'),
    loadGLB(gl, 'cars.glb'),
    loadGLB(gl, 'char_dayi.glb'),
    loadGLB(gl, 'char_teyze.glb'),
    loadGLB(gl, 'char_genc.glb'),
    loadGLB(gl, 'char_anims.glb'),
  ]);
  const [plaster, brick, concrete, rooftiles, asphalt, kilim, gltf] = await Promise.all([
    loadTex(tl, 'plaster.jpg'),
    loadTex(tl, 'brick.jpg'),
    loadTex(tl, 'concrete.jpg'),
    loadTex(tl, 'rooftiles.jpg'),
    loadTex(tl, 'asphalt.jpg'),
    loadTex(tl, 'kilim1.jpg', false),
    new Promise((res, rej) => gl.load(`${BASE}models/floors.glb`, res, undefined, rej)),
  ]);
  Object.assign(assets.tex, { plaster, brick, concrete, rooftiles, asphalt, kilim });
  const [concrete2, concrete2_n, siteground, siteground_n, panorama, hdr, nature, cars, dayi, teyze, genc, anims] = await extra;
  Object.assign(assets.tex, { concrete2, concrete2_n, siteground, siteground_n, panorama });
  assets.hdr = hdr;
  assets.nature = meshesByName(nature);
  assets.cars = meshesByName(cars);
  for (const [k, g] of Object.entries({ dayi, teyze, genc })) if (g) assets.chars[k] = g.scene;
  assets.clips = anims ? anims.animations : [];

  const root = gltf.scene;
  for (const v of ['A', 'B', 'C']) {
    const node = root.getObjectByName(`FLOOR_${v}`);
    if (!node) continue;
    node.position.set(0, 0, 0);
    node.updateMatrixWorld(true);
    const slots = {};
    node.traverse((o) => {
      const m = /^(SLOT_[LRB]|LAUNDRY_[LR])_/.exec(o.name);
      if (m) slots[m[1]] = o.position.clone();
    });
    assets.floors[v] = { node, slots };
  }
  const roof = root.getObjectByName('ROOFCAP');
  if (roof) {
    roof.position.set(0, 0, 0);
    assets.roof = roof;
  }
  assets.ready = true;
  return assets;
}
