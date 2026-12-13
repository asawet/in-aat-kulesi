// Kiremit çatılı, pastel cepheli sık Türk mahallesi. Tüm binalar 2 çizim çağrısında (gövde + çatı).
import * as THREE from 'three';
import { addWorldWeathering } from './weathering.js';
import { crownGeometry, leafMaterial } from './trees.js';
import { bakeVertexColors, bakeTextured } from './props.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { assets } from './assets.js';

// Gerçek Anadolu apartman tonları: krem, bej, soluk aşı boyası, kirli beyaz, soluk mint/mavi (doygunluk düşük)
const PASTEL = ['#e4d9c0', '#d8c4a0', '#d3ad72', '#d1a08a', '#c9c6be', '#ebe4d4', '#e0bf9e', '#a9bfae', '#a9b7c2', '#c7906f', '#cfae63', '#dcd2bd'];

// ---------------------------------------------------------------- cephe dokusu (4 bölme × 1 kat)
function facadeCanvas() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 256;
  const g = c.getContext('2d');
  const pl = assets.tex.plaster?.image;
  if (pl) {
    for (let x = 0; x < 2048; x += 256) g.drawImage(pl, 0, (x / 256 % 4) * pl.height / 4, pl.width, pl.height / 4, x, 0, 256, 256);
  } else {
    g.fillStyle = '#f1ede4';
    g.fillRect(0, 0, 2048, 256);
  }
  // kat arası kuşak
  g.fillStyle = 'rgba(0,0,0,0.10)';
  g.fillRect(0, 0, 2048, 14);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.fillRect(0, 14, 2048, 4);
  const rnd = mulberry(7);
  for (let b = 0; b < 8; b++) {
    const x0 = b * 256;
    const balcony = [1, 2, 5, 6].includes(b) ? rnd() < 0.85 : rnd() < 0.15;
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
    // girinti gölgesi: üst lento ve sol söve camın üstüne gölge düşürür (güneş sol-üstten)
    const sh = g.createLinearGradient(0, wy, 0, wy + 26);
    sh.addColorStop(0, 'rgba(0,0,0,0.55)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.fillRect(wx, wy, ww, 26);
    g.fillStyle = 'rgba(0,0,0,0.3)';
    g.fillRect(wx, wy, 9, wh);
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
      const r = rnd();
      if (r < 0.2) {
        g.fillStyle = ['#8e3a30', '#6e3a4a', '#3a4a6a'][Math.floor(rnd() * 3)];
        g.fillRect(x0 + 70 + rnd() * 60, 158, 40, 80);
        g.fillStyle = 'rgba(240,220,170,0.8)';
        g.fillRect(x0 + 80 + rnd() * 50, 180, 20, 6);
      } else if (r < 0.55) {
        for (let i = 0; i < 5; i++) {
          g.fillStyle = ['#ffffff', '#d94141', '#3f7fd9', '#f2d15c', '#3fa65a'][i];
          g.fillRect(x0 + 60 + i * 28, 70, 20, 30);
        }
        g.fillStyle = '#ddd';
        g.fillRect(x0 + 50, 68, 160, 2);
      } else {
        // boş balkon: sandalye ve eşya gölgesi
        g.fillStyle = 'rgba(60,55,50,0.55)';
        g.fillRect(x0 + 60 + rnd() * 90, 196, 26, 34);
      }
      // saksılar
      if (rnd() < 0.6) {
        g.fillStyle = '#b5562f';
        g.fillRect(x0 + 180, 148, 30, 14);
        g.fillStyle = '#3f8f3a';
        g.beginPath();
        g.arc(x0 + 195, 144, 12, 0, Math.PI * 2);
        g.fill();
      }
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
  g.fillRect(0, 0, 2048, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- zemin kat dükkân bandı (4 bölme × 3 m)
const SHOPS = ['BAKKAL', 'BERBER', 'EMLAK', 'KASAP', 'FIRIN', 'TERZİ', 'ECZANE', 'NALBUR', 'KIRTASİYE', 'ÇAY OCAĞI', 'MANAV', 'TUHAFİYE'];
function shopCanvas() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d');
  const pl = assets.tex.plaster?.image;
  if (pl) for (let x = 0; x < 1024; x += 256) g.drawImage(pl, 0, pl.height / 2, pl.width, pl.height / 4, x, 0, 256, 256);
  else {
    g.fillStyle = '#e9e3d6';
    g.fillRect(0, 0, 1024, 256);
  }
  const rnd = mulberry(31);
  // taş subasman
  g.fillStyle = '#8f8a82';
  g.fillRect(0, 226, 1024, 30);
  g.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < 1024; x += 48) g.fillRect(x, 226, 2, 30);
  for (let b = 0; b < 4; b++) {
    const x0 = b * 256;
    const kind = Math.floor(rnd() * 3); // 0 vitrin, 1 kepenk, 2 apartman girişi
    if (kind === 2) {
      g.fillStyle = '#d9d3c7';
      g.fillRect(x0 + 78, 70, 100, 156);
      g.fillStyle = '#5a4634';
      g.fillRect(x0 + 90, 82, 76, 144);
      g.fillStyle = 'rgba(150,180,200,0.65)';
      g.fillRect(x0 + 98, 92, 24, 70);
      g.fillRect(x0 + 134, 92, 24, 70);
      g.fillStyle = '#b8b0a2';
      g.fillRect(x0 + 70, 222, 116, 6);
      continue;
    }
    // tabela
    const signCol = ['#2c5e8f', '#8a2f2a', '#2f6b45', '#c89b2e', '#4d4d52'][Math.floor(rnd() * 5)];
    g.fillStyle = signCol;
    g.fillRect(x0 + 12, 22, 232, 38);
    g.fillStyle = '#f4efe4';
    g.font = 'bold 26px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(SHOPS[Math.floor(rnd() * SHOPS.length)], x0 + 128, 42);
    if (kind === 0) {
      // vitrin camı + yansıma + ürünler
      const grd = g.createLinearGradient(x0, 70, x0 + 240, 226);
      grd.addColorStop(0, '#6d8aa3');
      grd.addColorStop(0.45, '#22303d');
      grd.addColorStop(1, '#141b22');
      g.fillStyle = grd;
      g.fillRect(x0 + 16, 76, 224, 150);
      for (let i = 0; i < 9; i++) {
        g.fillStyle = `hsl(${rnd() * 360},45%,${35 + rnd() * 25}%)`;
        g.fillRect(x0 + 24 + i * 24, 170 + rnd() * 20, 16, 50);
      }
      g.fillStyle = '#3a3c40';
      g.fillRect(x0 + 16, 76, 224, 6);
      g.fillRect(x0 + 126, 76, 4, 150);
      // tente
      const aw = ['#b8372f', '#2f6a9a', '#3d7a3f', '#c2862c'][Math.floor(rnd() * 4)];
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 2 ? '#efe9dc' : aw;
        g.fillRect(x0 + 10 + i * 20, 60, 20, 18);
      }
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x0 + 10, 78, 240, 8);
    } else {
      // kepenk (yarı ya da tam kapalı)
      const down = 0.55 + rnd() * 0.45;
      g.fillStyle = '#20262d';
      g.fillRect(x0 + 16, 70, 224, 156);
      const hh = 156 * down;
      for (let y = 0; y < hh; y += 6) {
        g.fillStyle = y % 12 ? '#a9adb0' : '#8d9195';
        g.fillRect(x0 + 16, 70 + y, 224, 6);
      }
      g.fillStyle = 'rgba(90,60,40,0.25)';
      g.fillRect(x0 + 16, 70 + hh - 30, 224, 30);
    }
  }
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

