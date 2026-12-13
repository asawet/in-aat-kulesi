// Yaprak kartlı ağaç tacı: kümeler halinde çapraz kartlar + küresel normaller (yumuşak, gerçekçi ışık).
// Doku canvas ile üretilir (yaprak dolu, kenarları seyrek); alphaTest ile kesilir, gölge de kesik düşer.
import * as THREE from 'three';

export function leafTexture() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const leaf = (x, y, r, a, col) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(0, 0, r, r * 0.45, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  // Önce koyu iç yapraklar, sonra açık dış yapraklar
  for (let pass = 0; pass < 2; pass++) {
    const n = pass ? 420 : 340;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * S * (pass ? 0.47 : 0.38);
      const x = S / 2 + Math.cos(ang) * rad;
      const y = S / 2 + Math.sin(ang) * rad * 0.9;
      const h = 85 + Math.random() * 30;
      const sat = 35 + Math.random() * 25;
      const l = pass ? 30 + Math.random() * 22 : 16 + Math.random() * 10;
      leaf(x, y, 4 + Math.random() * 5, Math.random() * Math.PI, `hsl(${h},${sat}%,${l}%)`);
    }
  }
  // Birkaç dal izi
  g.strokeStyle = 'rgba(70,52,35,0.9)';
  g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(S / 2, S * 0.95);
    g.lineTo(S / 2 + (Math.random() - 0.5) * S * 0.7, S * (0.2 + Math.random() * 0.4));
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Tek bir taç geometrisi (merkez 0,0,0, yarıçap ~2). */
export function crownGeometry(seed = 1) {
  let a = seed;
  const rnd = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  const pos = [];
  const nor = [];
  const uv = [];
  const idx = [];
  const v = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const corners = [
    [-1, -1, 0, 0],
    [1, -1, 1, 0],
    [1, 1, 1, 1],
    [-1, 1, 0, 1],
  ];
  const clumps = 9;
  for (let c = 0; c < clumps; c++) {
    // Kümeler basık bir elipsoidin içinde
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(rnd() * 1.6 - 0.8);
    const r = 0.6 + rnd() * 0.9;
    const cx = Math.sin(ph) * Math.cos(th) * r * 1.1;
    const cy = Math.cos(ph) * r * 0.85;
    const cz = Math.sin(ph) * Math.sin(th) * r * 1.1;
    const size = 0.95 + rnd() * 0.5;
    for (let k = 0; k < 3; k++) {
      e.set(rnd() * Math.PI, (k * Math.PI) / 3 + rnd() * 0.5, rnd() * Math.PI);
      q.setFromEuler(e);
      const base = pos.length / 3;
      for (const [x, y, u, w] of corners) {
        v.set(x * size, y * size, 0).applyQuaternion(q).add(new THREE.Vector3(cx, cy, cz));
        pos.push(v.x, v.y, v.z);
        // Küresel normal: kart yönü yerine taç merkezinden dışa
        const n = v.clone().multiply(new THREE.Vector3(1, 1.3, 1)).normalize();
        nor.push(n.x, n.y, n.z);
        uv.push(u, w);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

export function leafMaterial() {
  return new THREE.MeshStandardMaterial({
    map: leafTexture(),
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.85,
    metalness: 0,
  });
}
