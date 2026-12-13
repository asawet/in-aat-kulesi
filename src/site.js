// Şantiye: toprak zemin, saç çit, malzeme yığınları, konteyner, bariyer, uzak ikinci vinç.
// Referans videodaki "yaşayan şantiye" hissi. Hepsi malzemeye göre birleştirilir (az çizim çağrısı).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { assets } from './assets.js';

// Şantiye bloğu (yollar arası): x −35.5..29.5, z −17.5..12.5
const X0 = -35.5;
const X1 = 29.5;
const Z0 = -17.5;
const Z1 = 12.5;

function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function box(w, h, d, x, y, z, ry = 0, uvScale = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (uvScale) {
    // Dünya ölçülü UV: doku büyüklüğü kutuya göre değişmesin
    const uv = g.attributes.uv;
    const n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const ax = Math.abs(n.getX(i));
      const ay = Math.abs(n.getY(i));
      const sx = ax > 0.5 ? d : w;
      const sy = ay > 0.5 ? d : h;
      uv.setXY(i, (uv.getX(i) * sx) / uvScale, (uv.getY(i) * sy) / uvScale);
    }
  }
  g.rotateY(ry);
  g.translate(x, y + h / 2, z);
  return g;
}

function corrugatedTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const x = c.getContext('2d');
  const grd = x.createLinearGradient(0, 0, 16, 0);
  grd.addColorStop(0, '#9aa3a6');
  grd.addColorStop(0.5, '#d2d7d8');
  grd.addColorStop(1, '#9aa3a6');
  x.fillStyle = grd;
  for (let i = 0; i < 256; i += 16) {
    x.save();
    x.translate(i, 0);
    x.fillRect(0, 0, 16, 256);
    x.restore();
  }
  // pas ve kir lekeleri
  for (let i = 0; i < 90; i++) {
    x.fillStyle = `rgba(${110 + Math.random() * 40},${70 + Math.random() * 20},40,${Math.random() * 0.18})`;
    const w = 4 + Math.random() * 30;
    x.fillRect(Math.random() * 256, 150 + Math.random() * 106, w, 4 + Math.random() * 60);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export function createSite(scene) {
  const rnd = mulberry(4242);
  const tex = assets.tex;
  const group = new THREE.Group();
  scene.add(group);

  // 1) Toprak zemin (tekerlek izli, çakıllı)
  const gw = X1 - X0;
  const gd = Z1 - Z0;
  const gGeo = new THREE.PlaneGeometry(gw, gd);
  gGeo.rotateX(-Math.PI / 2);
  const uv = gGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * gw) / 9, (uv.getY(i) * gd) / 9);
  gGeo.translate((X0 + X1) / 2, 0.02, (Z0 + Z1) / 2);
  const groundMat = new THREE.MeshStandardMaterial({
    color: tex.siteground ? 0xffffff : 0x7a6348,
    map: tex.siteground || null,
    normalMap: tex.siteground_n || null,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughness: 1,
  });
  const ground = new THREE.Mesh(gGeo, groundMat);
  ground.receiveShadow = true;
  group.add(ground);

  // 2) Saç çit: önde kamera tarafı açık bırakılır (z=Z1 kenarında yalnız uçlar)
  const fence = [];
  const posts = [];
  const H = 2.4;
  const run = (ax, az, bx, bz, skip) => {
    const len = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(len / 3));
    for (let i = 0; i < n; i++) {
      const t0 = i / n;
      const t1 = (i + 1) / n;
      const mx = ax + (bx - ax) * (t0 + t1) * 0.5;
      const mz = az + (bz - az) * (t0 + t1) * 0.5;
      if (skip && skip(mx, mz)) continue;
      const ry = Math.atan2(-(bz - az), bx - ax);
      fence.push(box(len / n - 0.04, H, 0.06, mx, 0, mz, ry, 2.5));
      posts.push(box(0.1, H + 0.1, 0.1, ax + (bx - ax) * t0, 0, az + (bz - az) * t0, ry));
    }
  };
  run(X0 + 0.4, Z0 + 0.4, X1 - 0.4, Z0 + 0.4);
  run(X0 + 0.4, Z0 + 0.4, X0 + 0.4, Z1 - 0.4);
  run(X1 - 0.4, Z0 + 0.4, X1 - 0.4, Z1 - 0.4);
  run(X0 + 0.4, Z1 - 0.4, X1 - 0.4, Z1 - 0.4, (x) => x > -24 && x < 18); // önü açık
  const corr = corrugatedTexture();
  const fenceMesh = new THREE.Mesh(
    mergeGeometries(fence),
    new THREE.MeshStandardMaterial({ map: corr, roughness: 0.6, metalness: 0.35, side: THREE.DoubleSide })
  );
  fenceMesh.castShadow = fenceMesh.receiveShadow = true;
  group.add(fenceMesh);

  // 3) Ahşap: paletler + kalas yığınları
  const wood = [];
  // 4) Tuğla paletleri
  const bricks = [];
  // 5) Çimento torbaları, kum, bariyer, konteyner, demir
  const bags = [];
  const orange = [];
  const white = [];
  const steel = [];
  const blue = [];

  const brickPallet = (x, z, ry) => {
    wood.push(box(1.2, 0.14, 1.0, x, 0, z, ry));
    bricks.push(box(1.1, 0.9, 0.95, x, 0.14, z, ry, 1.2));
  };
  [
    [-30, -12, 0.1],
    [-28.6, -12.2, 0.05],
    [-30.2, -10.4, -0.08],
    [-28.4, -10.6, 0.12],
    [22, -13, 0.2],
    [23.5, -12.6, 0.3],
  ].forEach(([x, z, r]) => brickPallet(x, z, r));

  // Çimento torbaları (palet üstünde istif)
  const bagStack = (x, z, ry) => {
    wood.push(box(1.2, 0.14, 1.0, x, 0, z, ry));
    for (let l = 0; l < 5; l++)
      for (let k = 0; k < 2; k++)
        bags.push(box(0.55, 0.16, 0.9, x - 0.28 + k * 0.56 + (rnd() - 0.5) * 0.05, 0.14 + l * 0.16, z, ry + (rnd() - 0.5) * 0.08));
  };
  bagStack(-25, -14, 0);
  bagStack(-23.6, -14.1, 0.06);
  bagStack(19, -15, -0.1);

  // Kalas yığını
  for (let i = 0; i < 9; i++) wood.push(box(4, 0.08, 0.22, 20 + (rnd() - 0.5) * 0.2, Math.floor(i / 3) * 0.09, -8 + (i % 3) * 0.25, 0.02));

  // Turuncu-beyaz bariyerler (ön açıklıkta)
  for (let i = 0; i < 6; i++) {
    const x = -22 + i * 1.6 + (i > 2 ? 22 : 0);
    if (x > 16) continue;
    orange.push(box(1.4, 0.18, 0.08, x, 0.75, 11.4, 0));
    white.push(box(1.4, 0.18, 0.08, x, 0.45, 11.4, 0));
    steel.push(box(0.06, 1.0, 0.5, x - 0.65, 0, 11.4, 0), box(0.06, 1.0, 0.5, x + 0.65, 0, 11.4, 0));
  }
  // Konileri basit kutu-silindir yerine dar kutu
  for (let i = 0; i < 7; i++) {
    const g = new THREE.ConeGeometry(0.22, 0.75, 10);
    g.translate(-14 + i * 4.5, 0.375, 10.2 + (i % 2) * 0.6);
    orange.push(g);
  }

  // Şantiye konteyneri (ofis) + seyyar tuvaletler
  const cont = box(6, 2.6, 2.4, 22.5, 0, 4.5, Math.PI / 2, 2.5);
  white.push(box(6.1, 0.12, 2.5, 22.5, 2.6, 4.5, Math.PI / 2));
  blue.push(box(1.2, 2.3, 1.2, 26, 0, -4, 0), box(1.2, 2.3, 1.2, 26, 0, -2.6, 0));

  // Demir (inşaat çeliği) demetleri
  for (let i = 0; i < 26; i++) {
    const g = new THREE.CylinderGeometry(0.02, 0.02, 6, 4);
    g.rotateZ(Math.PI / 2);
    g.rotateY(0.15);
    g.translate(-27 + (rnd() - 0.5) * 0.4, 0.1 + Math.floor(i / 9) * 0.05, -3 + (i % 9) * 0.06);
    steel.push(g);
  }

  const add = (geos, mat, shadow = true) => {
    if (!geos.length) return null;
    const m = new THREE.Mesh(mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g))), mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };
  add(wood, new THREE.MeshStandardMaterial({ color: 0x9c7b52, roughness: 0.95 }));
  add(
    bricks,
    new THREE.MeshStandardMaterial({ map: tex.brick || null, color: tex.brick ? 0xffffff : 0xa8553a, roughness: 0.9 })
  );
  add(bags, new THREE.MeshStandardMaterial({ color: 0xd9d0bd, roughness: 1 }));
  add(orange, new THREE.MeshStandardMaterial({ color: 0xff6a13, roughness: 0.6 }));
  add(white, new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.6 }));
  add(steel, new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 0.7, metalness: 0.6 }));
  add(blue, new THREE.MeshStandardMaterial({ color: 0x2f62a8, roughness: 0.5 }));
  add([cont], new THREE.MeshStandardMaterial({ map: corr, color: 0xe2e6e8, roughness: 0.55, metalness: 0.3 }));

  // Kum yığını
  const sandGeo = new THREE.SphereGeometry(3.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  sandGeo.scale(1, 0.45, 0.8);
  sandGeo.translate(-29, 0, 4);
  const sand = new THREE.Mesh(
    sandGeo,
    new THREE.MeshStandardMaterial({ map: tex.siteground || null, color: 0xd8b47c, roughness: 1 })
  );
  sand.castShadow = sand.receiveShadow = true;
  group.add(sand);

  return { group };
}