/** Cephe kutusu: UV'ler 12 m genişlik × 3 m kat yüksekliğine göre. y0: kutunun tabanı. */
function bodyGeo(x, z, w, d, h, color, rnd, y0 = 0, storey = 3, vOff = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const uv = g.attributes.uv;
  const off = Math.floor(rnd() * 8) * 3;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i) + h / 2 + y0;
    const pz = pos.getZ(i);
    const nx = nor.getX(i);
    const nz = nor.getZ(i);
    let along = Math.abs(nx) > 0.5 ? pz * Math.sign(nx) : px * -Math.sign(nz || 1);
    if (Math.abs(nor.getY(i)) > 0.5) {
      uv.setXY(i, 0.02, 0.02); // çatı altı / taban: düz sıva köşesi
    } else {
      uv.setXY(i, (along + off) / (storey === 3 ? 24 : 12), (py + vOff) / storey);
    }
  }
  g.translate(x, h / 2 + y0, z);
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
  const walks = new THREE.Mesh(mergeGeometries(walkGeos), new THREE.MeshStandardMaterial({ color: 0xa9a194, roughness: 0.95 }));
  walks.receiveShadow = true;
  scene.add(walks);

  // Binalar: yol aralarındaki blokları doldur
  const bodies = [];
  const roofSpots = [];
  const interiors = [];
  const shops = [];
  const roofs = [];
  const roofColors = [new THREE.Color('#e6d2c6'), new THREE.Color('#d6bcae'), new THREE.Color('#c9aa9a'), new THREE.Color('#b9a092'), new THREE.Color('#a89a92')]; // eskimiş kiremit tonları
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
      // Blok içi (arka bahçeler/avlular): ağaçla doldurulacak
      if (bz1 - bz0 > 26) interiors.push({ x0: bx0 + 1, x1: bx1 - 1, z0: bz0 + 12.5, z1: bz1 - 12.5 });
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
            // Yola bakan zemin kat çoğunlukla dükkân: ayrı doku bandı
            if (rnd() < 0.8) {
              shops.push(bodyGeo(cx, zc, w - 0.3, depth, 3.6, col.clone().lerp(new THREE.Color('#ffffff'), 0.3), rnd, 0, 3.6));
              bodies.push(bodyGeo(cx, zc, w - 0.3, depth, h - 3.6, col, rnd, 3.6, 3, -0.6));
            } else bodies.push(bodyGeo(cx, zc, w - 0.3, depth, h, col, rnd));
            const rise = 1.6 + rnd() * 0.8;
            roofs.push(hipRoofGeo(cx, zc, w - 0.3, depth, h, rise, roofColors[Math.floor(rnd() * roofColors.length)]));
            roofSpots.push({ cx, zc, w: w - 0.3, d: depth, h, rise, dist });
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
  if (shops.length) {
    const shopMat = new THREE.MeshStandardMaterial({ map: shopCanvas(), vertexColors: true, roughness: 0.85 });
    addWorldWeathering(shopMat, 1.0, 3.6, 'city-shop-w');
    const shopMesh = new THREE.Mesh(mergeGeometries(shops.map((g) => g.toNonIndexed())), shopMat);
    shopMesh.castShadow = shopMesh.receiveShadow = true;
    scene.add(shopMesh);
  }
  const roofMat = new THREE.MeshStandardMaterial({ map: assets.tex.rooftiles || null, color: assets.tex.rooftiles ? 0xffffff : 0xb5562f, vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  const roofMesh = new THREE.Mesh(mergeGeometries(roofs), roofMat);
  roofMesh.castShadow = roofMesh.receiveShadow = true;
  scene.add(roofMesh);
  city.buildingCount = bodies.length;
  addRoofClutter(scene, roofSpots, rnd);
  addOuterTown(scene, rnd);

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
  // Avlu zemini: çimenli-topraklı (toprak dokusu yeşile boyanır)
  const yardGeos = [];
  for (const r of interiors) {
    if (Math.hypot((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2) > 320) continue;
    const w = r.x1 - r.x0;
    const d = r.z1 - r.z0;
    const g = new THREE.PlaneGeometry(w, d);
    g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 10, (uv.getY(i) * d) / 10);
    g.translate((r.x0 + r.x1) / 2, 0.025, (r.z0 + r.z1) / 2);
    if (!inSite((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, w, d)) yardGeos.push(g);
  }
  if (yardGeos.length) {
    const yard = new THREE.Mesh(
      mergeGeometries(yardGeos),
      new THREE.MeshStandardMaterial({ map: assets.tex.siteground || null, color: 0x8f9f62, roughness: 1 })
    );
    yard.receiveShadow = true;
    scene.add(yard);
  }
  for (const r of interiors) {
    const area = (r.x1 - r.x0) * (r.z1 - r.z0);
    const n = Math.floor(area / 55);
    for (let k = 0; k < n; k++) {
      const x = r.x0 + rnd() * (r.x1 - r.x0);
      const z = r.z0 + rnd() * (r.z1 - r.z0);
      if (Math.hypot(x, z) > 300) continue;
      if (inSite(x, z, 4, 4)) continue;
      treeSpots.push([x, z]);
    }
  }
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
  // Yakın ağaçlar: Quaternius Nature (CC0) modelleri; uzaktakiler hafif yaprak kartları
  const natureKeys = USE_MODEL_TREES ? NATURE_TREES.filter((k) => assets.nature[k]) : [];
  const NEAR = 120;
  const useModel = ([x, z]) => Math.hypot(x, z) <= NEAR && !(z > 24 && z < 52 && x > -36 && x < 30);
  const nearSpots = natureKeys.length ? treeSpots.filter(useModel) : [];
  const farSpots = natureKeys.length ? treeSpots.filter((sp) => !useModel(sp)) : treeSpots;
  if (nearSpots.length) addNatureTrees(scene, nearSpots, natureKeys, rnd);
  addParkPlants(scene, rnd);
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.22, 2.6, 6), new THREE.MeshStandardMaterial({ color: 0x5a4330, roughness: 1 }), farSpots.length);
  const crownGeo = crownGeometry(7);
  const crown = new THREE.InstancedMesh(crownGeo, leafMaterial(), farSpots.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const tint = new THREE.Color();
  farSpots.forEach(([x, z], i) => {
    const s = 0.8 + rnd() * 0.5;
    m4.compose(new THREE.Vector3(x, 1.3, z), q, sc.set(1, s, 1));
    trunk.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, 2.6 + 1.6 * s, z), q.setFromEuler(new THREE.Euler(0, rnd() * 3, 0)), sc.set(s, s * 0.9, s));
    crown.setMatrixAt(i, m4);
    crown.setColorAt(i, tint.setHSL(0.22 + rnd() * 0.08, 0.35 + rnd() * 0.2, 0.75 + rnd() * 0.25));
  });
  trunk.castShadow = crown.castShadow = true;
  scene.add(trunk, crown);
  city.treeCount = { near: nearSpots.length, far: farSpots.length };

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

  // Arabalar: Kenney Car Kit (CC0), tür başına tek InstancedMesh
  const carKeys = CAR_TYPES.filter((k) => assets.cars[k]);
  if (carKeys.length) Object.assign(city, createTraffic(scene, carKeys, roadsX, roadsZ, RW, rnd));
  else city.update = () => {};
  return city;
}

