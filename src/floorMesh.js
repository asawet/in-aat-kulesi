// Prosedürel (yer tutucu) apartman katı. Blender modelleri onaydan sonra bunun yerini alacak.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CFG } from './config.js';
import {
  facadeTexture,
  concreteTexture,
  shopTexture,
  awningTexture,
} from './textures.js';

const W = CFG.floorW;
const D = CFG.floorD;
const H = CFG.floorH;
const SLAB = 0.35;
const BODY_H = H - SLAB;

export const FACADE_COLORS = [
  '#e8c9a0', '#d9a7a0', '#b9cfa6', '#a9c4d8', '#e6dca6',
  '#d8b8d8', '#f0e4d0', '#c7b39a', '#e0b48a', '#b7d3c9',
];
const CLOTH_COLORS = [0xffffff, 0x8fc1e8, 0xe85d5d, 0xf2d15c, 0x7cc47c, 0xf3a1c4, 0x5a6fb5];
const CURTAIN_COLORS = [0xf2e6c9, 0xd94f4f, 0x8bb7d9, 0xf0c87a, 0xc9a2d9];

/** Pencere yuvaları: karakterin çıkacağı yerler (kat grubuna göre yerel). */
export const WINDOW_SLOTS = [
  { x: -2.6, y: SLAB + 0.58 * BODY_H, z: D / 2, kind: 'window' },
  { x: 2.6, y: SLAB + 0.58 * BODY_H, z: D / 2, kind: 'window' },
  { x: 0, y: SLAB + 0.15, z: D / 2 + 0.75, kind: 'balcony' },
];

// Paylaşılan geometri ve malzemeler
const shared = {};
function getShared() {
  if (shared.ready) return shared;
  shared.body = new THREE.BoxGeometry(W, BODY_H, D);
  shared.body.translate(0, SLAB + BODY_H / 2, 0);
  shared.slab = new THREE.BoxGeometry(W + 0.2, SLAB, D + 0.2);
  shared.slab.translate(0, SLAB / 2, 0);
  const conc = concreteTexture();
  shared.concreteMat = new THREE.MeshStandardMaterial({ map: conc, roughness: 0.95 });
  shared.roofMat = new THREE.MeshStandardMaterial({ color: 0x8d877c, roughness: 1 });

  // Balkon: döşeme + korkuluk tek geometride
  const parts = [];
  const bslab = new THREE.BoxGeometry(2.9, 0.15, 1.4);
  bslab.translate(0, SLAB + 0.05, D / 2 + 0.7);
  parts.push(bslab);
  const rail = new THREE.BoxGeometry(2.9, 0.07, 0.07);
  rail.translate(0, SLAB + 1.05, D / 2 + 1.38);
  parts.push(rail);
  for (const s of [-1, 1]) {
    const side = new THREE.BoxGeometry(0.07, 0.07, 1.4);
    side.translate(s * 1.42, SLAB + 1.05, D / 2 + 0.7);
    parts.push(side);
  }
  for (let i = 0; i <= 8; i++) {
    const b = new THREE.BoxGeometry(0.04, 0.9, 0.04);
    b.translate(-1.42 + i * (2.84 / 8), SLAB + 0.6, D / 2 + 1.38);
    parts.push(b);
  }
  for (const s of [-1, 1]) {
    const post = new THREE.BoxGeometry(0.05, 2.2, 0.05);
    post.translate(s * 1.38, SLAB + 1.15, D / 2 + 1.3);
    parts.push(post);
  }
  const line = new THREE.BoxGeometry(2.76, 0.02, 0.02);
  line.translate(0, SLAB + 2.2, D / 2 + 1.3);
  parts.push(line);
  shared.balcony = mergeGeometries(parts);
  shared.balconyMat = new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.8, metalness: 0.2 });

  // Saksı
  const pot = new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10);
  pot.translate(0, 0.15, 0);
  const plant = new THREE.IcosahedronGeometry(0.26, 0);
  plant.translate(0, 0.45, 0);
  shared.pot = pot;
  shared.plant = plant;
  shared.potMat = new THREE.MeshStandardMaterial({ color: 0xb5562f, roughness: 0.9 });
  shared.plantMat = new THREE.MeshStandardMaterial({ color: 0x3f8f3a, roughness: 0.9, flatShading: true });

  shared.clothMats = CLOTH_COLORS.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.9 })
  );
  shared.curtainMats = CURTAIN_COLORS.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.9 })
  );
  shared.ready = true;
  return shared;
}

const bodyMatCache = new Map();
function bodyMaterials(color) {
  if (bodyMatCache.has(color)) return bodyMatCache.get(color);
  const s = getShared();
  const front = facadeTexture(color, [0.175, 0.825], W / BODY_H, 'front');
  const back = facadeTexture(color, [0.175, 0.5, 0.825], W / BODY_H, 'back');
  const side = facadeTexture(color, [0.3, 0.7], D / BODY_H, 'side');
  const m = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.92 });
  // Ön yüzün ortasına balkon kapısı (koyu)
  const mats = [m(side), m(side), s.roofMat, s.roofMat, m(front), m(back)];
  bodyMatCache.set(color, mats);
  return mats;
}

