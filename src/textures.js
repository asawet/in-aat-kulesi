// Kodla üretilen dokular (dış dosya yok).
import * as THREE from 'three';

const cache = new Map();

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function shade(hex, f) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return '#' + c.getHexString();
}

function paintWindow(g, x, y, w, h, lit) {
  g.fillStyle = '#f4f1ea';
  g.fillRect(x - 3, y - 3, w + 6, h + 6);
  const grd = g.createLinearGradient(x, y, x + w, y + h);
  grd.addColorStop(0, lit ? '#ffe7a8' : '#36506b');
  grd.addColorStop(1, lit ? '#e8b766' : '#1d2c3d');
  g.fillStyle = grd;
  g.fillRect(x, y, w, h);
  g.fillStyle = '#f4f1ea';
  g.fillRect(x + w / 2 - 1.5, y, 3, h);
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(x - 4, y + h + 3, w + 8, 4);
}

function grime(g, w, h, base) {
  for (let i = 0; i < 260; i++) {
    g.fillStyle = Math.random() < 0.5 ? shade(base, 0.93) : shade(base, 1.04);
    g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 6);
  }
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, 'rgba(0,0,0,0)');
  grd.addColorStop(1, 'rgba(60,40,20,0.18)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
}

/** Bir kat yüzü: windows = pencere merkezlerinin 0..1 x konumları. */
export function facadeTexture(base, windows, aspect, key) {
  const k = `f:${base}:${key}`;
  if (cache.has(k)) return cache.get(k);
  const H = 128;
  const W = Math.round(H * aspect);
  const [c, g] = canvas(W, H);
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  grime(g, W, H, base);
  const ww = H * 0.36;
  const wh = H * 0.44;
  for (const fx of windows) {
    paintWindow(g, fx * W - ww / 2, H * 0.2, ww, wh, Math.random() < 0.25);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(k, t);
  return t;
}

/** Komşu binalar için tekrar eden cephe. */
export function neighborTexture(base) {
  const k = `n:${base}`;
  if (cache.has(k)) return cache.get(k);
  const [c, g] = canvas(256, 128);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 128);
  grime(g, 256, 128, base);
  for (let i = 0; i < 4; i++) paintWindow(g, 18 + i * 62, 30, 34, 50, Math.random() < 0.3);
  g.fillStyle = shade(base, 0.8);
  g.fillRect(0, 120, 256, 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set(k, t);
  return t;
}

export function concreteTexture() {
  if (cache.has('concrete')) return cache.get('concrete');
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#a9a49a';
  g.fillRect(0, 0, 128, 128);
  grime(g, 128, 128, '#a9a49a');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set('concrete', t);
  return t;
}

/** Vinç için kafes (çapraz) dokusu, alphaTest ile kullanılır. */
export function latticeTexture() {
  if (cache.has('lattice')) return cache.get('lattice');
  const [c, g] = canvas(64, 64);
  g.clearRect(0, 0, 64, 64);
  g.strokeStyle = '#f2b705';
  g.lineWidth = 6;
  g.strokeRect(3, 0, 58, 64);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(3, 0);
  g.lineTo(61, 64);
  g.moveTo(61, 0);
  g.lineTo(3, 64);
  g.stroke();
  g.fillStyle = '#f2b705';
  g.fillRect(0, 0, 64, 5);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set('lattice', t);
  return t;
}

/** Yumuşak yuvarlak (toz, bulut). */
export function softDotTexture() {
  if (cache.has('dot')) return cache.get('dot');
  const [c, g] = canvas(64, 64);
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.5, 'rgba(255,255,255,0.5)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  cache.set('dot', t);
  return t;
}

export function cloudTexture(v = 0) {
  if (cache.has('cloud' + v)) return cache.get('cloud' + v);
  // Kümülüs: düz taban, kabarık üst; üst güneşte parlak, alt gölgeli mavi-gri
  const W = 512;
  const H = 256;
  const [c, g] = canvas(W, H);
  const base = H * 0.78;
  const puffs = [];
  for (let i = 0; i < 70; i++) {
    const t = Math.random();
    const x = W * (0.12 + 0.76 * t);
    const hump = Math.sin(t * Math.PI); // ortada daha yüksek
    const r = 18 + Math.random() * 34 * (0.5 + hump);
    const y = base - r * 0.55 - Math.random() * hump * 70;
    puffs.push({ x, y, r });
  }
  puffs.sort((a, b) => b.y - a.y);
  // 1) gölge katmanı (alt)
  for (const p of puffs) {
    const grd = g.createRadialGradient(p.x, p.y + p.r * 0.35, 0, p.x, p.y + p.r * 0.35, p.r * 1.1);
    grd.addColorStop(0, 'rgba(150,165,185,0.85)');
    grd.addColorStop(1, 'rgba(150,165,185,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(p.x, p.y + p.r * 0.35, p.r * 1.1, 0, Math.PI * 2);
    g.fill();
  }
  // 2) aydınlık katman (üst-sol güneş)
  for (const p of puffs) {
    const cx = p.x - p.r * 0.25;
    const cy = p.y - p.r * 0.3;
    const grd = g.createRadialGradient(cx, cy, 0, cx, cy, p.r);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.6, 'rgba(244,247,252,0.85)');
    grd.addColorStop(1, 'rgba(230,236,245,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(cx, cy, p.r, 0, Math.PI * 2);
    g.fill();
  }
  // 3) düz taban: alttaki taşmayı yumuşakça kes
  g.globalCompositeOperation = 'destination-out';
  const cut = g.createLinearGradient(0, base - 6, 0, base + 18);
  cut.addColorStop(0, 'rgba(0,0,0,0)');
  cut.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = cut;
  g.fillRect(0, base - 6, W, H - base + 6);
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set('cloud' + v, t);
  return t;
}

/** Dükkân tabelası ve tente. */
export function shopTexture() {
  if (cache.has('shop')) return cache.get('shop');
  const [c, g] = canvas(340, 128);
  g.fillStyle = '#d9cbb2';
  g.fillRect(0, 0, 340, 128);
  grime(g, 340, 128, '#d9cbb2');
  // tabela
  g.fillStyle = '#1f5f8b';
  g.fillRect(20, 8, 300, 26);
  g.fillStyle = '#fff';
  g.font = 'bold 20px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('BAKKAL · ŞARKÜTERİ', 170, 28);
  // vitrin
  const grd = g.createLinearGradient(0, 44, 0, 124);
  grd.addColorStop(0, '#9fc3d6');
  grd.addColorStop(1, '#4f6f80');
  g.fillStyle = grd;
  g.fillRect(24, 46, 180, 74);
  g.fillStyle = '#6b4a2b';
  g.fillRect(232, 46, 70, 82);
  g.fillStyle = '#f4f1ea';
  g.fillRect(112, 46, 4, 74);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set('shop', t);
  return t;
}

export function awningTexture() {
  if (cache.has('awning')) return cache.get('awning');
  const [c, g] = canvas(128, 32);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#ffffff' : '#c8302c';
    g.fillRect(i * 16, 0, 16, 32);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set('awning', t);
  return t;
}