// Çatı kalabalığı: güneş enerjili su ısıtıcısı (kollektör + tank), uydu çanağı, baca. Türk çatılarının imzası.
function addRoofClutter(scene, spots, rnd) {
  const heaters = [];
  const dishes = [];
  const chimneys = [];
  for (const s of spots) {
    if (s.dist > 260) continue; // uzakta görünmez, üçgen harcama
    const hd = s.d / 2 + 0.45;
    const yb = s.h - 0.15;
    const tilt = Math.atan2(s.rise, hd);
    const n = rnd() < 0.75 ? 1 + Math.floor(rnd() * Math.min(3, s.w / 4)) : 0;
    for (let i = 0; i < n; i++) {
      const f = 0.35 + rnd() * 0.25;
      heaters.push({
        x: s.cx - s.w / 2 + 1.5 + rnd() * (s.w - 3),
        y: yb + s.rise * (1 - f),
        z: s.zc + hd * f,
        tilt,
      });
    }
    if (rnd() < 0.6) dishes.push({ x: s.cx + (rnd() - 0.5) * s.w * 0.6, y: yb + s.rise * 0.55, z: s.zc - hd * 0.45, r: rnd() * 6 });
    if (rnd() < 0.5) chimneys.push({ x: s.cx + (rnd() - 0.5) * s.w * 0.4, y: yb + s.rise * 0.7, z: s.zc + (rnd() - 0.5) * 2 });
  }
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const one = new THREE.Vector3(1, 1, 1);
  const p = new THREE.Vector3();

  // Kollektör paneli (koyu cam) — eğime paralel; tank (beyaz) panelin üst kenarında yatay
  const panelGeo = new THREE.BoxGeometry(2.0, 0.08, 1.3);
  panelGeo.translate(0, 0.12, 0);
  const tankGeo = new THREE.CylinderGeometry(0.28, 0.28, 2.0, 12);
  tankGeo.rotateZ(Math.PI / 2);
  tankGeo.translate(0, 0.55, -0.75);
  const panels = new THREE.InstancedMesh(
    panelGeo,
    new THREE.MeshStandardMaterial({ color: 0x1d2a3a, roughness: 0.15, metalness: 0.7 }),
    heaters.length
  );
  const tanks = new THREE.InstancedMesh(
    tankGeo,
    new THREE.MeshStandardMaterial({ color: 0xe9ebec, roughness: 0.35, metalness: 0.6 }),
    heaters.length
  );
  heaters.forEach((h, i) => {
    q.setFromEuler(e.set(h.tilt, 0, 0));
    m4.compose(p.set(h.x, h.y, h.z), q, one);
    panels.setMatrixAt(i, m4);
    // Tank eğime değil yere paralel durur
    m4.compose(p.set(h.x, h.y + 0.1, h.z), new THREE.Quaternion(), one);
    tanks.setMatrixAt(i, m4);
  });

  const dishGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.35, 0.05, 0.12, 14).rotateX(-1.1).translate(0, 0.75, 0),
    new THREE.CylinderGeometry(0.02, 0.02, 0.8, 4).translate(0, 0.4, 0),
  ]);
  const dishMesh = new THREE.InstancedMesh(dishGeo, new THREE.MeshStandardMaterial({ color: 0xdedcd6, roughness: 0.5 }), dishes.length);
  dishes.forEach((d, i) => {
    m4.compose(p.set(d.x, d.y, d.z), q.setFromEuler(e.set(0, d.r, 0)), one);
    dishMesh.setMatrixAt(i, m4);
  });

  const chimGeo = new THREE.BoxGeometry(0.6, 1.6, 0.6);
  chimGeo.translate(0, 0.8, 0);
  const chimMesh = new THREE.InstancedMesh(chimGeo, new THREE.MeshStandardMaterial({ color: 0x9c8a78, roughness: 1 }), chimneys.length);
  chimneys.forEach((c, i) => {
    m4.compose(p.set(c.x, c.y, c.z), new THREE.Quaternion(), one);
    chimMesh.setMatrixAt(i, m4);
  });

  for (const m of [panels, tanks, dishMesh, chimMesh]) {
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  }
}

