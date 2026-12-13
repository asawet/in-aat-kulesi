// Sokaktaki mahalle hayatı: bariyer önünde izleyenler, kaldırımda yürüyenler,
// parkta bankta çay içen dayılar. Kule olaylarına (mükemmel, ıska, yıkılma) tepki verirler.
import * as THREE from 'three';
import { peopleReady, makePerson, CLIP } from './people.js';

const WALK_SPEED = 1.25; // m/sn (Walk_Loop adımıyla uyumlu)

function bench() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.85 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x2c2e31, roughness: 0.5, metalness: 0.6 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.07, 0.48), wood);
  seat.position.set(0, 0.46, 0);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 0.06), wood);
  back.position.set(0, 0.78, -0.24);
  back.rotation.x = -0.12;
  g.add(seat, back);
  for (const x of [-0.85, 0.85]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.46), iron);
    leg.position.set(x, 0.23, 0);
    g.add(leg);
  }
  // Önünde alçak masa: iki ince belli çay bardağı
  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16), wood);
  table.position.set(0, 0.5, 0.75);
  const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.5, 8), iron);
  tLeg.position.set(0, 0.25, 0.75);
  g.add(table, tLeg);
  const tea = new THREE.MeshStandardMaterial({ color: 0x8a2a12, roughness: 0.2, transparent: true, opacity: 0.85 });
  for (const x of [-0.1, 0.12]) {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.09, 10), tea);
    glass.position.set(x, 0.565, 0.72);
    g.add(glass);
  }
  g.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  return g;
}

export function createStreetLife(scene) {
  const life = { people: [], react() {}, update() {} };
  if (!peopleReady()) return life;
  const types = ['dayi', 'teyze', 'genc'];
  const rnd = Math.random;

  // 1) Şantiye bariyeri önünde izleyenler (yüzleri kuleye dönük)
  const watchers = [];
  const wx = [-13, -9.5, -6.2, 2.4, 10.4]; // bariyer ayaklarından (x 4.1–8.7) uzak
  wx.forEach((x, i) => {
    const p = makePerson(types[(i + 1) % 3]);
    p.root.position.set(x + (rnd() - 0.5) * 0.6, 0.22, 12.25);
    p.root.rotation.y = Math.PI + (rnd() - 0.5) * 0.7;
    p.play(i % 2 ? CLIP.idle : CLIP.talk, 0);
    p.desync();
    scene.add(p.root);
    watchers.push({ p, base: p.clip, busy: 0 });
  });

  // 2) Park tarafı kaldırımında yürüyenler (gidip gelir)
  const walkers = [];
  for (let i = 0; i < 3; i++) {
    const p = makePerson(types[i], { shadow: true });
    const x0 = -33;
    const x1 = 27;
    const w = { p, x0, x1, x: x0 + rnd() * (x1 - x0), z: 22.6 + i * 0.55, dir: i % 2 ? 1 : -1, speed: WALK_SPEED * (0.85 + rnd() * 0.3) };
    p.play(CLIP.walk, 0);
    p.desync();
    p.root.position.set(w.x, 0.22, w.z);
    scene.add(p.root);
    walkers.push(w);
  }

  // 3) Parkta bank: iki dayı/teyze çay içip sohbet eder
  const b = bench();
  b.position.set(5.5, 0.04, 31.5);
  b.rotation.y = Math.PI; // yüz kuleye (-Z)
  scene.add(b);
  const sitters = [];
  [['dayi', -0.5], ['teyze', 0.5]].forEach(([t, dx], i) => {
    const p = makePerson(t);
    p.root.position.set(5.5 - dx, 0.04, 31.5 - 0.02);
    p.root.rotation.y = Math.PI;
    p.play(i ? CLIP.sit : CLIP.sitTalk, 0);
    p.desync();
    scene.add(p.root);
    sitters.push(p);
  });

  life.people = [...watchers.map((w) => w.p), ...walkers.map((w) => w.p), ...sitters];

  // Ayak altı temas gölgesi: gölge haritası küçük figürlerde zayıf kalıyor (Neon QA)
  const blobTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const blobs = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }),
    life.people.length
  );
  blobs.renderOrder = 1;
  scene.add(blobs);
  const bm = new THREE.Matrix4();
  const placeBlobs = () => {
    life.people.forEach((p, i) => {
      const r = p.root.position;
      bm.makeTranslation(r.x, r.y + 0.015, r.z);
      blobs.setMatrixAt(i, bm);
    });
    blobs.instanceMatrix.needsUpdate = true;
  };
  placeBlobs();

  /** kind: perfect | hard | miss | collapse | dust | sway */
  life.react = (kind) => {
    for (const w of watchers) {
      const p = w.p;
      const back = () => p.play(w.base, 0.4);
      if (kind === 'perfect') {
        if (rnd() < 0.7) {
          p.play(CLIP.dance, 0.2); // Jump_Loop havada döngü: yerde donmuş görünüyor (Neon QA)
          w.busy = 2.2 + rnd() * 0.8;
        }
      } else if (kind === 'collapse') {
        p.play(CLIP.shock, 0.1, true, () => {
          p.play(CLIP.crouch, 0.3);
          w.busy = 2.5;
        });
        w.busy = 99; // shock bitince crouch süresi kurulur
      } else if (kind === 'miss' || kind === 'hard') {
        if (rnd() < 0.6) {
          p.play(CLIP.shock, 0.1, true, back);
          w.busy = 0;
        }
      }
    }
    if (kind === 'collapse' || kind === 'miss') {
      // banktakiler de irkilir: ayağa kalkmazlar ama konuşmaya geçerler
      for (const p of sitters) p.play(CLIP.sitTalk, 0.3);
    }
  };

  life.update = (dt) => {
    for (const w of watchers) {
      if (w.busy > 0 && w.busy < 90) {
        w.busy -= dt;
        if (w.busy <= 0) w.p.play(w.base, 0.5);
      }
      w.p.update(dt);
    }
    for (const w of walkers) {
      w.x += w.dir * w.speed * dt;
      if (w.x > w.x1 || w.x < w.x0) {
        w.dir *= -1;
        w.x = THREE.MathUtils.clamp(w.x, w.x0, w.x1);
      }
      w.p.root.position.x = w.x;
      w.p.root.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      w.p.update(dt * (w.speed / WALK_SPEED));
    }
    for (const p of sitters) p.update(dt);
    placeBlobs();
  };
  return life;
}