/** Uzaktaki ikinci kule vinç (silüet, sabit). */
export function createFarCrane(scene, x = -150, z = -170, h = 62, ry = 0.7) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xc99a2a, roughness: 0.7, metalness: 0.2 });
  const g = [];
  const S = 1.6;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const c = new THREE.BoxGeometry(0.18, h, 0.18);
    c.translate((sx * S) / 2, h / 2, (sz * S) / 2);
    g.push(c);
  }
  for (let y = 0; y < h; y += 2.2) {
    const a = new THREE.BoxGeometry(S, 0.1, 0.1);
    a.rotateZ(0.9);
    a.translate(0, y + 1.1, S / 2);
    g.push(a);
    const b = a.clone();
    b.translate(0, 0, -S);
    g.push(b);
  }
  const jib = new THREE.BoxGeometry(48, 1.2, 1.2);
  jib.translate(12, h + 0.6, 0);
  g.push(jib);
  const cw = new THREE.BoxGeometry(4, 2, 2);
  cw.translate(-10, h, 0);
  g.push(cw);
  const apex = new THREE.ConeGeometry(1, 6, 4);
  apex.translate(0, h + 4, 0);
  g.push(apex);
  const m = new THREE.Mesh(mergeGeometries(g.map((q) => (q.index ? q.toNonIndexed() : q))), mat);
  m.position.set(x, 0, z);
  m.rotation.y = ry;
  m.castShadow = false;
  scene.add(m);
  return m;
}