// Kuşbakışı kasaba dokusu: uzak zeminde çatı, sokak ve ağaç lekeleri (yükseklerden boş zemin görünmesin)
function aerialTownTexture() {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#a59a88';
  g.fillRect(0, 0, S, S);
  // sokaklar
  g.fillStyle = '#6f6d69';
  for (let i = 0; i < 6; i++) {
    const p = (i / 6) * S + (Math.random() - 0.5) * 30;
    g.fillRect(p, 0, 10, S);
    g.fillRect(0, p, S, 10);
  }
  const roofs = ['#b8603d', '#c56f45', '#a9543a', '#cf8458', '#9e4e36', '#8d8a85'];
  for (let i = 0; i < 1400; i++) {
    const w = 14 + Math.random() * 22;
    const h = 10 + Math.random() * 16;
    const x = Math.random() * S;
    const y = Math.random() * S;
    if ((x % (S / 6)) < 18 || (y % (S / 6)) < 18) continue;
    g.fillStyle = roofs[Math.floor(Math.random() * roofs.length)];
    g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(x + w, y + 2, 3, h); // gölge
    g.fillStyle = 'rgba(255,240,220,0.18)';
    g.fillRect(x, y, w, h / 2); // ışık alan yüz
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `hsl(${85 + Math.random() * 25},${30 + Math.random() * 20}%,${22 + Math.random() * 12}%)`;
    g.beginPath();
    g.arc(Math.random() * S, Math.random() * S, 3 + Math.random() * 7, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// Şehir ızgarasının dışı (r 210..410): düşük detaylı bina kutuları + çatılar, zeminde kasaba dokusu
function addOuterTown(scene, rnd) {
  const ringGeo = new THREE.RingGeometry(205, 760, 96, 1);
  ringGeo.rotateX(-Math.PI / 2);
  const uv = ringGeo.attributes.uv;
  const pos = ringGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 140, pos.getZ(i) / 140);
  const tex = aerialTownTexture();
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ring.position.y = 0.02;
  ring.receiveShadow = true;
  scene.add(ring);

  const N = 1400;
  const box = new THREE.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const roof = new THREE.ConeGeometry(0.75, 0.35, 4, 1);
  roof.rotateY(Math.PI / 4);
  roof.translate(0, 0.175, 0);
  // Uzak gövde: kutu yüzü başına 4×3 pencere ızgarası (mesafede yeterli)
  const wc = document.createElement('canvas');
  wc.width = 128;
  wc.height = 128;
  const wg = wc.getContext('2d');
  wg.fillStyle = '#ffffff';
  wg.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 3; r++)
    for (let c2 = 0; c2 < 4; c2++) {
      wg.fillStyle = Math.random() < 0.3 ? '#6b6258' : '#3b4148';
      wg.fillRect(10 + c2 * 30, 14 + r * 40, 16, 20);
      wg.fillStyle = 'rgba(255,255,255,0.7)';
      wg.fillRect(8 + c2 * 30, 34 + r * 40, 20, 3);
    }
  const wtex = new THREE.CanvasTexture(wc);
  wtex.colorSpace = THREE.SRGBColorSpace;
  const bodies = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ map: wtex, roughness: 0.95 }), N);
  const roofs = new THREE.InstancedMesh(roof, new THREE.MeshStandardMaterial({ roughness: 0.9 }), N);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const col = new THREE.Color();
  let k = 0;
  for (let i = 0; i < N * 3 && k < N; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 215 + Math.sqrt(rnd()) * 200;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (Math.abs(x) < 205 && Math.abs(z) < 205) continue; // ızgaranın içinde zaten bina var
    const w = 9 + rnd() * 8;
    const d = 9 + rnd() * 5;
    const h = 7 + Math.floor(rnd() * 4) * 3;
    const ry = Math.round(a / (Math.PI / 2)) * (Math.PI / 2) + (rnd() - 0.5) * 0.2;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    m4.compose(p.set(x, 0, z), q, sc.set(w, h, d));
    bodies.setMatrixAt(k, m4);
    bodies.setColorAt(k, col.set(PASTEL[Math.floor(rnd() * PASTEL.length)]).multiplyScalar(0.92));
    m4.compose(p.set(x, h, z), q, sc.set(w * 1.15, 9 + rnd() * 4, d * 1.15));
    roofs.setMatrixAt(k, m4);
    roofs.setColorAt(k, col.setHSL(0.03 + rnd() * 0.03, 0.55 + rnd() * 0.15, 0.36 + rnd() * 0.08));
    k++;
  }
  bodies.count = roofs.count = k;
  bodies.receiveShadow = roofs.receiveShadow = true;
  scene.add(bodies, roofs);
}

