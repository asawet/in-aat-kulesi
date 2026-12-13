// Blender'dan gelen kat modellerini oyun nesnesine çevirir (malzeme atama, çamaşır, yuvalar).
import * as THREE from 'three';
import { assets } from './assets.js';
import { createFacadeMaterial } from './facadeMaterial.js';
import { buildFloor as buildProceduralFloor } from './floorMesh.js';
import { CFG } from './config.js';

// Referanstaki pastel palet
export const PALETTE = [
  '#d9b56b', '#d39a82', '#93bcae', '#e2c09c', '#9fb6c8',
  '#e6dab8', '#c98f86', '#adc29d', '#d8a57f', '#e8e1d2',
];
const CURTAINS = [0xf2e6c9, 0xd94f4f, 0x8bb7d9, 0xf0c87a, 0xc9a2d9, 0xffffff];
const FLOWERS = [0xe63e5c, 0xf2f2f2, 0xd94fbf, 0xf28c28, 0xe8d23a];
const CLOTHES = [0xffffff, 0x3f7fd9, 0xd94141, 0xf2d15c, 0x3fa65a, 0xf08a3c, 0x7a4fc9];

const shared = { mats: null, facade: new Map(), curtain: new Map(), flower: new Map() };

function sharedMats() {
  if (shared.mats) return shared.mats;
  const t = assets.tex;
  const concrete = t.concrete2 || t.concrete;
  shared.mats = {
    slab: new THREE.MeshStandardMaterial({ map: concrete, normalMap: t.concrete2_n || null, color: 0xd8d2c8, roughness: 0.95 }),
    concrete: new THREE.MeshStandardMaterial({ map: concrete, normalMap: t.concrete2_n || null, color: 0xb0aca4, roughness: 1 }),
    trim: new THREE.MeshStandardMaterial({ map: t.plaster, color: 0xf3efe6, roughness: 0.85 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1b2a38, roughness: 0.06, metalness: 0.6, envMapIntensity: 1.4 }),
    frame: new THREE.MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.4 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.5, metalness: 0.7 }),
    carpet: new THREE.MeshStandardMaterial({ map: t.kilim, roughness: 0.95, side: THREE.DoubleSide }),
    rawConcrete: null,
  };
  return shared.mats;
}

function facadeMat(color, damage, seed) {
  // Renk+hasar kademesine göre önbellek; seed kat başına küçük farklılık için yuvarlanır
  const key = `${color}|${damage.toFixed(2)}|${seed % 6}`;
  if (!shared.facade.has(key)) {
    shared.facade.set(
      key,
      createFacadeMaterial({
        map: assets.tex.plaster,
        brickMap: assets.tex.brick,
        color: new THREE.Color(color),
        damage,
        seed: seed % 6,
      })
    );
  }
  return shared.facade.get(key);
}

function tinted(cache, base, hex) {
  const k = `${base.uuid}|${hex}`;
  if (!cache.has(k)) {
    const m = base.clone();
    m.color = new THREE.Color(hex);
    cache.set(k, m);
  }
  return cache.get(k);
}

function makeCloth(w, h, mat) {
  const g = new THREE.PlaneGeometry(w, h, 4, 6);
  g.translate(0, -h / 2, 0);
  const mesh = new THREE.Mesh(g, mat);
  mesh.userData.owned = true; // kata özel geometri: kat atılınca serbest bırakılır
  mesh.userData.base = Float32Array.from(g.attributes.position.array);
  mesh.userData.h = h;
  mesh.userData.phase = Math.random() * Math.PI * 2;
  mesh.castShadow = true;
  return mesh;
}
const clothMats = CLOTHES.map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.9 }));

/**
 * quality: 1 (sıvasız beton) .. 5 (yeni boya, tüm donatılar). Döner: oyunun beklediği kat nesnesi.
 */