function makeHangingPlane(w, h, mat) {
  const g = new THREE.PlaneGeometry(w, h, 4, 6);
  g.translate(0, -h / 2, 0);
  const mesh = new THREE.Mesh(g, mat);
  mesh.userData.base = Float32Array.from(g.attributes.position.array);
  mesh.userData.h = h;
  mesh.userData.phase = Math.random() * Math.PI * 2;
  mesh.castShadow = true;
  return mesh;
}

/**
 * Bir apartman katı üretir. Grubun orijini katın alt orta noktasıdır.
 * Döner: { group, cloths, curtains, pot }
 */
export function buildFloor(rng = Math.random) {
  const s = getShared();
  const color = FACADE_COLORS[Math.floor(rng() * FACADE_COLORS.length)];
  const group = new THREE.Group();

  const body = new THREE.Mesh(s.body, bodyMaterials(color));
  body.castShadow = body.receiveShadow = true;
  group.add(body);

  // Balkon kapısı
  const door = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x2a3b4c, roughness: 0.3, metalness: 0.3 })
  );
  door.position.set(0, SLAB + 1.0, D / 2 + 0.01);
  group.add(door);

  const slab = new THREE.Mesh(s.slab, s.concreteMat);
  slab.castShadow = slab.receiveShadow = true;
  group.add(slab);

  const balcony = new THREE.Mesh(s.balcony, s.balconyMat);
  balcony.castShadow = true;
  group.add(balcony);

  // Çamaşırlar
  const cloths = [];
  const nCloth = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < nCloth; i++) {
    const w = 0.45 + rng() * 0.35;
    const h = 0.5 + rng() * 0.5;
    const mat = s.clothMats[Math.floor(rng() * s.clothMats.length)];
    const c = makeHangingPlane(w, h, mat);
    c.position.set(-1.0 + i * (2.0 / Math.max(1, nCloth - 1)) * 0.95, SLAB + 2.19, D / 2 + 1.3);
    group.add(c);
    cloths.push(c);
  }

  // Perdeler (yan pencerelerin önünde, yarım)
  const curtains = [];
  for (const x of [-2.6, 2.6]) {
    const mat = s.curtainMats[Math.floor(rng() * s.curtainMats.length)];
    const c = makeHangingPlane(0.55, 1.15, mat);
    c.position.set(x + (x < 0 ? -0.35 : 0.35), SLAB + 0.58 * BODY_H + 0.62, D / 2 + 0.03);
    group.add(c);
    curtains.push(c);
  }

  // Saksı
  const pot = new THREE.Group();
  pot.add(new THREE.Mesh(s.pot, s.potMat), new THREE.Mesh(s.plant, s.plantMat));
  pot.position.set(1.05, SLAB + 0.12, D / 2 + 1.05);
  group.add(pot);

  return { group, cloths, curtains, pot, details: [balcony, door, pot, ...cloths, ...curtains] };
}

/** Zemin kat: bakkal. */
export function buildGroundFloor() {
  const s = getShared();
  const group = new THREE.Group();
  const shop = shopTexture();
  const side = facadeTexture('#d9cbb2', [0.5], D / BODY_H, 'gside');
  const m = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
  const body = new THREE.Mesh(s.body, [m(side), m(side), s.roofMat, s.roofMat, m(shop), m(side)]);
  body.castShadow = body.receiveShadow = true;
  group.add(body);
  const slab = new THREE.Mesh(s.slab, s.concreteMat);
  slab.receiveShadow = true;
  group.add(slab);
  // Tente
  const aw = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.75, 1.3),
    new THREE.MeshStandardMaterial({ map: awningTexture(), side: THREE.DoubleSide })
  );
  aw.position.set(-0.6, SLAB + 2.15, D / 2 + 0.6);
  aw.rotation.x = -Math.PI / 2 + 0.5;
  aw.castShadow = true;
  group.add(aw);
  return { group, cloths: [], curtains: [], pot: null, details: [] };
}

/** Çamaşır/perde dalgası. strength: rüzgâr + sarsıntı. */
export function animateHanging(mesh, t, strength) {
  const pos = mesh.geometry.attributes.position;
  const base = mesh.userData.base;
  const h = mesh.userData.h;
  const ph = mesh.userData.phase;
  for (let i = 0; i < pos.count; i++) {
    const bx = base[i * 3];
    const by = base[i * 3 + 1];
    const down = Math.min(1, -by / h); // üstte 0, altta 1
    const wave =
      Math.sin(t * 5 + bx * 4 + by * 3 + ph) * 0.6 + Math.sin(t * 9.3 + bx * 7 + ph) * 0.4;
    pos.array[i * 3 + 2] = base[i * 3 + 2] + wave * strength * down * 0.35;
    pos.array[i * 3] = bx + Math.sin(t * 3 + ph) * strength * down * 0.08;
  }
  pos.needsUpdate = true;
}