// Neon-high QA (R4): low-poly taçlar yarı-gerçekçi sahneyle çatıştı → kapalı, yaprak kartları kullanılıyor
const USE_MODEL_TREES = false;
const NATURE_TREES = ['CommonTree_1', 'CommonTree_2', 'CommonTree_3', 'CommonTree_4', 'CommonTree_5', 'BirchTree_1', 'BirchTree_2'];
const CAR_TYPES = ['sedan', 'taxi', 'hatchback_sports', 'suv', 'van', 'sedan_sports', 'suv_luxury', 'delivery', 'truck', 'police', 'ambulance'];
// Boyanan türler (taksi sarı, polis/ambulans kendi rengiyle kalır)
const PAINTED = new Set(['sedan', 'hatchback_sports', 'suv', 'van', 'sedan_sports', 'suv_luxury', 'delivery', 'truck']);
// Türkiye sokak paleti: çoğu beyaz/gümüş/füme; doygun renk az
const CAR_PAINT = [0xe9e9e6, 0xe9e9e6, 0xdcdcd8, 0xa9adb1, 0xa9adb1, 0x6c7075, 0x3f4247, 0x1e2023, 0x26324d, 0x5b1f24, 0xb4a585, 0x7d2a22];
// Kenney araçları tombul: yükseklik ve genişlik kısılır (gerçek binek ≈ 1.8 × 1.5 × 4.3 m)
const CAR_SCALE = new THREE.Vector3(1.22, 1.1, 1.62);
const CAR_YAW = Math.PI / 2; // model +Z'ye bakıyor; oyunda +X yönü 0 açı

