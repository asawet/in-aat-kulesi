// Kiremit çatılı, pastel cepheli sık Türk mahallesi. Tüm binalar 2 çizim çağrısında (gövde + çatı).
import * as THREE from 'three';
import { addWorldWeathering } from './weathering.js';
import { crownGeometry, leafMaterial } from './trees.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { assets } from './assets.js';

// Gerçek Anadolu apartman tonları: krem, bej, soluk aşı boyası, kirli beyaz, soluk mint/mavi (doygunluk düşük)
const PASTEL = ['#e4d9c0', '#d8c4a0', '#d3ad72', '#d1a08a', '#c9c6be', '#ebe4d4', '#e0bf9e', '#a9bfae', '#a9b7c2', '#c7906f', '#cfae63', '#dcd2bd'];

// ---------------------------------------------------------------- cephe dokusu (4 bölme × 1 kat)
function facadeCanvas() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d');
  const pl = assets.tex.plaster?.image;
  if (pl) {
    for (let x = 0; x < 1024; x += 256) g.drawImage(pl, 0, 0, pl.width, pl.height / 4, x, 0, 256, 256);
  } else {
    g.fillStyle = '#f1ede4';
    g.fillRect(0, 0, 1024, 256);
  }
  // kat arası kuşak
  g.fillStyle = 'rgba(0,0,0,0.10)';
  g.fillRect(0, 0, 1024, 14);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.fillRect(0, 14, 1024, 4);
  const rnd = mulberry(7);
  for (let b = 0; b < 4; b++) {
    const x0 = b * 256;
    const balcony = b === 1 || b === 2;
    const ww = balcony ? 92 : 104;
    const wh = balcony ? 170 : 122;
    const wx = x0 + 128 - ww / 2;
    const wy = balcony ? 62 : 70;
    // söve
    g.fillStyle = '#f7f4ee';
    g.fillRect(wx - 12, wy - 12, ww + 24, wh + 20);
    // cam (gökyüzü yansıması)
    const grd = g.createLinearGradient(wx, wy, wx + ww, wy + wh);
    grd.addColorStop(0, '#5b7f9e');
    grd.addColorStop(0.5, '#243548');
    grd.addColorStop(1, '#1a2633');
    g.fillStyle = grd;
    g.fillRect(wx, wy, ww, wh);
    // perde
    if (rnd() < 0.7) {
      g.fillStyle = ['#efe3c8', '#d9b3a3', '#c9d6e3', '#f1d79a'][Math.floor(rnd() * 4)];
      g.fillRect(wx + 4, wy + 4, ww * 0.3, wh - 8);
      g.fillRect(wx + ww * 0.72, wy + 4, ww * 0.26, wh - 8);
    }
    // kayıt
    g.fillStyle = '#f7f4ee';
    g.fillRect(wx + ww / 2 - 3, wy, 6, wh);
    if (!balcony) g.fillRect(wx, wy + wh * 0.7, ww, 5);
    if (balcony) {
      // balkon döşemesi + ferforje
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.fillRect(x0 + 40, 236, 176, 10);
      g.fillStyle = '#d8d3ca';
      g.fillRect(x0 + 36, 230, 184, 10);
      g.fillStyle = '#1c1c20';
      g.fillRect(x0 + 40, 160, 176, 6);
      for (let i = 0; i <= 22; i++) g.fillRect(x0 + 40 + i * 8, 160, 3, 72);
      // kilim ya da çamaşır
      if (rnd() < 0.5) {
        g.fillStyle = ['#a4302a', '#7c2a4a', '#2f4a7a'][Math.floor(rnd() * 3)];
        g.fillRect(x0 + 70 + rnd() * 60, 158, 40, 80);
        g.fillStyle = 'rgba(240,220,170,0.8)';
        g.fillRect(x0 + 80 + rnd() * 50, 180, 20, 6);
      } else {
        for (let i = 0; i < 5; i++) {
          g.fillStyle = ['#ffffff', '#d94141', '#3f7fd9', '#f2d15c', '#3fa65a'][i];
          g.fillRect(x0 + 60 + i * 28, 70, 20, 30);
        }
        g.fillStyle = '#ddd';
        g.fillRect(x0 + 50, 68, 160, 2);
      }
      // saksılar
      g.fillStyle = '#b5562f';
      g.fillRect(x0 + 180, 148, 30, 14);
      g.fillStyle = '#3f8f3a';
      g.beginPath();
      g.arc(x0 + 195, 144, 12, 0, Math.PI * 2);
      g.fill();
    } else {
      // denizlik + bazen klima
      g.fillStyle = '#efebe2';
      g.fillRect(wx - 16, wy + wh + 6, ww + 32, 9);
      if (rnd() < 0.5) {
        g.fillStyle = '#e9e9e6';
        g.fillRect(wx + ww - 10, wy + wh + 24, 62, 40);
        g.fillStyle = '#6f6f6f';
        g.beginPath();
        g.arc(wx + ww + 14, wy + wh + 44, 13, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  // genel kir
  const dirt = g.createLinearGradient(0, 0, 0, 256);
  dirt.addColorStop(0, 'rgba(60,40,20,0.10)');
  dirt.addColorStop(1, 'rgba(60,40,20,0)');
  g.fillStyle = dirt;
  g.fillRect(0, 0, 1024, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- geometri parçaları
function colorize(geo, color) {
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([color.r, color.g, color.b], i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

/** Cephe kutusu: UV'ler 12 m genişlik × 3 m kat yüksekliğine göre. */
function bodyGeo(x, z, w, d, h, color, rnd) {
  const g = new THREE.BoxGeometry(w, h, d);
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const uv = g.attributes.uv;
  const off = Math.floor(rnd() * 4) * 3;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i) + h / 2;
    const pz = pos.getZ(i);
    const nx = nor.getX(i);
    const nz = nor.getZ(i);
    let along = Math.abs(nx) > 0.5 ? pz * Math.sign(nx) : px * -Math.sign(nz || 1);
    if (Math.abs(nor.getY(i)) > 0.5) {
      uv.setXY(i, 0.02, 0.02); // çatı altı / taban: düz sıva köşesi
    } else {
      uv.setXY(i, (along + off) / 12, py / 3);
    }
  }
  g.translate(x, h / 2, z);
  return colorize(g, color);
}

/** Kırma çatı (4 eğimli yüz), kiremit UV'si dünya ölçeğinde. */
function hipRoofGeo(x, z, w, d, y0, rise, color) {
  const o = 0.45;
  const hw = w / 2 + o;
  const hd = d / 2 + o;
  const ridge = Math.max(0, hw - hd); // uzun kenar boyunca mahya
  const yb = y0 - 0.15;
  const yt = y0 + rise;
  const P = {
    a: [-hw, yb, -hd], b: [hw, yb, -hd], c: [hw, yb, hd], e: [-hw, yb, hd],
    r1: [-ridge, yt, 0], r2: [ridge, yt, 0],
  };
  const tris = [
    [P.a, P.b, P.r2], [P.a, P.r2, P.r1], // arka
    [P.c, P.e, P.r1], [P.c, P.r1, P.r2], // ön
    [P.b, P.c, P.r2], // sağ
    [P.e, P.a, P.r1], // sol
  ];
  const posArr = [];
  const uvArr = [];
  for (const t of tris) {
    const n = new THREE.Vector3()
      .subVectors(new THREE.Vector3(...t[1]), new THREE.Vector3(...t[0]))
      .cross(new THREE.Vector3().subVectors(new THREE.Vector3(...t[2]), new THREE.Vector3(...t[0])));
    const horiz = Math.abs(n.x) > Math.abs(n.z) ? 'z' : 'x';
    for (const p of t) {
      posArr.push(p[0] + x, p[1], p[2] + z);
      const slope = Math.hypot(horiz === 'x' ? p[2] : p[0], p[1] - yb);
      uvArr.push((horiz === 'x' ? p[0] : p[2]) / 3, slope / 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
  g.computeVertexNormals();
  // Saçak altı (alttan bakınca boşluk görünmesin)
  const eave = new THREE.PlaneGeometry(hw * 2, hd * 2);
  eave.rotateX(Math.PI / 2);
  eave.translate(x, yb, z);
  const eaveUv = eave.attributes.uv;
  for (let i = 0; i < eaveUv.count; i++) eaveUv.setXY(i, 0.01, 0.01);
  const merged = mergeGeometries([g, eave.toNonIndexed()]);
  return colorize(merged, color);
}

// ---------------------------------------------------------------- şehir
export function createCity(scene) {
  const rnd = mulberry(1975);
  const city = { cars: [] };

  // Zemin
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x9a9384, roughness: 1 });
  if (assets.tex.concrete) {
    const t = assets.tex.concrete.clone();
    t.needsUpdate = true;
    t.repeat.set(160, 160);
    groundMat.map = t;
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Yol ızgarası: x boyunca (z sabit) ve z boyunca (x sabit) caddeler
  const roadsZ = [-62, -22, 17, 56, 96];
  const roadsX = [-90, -40, 34, 84];
  const RW = 9;
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  if (assets.tex.asphalt) {
    asphaltMat.map = assets.tex.asphalt;
  } else asphaltMat.color.set(0x3b3d40);
  const roadGeos = [];
  const roadQuad = (cx, cz, sx, sz) => {
    const g = new THREE.PlaneGeometry(sx, sz);
    g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * sx) / 8, (uv.getY(i) * sz) / 8);
    g.translate(cx, 0.03, cz);
    roadGeos.push(g);
  };
  for (const z of roadsZ) roadQuad(0, z, 400, RW);
  for (const x of roadsX) roadQuad(x, 17, RW, 400);
  const roads = new THREE.Mesh(mergeGeometries(roadGeos), asphaltMat);
  roads.receiveShadow = true;
  scene.add(roads);

  // Şerit ve yaya geçidi çizgileri
  const lineGeos = [];
  for (const z of roadsZ) {
    for (let x = -196; x < 196; x += 6) {
      if (roadsX.some((rx) => Math.abs(rx - x) < RW)) continue;
      const g = new THREE.PlaneGeometry(2.4, 0.16);
      g.rotateX(-Math.PI / 2);
      g.translate(x, 0.05, z);
      lineGeos.push(g);
    }
  }
  for (const rx of roadsX) {
    for (const z of roadsZ) {
      for (let k = -3; k <= 3; k++) {
        const g = new THREE.PlaneGeometry(0.55, 3.2);
        g.rotateX(-Math.PI / 2);
        g.translate(rx + k * 1.1, 0.05, z + RW / 2 + 2.2);
        lineGeos.push(g);
      }
    }
  }
  const lines = new THREE.Mesh(mergeGeometries(lineGeos), new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.8 }));
  scene.add(lines);

  // Kaldırımlar (yolların iki yanı)
  const walkGeos = [];
  for (const z of roadsZ) {
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(400, 0.22, 2.6);
      g.translate(0, 0.11, z + s * (RW / 2 + 1.3));
      walkGeos.push(g);
    }
  }
  for (const x of roadsX) {
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(2.6, 0.22, 400);
      g.translate(x + s * (RW / 2 + 1.3), 0.1, 17);
      walkGeos.push(g);
    }
  }
  const walks = new THREE.Mesh(mergeGeometries(walkGeos), new THREE.MeshStandardMaterial({ color: 0xc9c1b2, roughness: 0.95 }));
  walks.receiveShadow = true;
  scene.add(walks);

  // Binalar: yol aralarındaki blokları doldur
  const bodies = [];
  const roofs = [];
  const roofColors = [new THREE.Color('#ffffff'), new THREE.Color('#f0d8cc'), new THREE.Color('#e8c4b0'), new THREE.Color('#d9b8a8')];
  const inSite = (x, z, w, d) =>
    (Math.abs(x) - w / 2 < 16 && z - d / 2 < 10 && z + d / 2 > -14 && x + w / 2 > -26) ||
    // Kameranın süzüldüğü koridor: önde park
    (z + d / 2 > 22 && z - d / 2 < 51 && x + w / 2 > -35 && x - w / 2 < 29);
  const xs = [-200, ...roadsX, 200];
  const zs = [-200, ...roadsZ, 200];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < zs.length - 1; j++) {
      const bx0 = xs[i] + RW / 2 + 3.2;
      const bx1 = xs[i + 1] - RW / 2 - 3.2;
      const bz0 = zs[j] + RW / 2 + 3.2;
      const bz1 = zs[j + 1] - RW / 2 - 3.2;
      // blok kenarlarına bitişik nizam binalar (iki sıra: yola bakan ön ve arka)
      for (const row of [0, 1]) {
        const depth = 9 + rnd() * 3;
        const zc = row === 0 ? bz1 - depth / 2 : bz0 + depth / 2;
        if (bz1 - bz0 < depth * 2 + 2 && row === 1) continue;
        let x = bx0;
        while (x < bx1 - 6) {
          const w = Math.min(bx1 - x, 9 + rnd() * 6);
          const cx = x + w / 2;
          const dist = Math.hypot(cx, zc);
          if (dist < 330 && !inSite(cx, zc, w, depth)) {
            const floors = 3 + Math.floor(rnd() * (dist < 90 ? 4 : 3));
            const h = floors * 3 + 0.6;
            const col = new THREE.Color(PASTEL[Math.floor(rnd() * PASTEL.length)]);
            bodies.push(bodyGeo(cx, zc, w - 0.3, depth, h, col, rnd));
            roofs.push(hipRoofGeo(cx, zc, w - 0.3, depth, h, 1.6 + rnd() * 0.8, roofColors[Math.floor(rnd() * roofColors.length)]));
          }
          x += w + (rnd() < 0.25 ? 2.5 : 0.1);
        }
      }
    }
  }
  const facadeMat = new THREE.MeshStandardMaterial({ map: facadeCanvas(), vertexColors: true, roughness: 0.9 });
  addWorldWeathering(facadeMat, 1.1, 3.0, 'city-facade-w');
  const bodyMesh = new THREE.Mesh(mergeGeometries(bodies.map((g) => g.toNonIndexed())), facadeMat);
  bodyMesh.castShadow = bodyMesh.receiveShadow = true;
  scene.add(bodyMesh);
  const roofMat = new THREE.MeshStandardMaterial({ map: assets.tex.rooftiles || null, color: assets.tex.rooftiles ? 0xffffff : 0xb5562f, vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  const roofMesh = new THREE.Mesh(mergeGeometries(roofs), roofMat);
  roofMesh.castShadow = roofMesh.receiveShadow = true;
  scene.add(roofMesh);
  city.buildingCount = bodies.length;

  // Park (kamera koridoru): çim, yürüyüş yolu, ağaçlar
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(56, 23), new THREE.MeshStandardMaterial({ color: 0x6f8f4a, roughness: 1 }));
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(-3, 0.04, 36.5);
  grass.receiveShadow = true;
  scene.add(grass);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 23), new THREE.MeshStandardMaterial({ color: 0xcfc6b4, roughness: 1 }));
  path.rotation.x = -Math.PI / 2;
  path.position.set(-3, 0.05, 36.5);
  scene.add(path);

  // Ağaçlar ve sokak lambaları (InstancedMesh)
  const treeSpots = [];
  for (let k = 0; k < 16; k++) treeSpots.push([-28 + (k % 8) * 7 + rnd() * 2, k < 8 ? 28 + rnd() * 3 : 44 + rnd() * 3]);
  const lampSpots = [];
  for (const z of roadsZ) {
    for (let x = -190; x < 190; x += 11) {
      if (roadsX.some((rx) => Math.abs(rx - x) < RW + 2)) continue;
      if (Math.abs(x) < 14 && Math.abs(z - 17) < 1) continue;
      for (const s of [-1, 1]) {
        const tz = z + s * (RW / 2 + 1.6);
        if (rnd() < 0.55) treeSpots.push([x + rnd() * 3, tz]);
        else if (rnd() < 0.5) lampSpots.push([x, tz, s]);
      }
    }
  }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.22, 2.6, 6), new THREE.MeshStandardMaterial({ color: 0x5a4330, roughness: 1 }), treeSpots.length);
  const crownGeo = crownGeometry(7);
  const crown = new THREE.InstancedMesh(crownGeo, leafMaterial(), treeSpots.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const tint = new THREE.Color();
  treeSpots.forEach(([x, z], i) => {
    const s = 0.8 + rnd() * 0.5;
    m4.compose(new THREE.Vector3(x, 1.3, z), q, sc.set(1, s, 1));
    trunk.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, 2.6 + 1.6 * s, z), q.setFromEuler(new THREE.Euler(0, rnd() * 3, 0)), sc.set(s, s * 0.9, s));
    crown.setMatrixAt(i, m4);
    crown.setColorAt(i, tint.setHSL(0.22 + rnd() * 0.08, 0.35 + rnd() * 0.2, 0.75 + rnd() * 0.25));
  });
  trunk.castShadow = crown.castShadow = true;
  scene.add(trunk, crown);

  const lampGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.06, 0.08, 5, 6).translate(0, 2.5, 0),
    new THREE.BoxGeometry(0.1, 0.1, 1.2).translate(0, 5, 0.5),
    new THREE.BoxGeometry(0.35, 0.12, 0.5).translate(0, 4.92, 1.05),
  ]);
  const lamps = new THREE.InstancedMesh(lampGeo, new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.5, metalness: 0.6 }), lampSpots.length);
  lampSpots.forEach(([x, z, s], i) => {
    m4.compose(new THREE.Vector3(x, 0, z), q.setFromEuler(new THREE.Euler(0, s > 0 ? Math.PI : 0, 0)), sc.set(1, 1, 1));
    lamps.setMatrixAt(i, m4);
  });
  scene.add(lamps);

  // Arabalar
  const carColors = [0xd94141, 0xf2f2f2, 0x2f5fa8, 0x333333, 0xe0c341, 0x5aa36b, 0xc0c4c8, 0x8a2f2f];
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1d2833, roughness: 0.1, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const wheelGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.25, 10).rotateX(Math.PI / 2);
  const bodyGeoCar = new THREE.BoxGeometry(4.1, 0.75, 1.8);
  const cabGeo = new THREE.BoxGeometry(2.1, 0.65, 1.62);
  const lanes = [];
  for (const z of roadsZ) lanes.push({ axis: 'x', c: z, dir: 1 }, { axis: 'x', c: z, dir: -1 });
  for (const x of roadsX) lanes.push({ axis: 'z', c: x, dir: 1 }, { axis: 'z', c: x, dir: -1 });
  for (let i = 0; i < 34; i++) {
    const lane = lanes[i % lanes.length];
    const car = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: carColors[i % carColors.length], roughness: 0.35, metalness: 0.4 });
    const b = new THREE.Mesh(bodyGeoCar, mat);
    b.position.y = 0.72;
    const cab = new THREE.Mesh(cabGeo, glassMat);
    cab.position.set(-0.2, 1.4, 0);
    b.castShadow = true;
    car.add(b, cab);
    for (const [wx, wz] of [[1.3, 0.85], [-1.3, 0.85], [1.3, -0.85], [-1.3, -0.85]]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.33, wz);
      car.add(w);
    }
    const off = lane.dir * 2.1;
    const along = -190 + rnd() * 380;
    if (lane.axis === 'x') {
      car.position.set(along, 0, lane.c + off);
      car.rotation.y = lane.dir > 0 ? 0 : Math.PI;
    } else {
      car.position.set(lane.c - off, 0, along);
      car.rotation.y = lane.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    }
    car.userData = { lane, v: 7 + rnd() * 7 };
    scene.add(car);
    city.cars.push(car);
  }

  city.update = (dt) => {
    for (const car of city.cars) {
      const { lane, v } = car.userData;
      const p = lane.axis === 'x' ? 'x' : 'z';
      car.position[p] += lane.dir * v * dt;
      if (car.position[p] > 200) car.position[p] = -200;
      if (car.position[p] < -200) car.position[p] = 200;
    }
  };
  return city;
}