export function buildFloor(rng = Math.random, quality = 3, index = 0) {
  if (!assets.ready || !assets.floors.A) return buildProceduralFloor(rng);
  const keys = Object.keys(assets.floors);
  const variant = keys[Math.floor(rng() * keys.length)];
  const tpl = assets.floors[variant];
  const group = tpl.node.clone(true);
  group.position.set(0, 0, 0);
  const m = sharedMats();
  const color = quality <= 1 ? '#b9b5ad' : PALETTE[Math.floor(rng() * PALETTE.length)];
  const damage = quality <= 1 ? 0 : [0.75, 0.75, 0.55, 0.35, 0.12][quality - 1];
  const seed = Math.floor(rng() * 1000);
  const curtain = CURTAINS[Math.floor(rng() * CURTAINS.length)];
  const flower = FLOWERS[Math.floor(rng() * FLOWERS.length)];
  let propRoot = null;

  group.traverse((o) => {
    if (/_PROP$/.test(o.name)) propRoot = o;
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    const name = o.material?.name || '';
    switch (name) {
      case 'MAT_Plaster':
        o.material = quality <= 1 ? m.concrete : facadeMat(color, damage, seed);
        break;
      case 'MAT_SlabBand':
        o.material = m.slab;
        break;
      case 'MAT_Concrete':
        o.material = m.concrete;
        break;
      case 'MAT_Trim':
        o.material = quality <= 1 ? m.concrete : m.trim;
        break;
      case 'MAT_Glass':
        o.material = m.glass;
        o.castShadow = false;
        break;
      case 'MAT_Frame':
        o.material = m.frame;
        break;
      case 'MAT_Iron':
        o.material = m.iron;
        break;
      case 'MAT_Carpet':
        o.material = m.carpet;
        break;
      case 'MAT_Curtain':
        o.material = tinted(shared.curtain, o.material, curtain);
        o.castShadow = false;
        break;
      case 'MAT_Flower':
        o.material = tinted(shared.flower, o.material, flower);
        break;
      default:
        break;
    }
  });
  if (index > 0) group.add(stencilDecal(index));
  // Kademe 1'de donatı yok; kademe 2'de yarı yarıya
  const props = [];
  if (propRoot) propRoot.traverse((o) => o.isMesh && props.push(o));
  for (const p of props) {
    const n = p.material?.name || '';
    if (quality <= 1) p.visible = false;
    else if (quality === 2 && /Flower|Plant|Terracotta|Carpet/.test(n)) p.visible = false;
  }

  // Çamaşırlar (balkonlu varyantlar)
  const cloths = [];
  const s = tpl.slots;
  if (s.LAUNDRY_L && s.LAUNDRY_R && quality >= 2) {
    const n = 2 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const w = 0.4 + rng() * 0.25;
      const h = 0.45 + rng() * 0.45;
      const c = makeCloth(w, h, clothMats[Math.floor(rng() * clothMats.length)]);
      c.position.lerpVectors(s.LAUNDRY_L, s.LAUNDRY_R, t);
      c.position.y -= 0.01;
      group.add(c);
      cloths.push(c);
    }
  }

  // Karakter yuvaları
  const slots = [];
  if (s.SLOT_L) slots.push({ x: s.SLOT_L.x, y: s.SLOT_L.y, z: s.SLOT_L.z, kind: 'window' });
  if (s.SLOT_R) slots.push({ x: s.SLOT_R.x, y: s.SLOT_R.y, z: s.SLOT_R.z, kind: 'window' });
  if (s.SLOT_B) slots.push({ x: s.SLOT_B.x, y: s.SLOT_B.y, z: s.SLOT_B.z, kind: 'balcony' });

  return {
    group,
    cloths,
    curtains: [],
    pot: null,
    details: [...cloths],
    slots,
    variant,
    quality,
  };
}

/** Kulenin tepesinde duran çatı başlığı (su deposu, güneş paneli, anten). */
export function buildRoofCap() {
  if (!assets.roof) return null;
  const r = assets.roof.clone(true);
  const m = sharedMats();
  r.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    const n = o.material?.name || '';
    if (n === 'MAT_Plaster') o.material = facadeMat('#efe6d6', 0.2, 3);
    else if (n === 'MAT_Concrete') o.material = m.concrete;
    else if (n === 'MAT_Trim') o.material = m.trim;
  });
  r.position.y = CFG.floorH;
  return r;
}

/** Sahneden kalıcı olarak çıkan katın kendine ait geometrilerini serbest bırakır (paylaşılanlara dokunmaz). */
export function disposeFloor(f) {
  if (!f || !f.group) return;
  f.group.removeFromParent();
  f.group.traverse((o) => {
    if (o.isMesh && o.userData.owned) o.geometry.dispose();
  });
}

// Prefabrik panel kat numarası: yan duvara şablonla sprey boyanmış "K-07" (tek atlas dokusu, kat başına UV)
let stencilTex = null;
let stencilMat = null;
function stencilAtlas() {
  if (stencilTex) return stencilTex;
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 64; i++) {
    const cx = (i % 8) * 128 + 64;
    const cy = Math.floor(i / 8) * 128 + 64;
    g.font = 'bold 50px Impact, "Arial Black", sans-serif';
    g.fillStyle = 'rgba(28,26,24,0.85)';
    const txt = `K-${String(i + 1).padStart(2, '0')}`;
    g.fillText(txt, cx, cy);
    // sprey dağılması
    for (let k = 0; k < 60; k++) {
      g.fillStyle = `rgba(28,26,24,${Math.random() * 0.25})`;
      g.fillRect(cx - 55 + Math.random() * 110, cy - 28 + Math.random() * 56, 1.5, 1.5);
    }
    // şablon köprüleri (harflerde ince boşluk)
    g.fillStyle = 'rgba(0,0,0,0)';
    g.clearRect(cx - 60, cy - 2, 120, 3);
  }
  stencilTex = new THREE.CanvasTexture(c);
  stencilTex.colorSpace = THREE.SRGBColorSpace;
  stencilTex.anisotropy = 4;
  stencilMat = new THREE.MeshStandardMaterial({
    map: stencilTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    roughness: 0.95,
  });
  return stencilTex;
}

function stencilDecal(index) {
  stencilAtlas();
  const i = (index - 1) % 64;
  const g = new THREE.PlaneGeometry(1.3, 0.65);
  const u0 = (i % 8) / 8;
  const v0 = 1 - (Math.floor(i / 8) + 1) / 8;
  const uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) / 8, v0 + (uv.getY(k) * 0.5 + 0.25) / 8);
  const m = new THREE.Mesh(g, stencilMat);
  m.userData.owned = true;
  m.rotation.y = Math.PI / 2;
  m.position.set(CFG.floorW / 2 + 0.03, 0.55, CFG.floorD / 2 - 1.1);
  m.renderOrder = 1;
  return m;
}