let natureMat = null;
function getNatureMat() {
  if (!natureMat) natureMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: false });
  return natureMat;
}

function addNatureTrees(scene, spots, keys, rnd) {
  const buckets = keys.map(() => []);
  for (const sp of spots) buckets[Math.floor(rnd() * keys.length)].push(sp);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = new THREE.Vector3();
  const tint = new THREE.Color();
  keys.forEach((k, bi) => {
    const list = buckets[bi];
    if (!list.length) return;
    const geo = bakeVertexColors(assets.nature[k], true);
    if (!geo) return;
    const im = new THREE.InstancedMesh(geo, getNatureMat(), list.length);
    list.forEach(([x, z], i) => {
      const s = 1.7 + rnd() * 0.7;
      m4.compose(new THREE.Vector3(x, 0, z), q.setFromEuler(e.set(0, rnd() * 6.28, 0)), sc.set(s, s * (0.9 + rnd() * 0.25), s));
      im.setMatrixAt(i, m4);
      im.setColorAt(i, tint.setHSL(0.1 + rnd() * 0.12, 0.25, 0.85 + rnd() * 0.3));
    });
    im.castShadow = im.receiveShadow = true;
    im.name = `tree_${k}`;
    scene.add(im);
  });
}

// Park kenarına çalı, yol kenarına çiçek (CC0 Nature)
function addParkPlants(scene, rnd) {
  const spots = { Bush_1: [], Bush_2: [], BushBerries_1: [], Flowers: [], Plant_1: [] };
  for (let x = -30; x <= 24; x += 2.6) {
    if (Math.abs(x + 3) < 2.5) continue;
    for (const z of [25.6, 47.4]) {
      const k = ['Bush_1', 'Bush_2', 'BushBerries_1'][Math.floor(rnd() * 3)];
      spots[k].push([x + rnd() * 0.8, z + (rnd() - 0.5) * 0.6, 1.1 + rnd() * 0.5]);
    }
  }
  for (let z = 26.5; z < 47; z += 1.3) {
    for (const x of [-5.1, -0.9]) if (rnd() < 0.8) spots[rnd() < 0.7 ? 'Flowers' : 'Plant_1'].push([x + (rnd() - 0.5) * 0.4, z, 0.9 + rnd() * 0.5]);
  }
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = new THREE.Vector3();
  for (const [k, list] of Object.entries(spots)) {
    if (!list.length || !assets.nature[k]) continue;
    const geo = bakeVertexColors(assets.nature[k], k.startsWith('Bush'));
    const im = new THREE.InstancedMesh(geo, getNatureMat(), list.length);
    list.forEach(([x, z, s], i) => {
      m4.compose(new THREE.Vector3(x, 0.04, z), q.setFromEuler(e.set(0, rnd() * 6.28, 0)), sc.set(s, s, s));
      im.setMatrixAt(i, m4);
    });
    im.receiveShadow = true;
    im.castShadow = k.startsWith('Bush');
    scene.add(im);
  }
}

// Akan trafik + park etmiş araçlar. Hepsi instanced: tür başına 1 çizim çağrısı.
function createTraffic(scene, keys, roadsX, roadsZ, RW, rnd) {
  const lanes = [];
  for (const z of roadsZ) lanes.push({ axis: 'x', c: z, dir: 1 }, { axis: 'x', c: z, dir: -1 });
  for (const x of roadsX) lanes.push({ axis: 'z', c: x, dir: 1 }, { axis: 'z', c: x, dir: -1 });
  const moving = [];
  const parked = [];
  for (let i = 0; i < 34; i++) {
    const lane = lanes[i % lanes.length];
    const special = i === 5 || i === 21; // trafikte bir polis, bir ambulans
    const type = special ? Math.min(keys.length - 1, i === 5 ? 9 : 10) : Math.floor(rnd() * Math.min(9, keys.length));
    moving.push({ lane, along: -190 + rnd() * 380, v: 7 + rnd() * 7, type });
  }
  // Park: yol kenarları, kavşaklar ve yaya geçitleri hariç, merkeze yakın
  const nearCross = (a, list) => list.some((c) => Math.abs(c - a) < RW / 2 + 5);
  for (const z of roadsZ) {
    for (let x = -120; x < 120; x += 5.2) {
      if (nearCross(x, roadsX)) continue;
      for (const s of [-1, 1]) if (rnd() < 0.32) parked.push({ x: x + rnd() * 0.6, z: z + s * 3.45, yaw: s > 0 ? 0 : Math.PI, type: Math.floor(rnd() * Math.min(9, keys.length)) });
    }
  }
  for (const x of roadsX) {
    for (let z = -120; z < 120; z += 5.2) {
      if (nearCross(z, roadsZ)) continue;
      for (const s of [-1, 1]) if (rnd() < 0.32) parked.push({ x: x + s * 3.45, z: z + rnd() * 0.6, yaw: s > 0 ? Math.PI / 2 : -Math.PI / 2, type: Math.floor(rnd() * Math.min(9, keys.length)) });
    }
  }
  const counts = keys.map(() => 0);
  for (const c of [...moving, ...parked]) c.idx = counts[c.type]++;
  const meshes = keys.map((k, i) => {
    const b = bakeTextured(assets.cars[k]);
    const n = Math.max(1, counts[i]);
    const painted = PAINTED.has(k);
    const paint = new Float32Array(n * 3);
    const col = new THREE.Color();
    for (let j = 0; j < n; j++) {
      col.setHex(CAR_PAINT[Math.floor(rnd() * CAR_PAINT.length)]);
      paint.set([col.r, col.g, col.b], j * 3);
    }
    b.geometry.setAttribute('paint', new THREE.InstancedBufferAttribute(paint, 3));
    const im = new THREE.InstancedMesh(b.geometry, carMaterial(b.material, painted), n);
    im.count = counts[i];
    im.castShadow = true;
    im.receiveShadow = true;
    im.name = `car_${k}`;
    scene.add(im);
    return im;
  });
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = CAR_SCALE;
  const pos = new THREE.Vector3();
  const place = (c, x, z, yaw) => {
    m4.compose(pos.set(x, 0.02, z), q.setFromEuler(e.set(0, yaw + CAR_YAW, 0)), sc);
    meshes[c.type].setMatrixAt(c.idx, m4);
  };
  for (const c of parked) place(c, c.x, c.z, c.yaw);
  const placeMoving = (c) => {
    const { lane } = c;
    const off = lane.dir * 1.25;
    if (lane.axis === 'x') place(c, c.along, lane.c + off, lane.dir > 0 ? 0 : Math.PI);
    else place(c, lane.c - off, c.along, lane.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
  };
  for (const c of moving) placeMoving(c);
  for (const m of meshes) m.instanceMatrix.needsUpdate = true;
  return {
    cars: moving,
    parkedCount: parked.length,
    update(dt) {
      for (const c of moving) {
        c.along += c.lane.dir * c.v * dt;
        if (c.along > 200) c.along = -200;
        if (c.along < -200) c.along = 200;
        placeMoving(c);
      }
      for (const m of meshes) m.instanceMatrix.needsUpdate = true;
    },
  };
}

// Kenney paletindeki doygun gövde rengini (yüksek doygunluklu texel) örnek başına gerçekçi boyayla değiştirir.
// Cam, lastik, far gibi düşük doygunluklu kısımlar olduğu gibi kalır.
const carMats = {};
function carMaterial(base, painted) {
  const key = painted ? 'p' : 'n';
  if (carMats[key]) return carMats[key];
  const m = base.clone();
  m.roughness = 0.38;
  m.metalness = 0.25;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uPainted = { value: painted ? 1 : 0 };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 paint;\nvarying vec3 vPaint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint = paint;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPaint;\nuniform float uPainted;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          vec3 c = diffuseColor.rgb;
          float mx = max(c.r, max(c.g, c.b));
          float mn = min(c.r, min(c.g, c.b));
          float sat = (mx - mn) / (mx + 1e-4);
          float body = smoothstep(0.35, 0.55, sat) * uPainted;
          float shade = clamp(mx / 0.55, 0.55, 1.15);
          vec3 grey = vec3(dot(c, vec3(0.3, 0.59, 0.11)));
          vec3 muted = mix(grey, c, 0.55); // boyanmayan türlerde de pastel doygunluğu kıs
          diffuseColor.rgb = mix(muted, vPaint * shade, body);
        }`
      );
  };
  m.customProgramCacheKey = () => 'car-' + key;
  carMats[key] = m;
  return m;
}
