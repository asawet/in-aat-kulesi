// Camdan/balkondan çıkan mahalleliler + çizgi roman balonları.
import * as THREE from 'three';
import { WINDOW_SLOTS } from './floorMesh.js';
import { CFG } from './config.js';
import { SPEAKER, PRIORITY, createLinePicker } from './lines.js';
import { peopleReady, makePerson, CLIP } from './people.js';

// İskeletli model ölçüsü (pencereden okunabilsin diye hafif büyük) ve kalça yüksekliği
const WIN_S = 1.15;
const HIP = 0.95;
const KIND_CLIP = {
  perfect: [CLIP.dance],
  sway: [CLIP.talk],
  dust: [CLIP.talk],
  hard: [CLIP.shock, CLIP.talk],
  miss: [CLIP.shock, CLIP.talk],
  collapse: [CLIP.shock, CLIP.talk],
};

function buildModelCharacter(type) {
  const person = makePerson(type);
  const g = new THREE.Group();
  person.root.scale.setScalar(WIN_S);
  person.root.position.y = -HIP * WIN_S; // grup orijini = kalça: pencereden eğilme pivotu
  g.add(person.root);
  g.visible = false;
  g.userData = { person, type, model: true };
  return g;
}

const SKIN = 0xe2b28c;
const DUR = 2.2;

function mat(c, extra = {}) {
  return new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...extra });
}

function makeHead(group, y) {
  const head = new THREE.Group();
  head.position.y = y;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), mat(SKIN));
  head.add(skull);
  const eyeGeo = new THREE.SphereGeometry(0.025, 6, 6);
  const eyeMat = mat(0x111111);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(eyeGeo, eyeMat);
    e.position.set(s * 0.07, 0.03, 0.18);
    head.add(e);
  }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.02), mat(0x7a2b2b));
  mouth.position.set(0, -0.08, 0.185);
  head.add(mouth);
  head.userData.mouth = mouth;
  group.add(head);
  return head;
}

function makeArm(group, side, color) {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.32, 0.38, 0.02);
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.55, 8), mat(color));
  upper.position.y = -0.27;
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(SKIN));
  hand.position.y = -0.56;
  pivot.add(upper, hand);
  group.add(pivot);
  return pivot;
}

function buildCharacter(type) {
  const g = new THREE.Group();
  let bodyColor, armColor;
  if (type === 'teyze') {
    bodyColor = 0x9b4f8f;
    armColor = 0x9b4f8f;
  } else if (type === 'dayi') {
    bodyColor = 0xf5f5f0;
    armColor = SKIN;
  } else {
    bodyColor = 0x3a6ea5;
    armColor = 0x3a6ea5;
  }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.32, 0.75, 12), mat(bodyColor));
  body.position.y = 0.05;
  g.add(body);
  const head = makeHead(g, 0.65);

  if (type === 'teyze') {
    // Başörtüsü: yüzü açık bırakan kısmi küre + çene altı
    const scarf = new THREE.Mesh(
      new THREE.SphereGeometry(0.235, 18, 12, Math.PI / 2 + 0.3 * Math.PI, 1.4 * Math.PI),
      mat(0xe6c84f, { side: THREE.DoubleSide })
    );
    head.add(scarf);
    const chin = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 6, 16, Math.PI), mat(0xe6c84f));
    chin.rotation.z = Math.PI;
    chin.position.y = -0.06;
    chin.position.z = 0.02;
    head.add(chin);
  } else if (type === 'dayi') {
    // Atlet askıları, bıyık, kenar saç, göbek
    for (const s of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.02), mat(0xf5f5f0));
      strap.position.set(s * 0.12, 0.42, 0.24);
      g.add(strap);
    }
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(SKIN));
    chest.position.set(0, 0.36, 0.08);
    chest.scale.set(1, 0.4, 0.9);
    g.add(chest);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), mat(0xf5f5f0));
    belly.position.set(0, -0.05, 0.12);
    belly.scale.set(1, 0.9, 0.8);
    g.add(belly);
    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.045, 0.04), mat(0x2a2a2a));
    mustache.position.set(0, -0.04, 0.19);
    head.add(mustache);
    const hair = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.035, 6, 16, Math.PI * 1.2),
      mat(0x8a8a8a)
    );
    hair.rotation.set(Math.PI / 2, 0, Math.PI * 0.9);
    hair.position.y = 0.02;
    head.add(hair);
  } else {
    // Genç: saç + kulaklık
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.212, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
      mat(0x3b2a1e)
    );
    head.add(hair);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.025, 6, 18, Math.PI), mat(0x222222));
    head.add(band);
    for (const s of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), mat(0xe04040));
      cup.rotation.z = Math.PI / 2;
      cup.position.set(s * 0.22, 0, 0);
      head.add(cup);
    }
  }
  const armR = makeArm(g, 1, armColor);
  const armL = makeArm(g, -1, armColor);
  g.scale.setScalar(1.5); // çizgi roman abartısı: uzaktan seçilsin
  g.userData = { head, armR, armL, type };
  g.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  g.visible = false;
  return g;
}

export function createResidents(camera, overlay) {
  const build = peopleReady() ? buildModelCharacter : buildCharacter;
  const chars = { teyze: build('teyze'), dayi: build('dayi'), genc: build('genc') };
  const opening = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 1.45),
    new THREE.MeshBasicMaterial({ color: 0x0d0f14, transparent: true, opacity: 0 })
  );
  const pick = createLinePicker();
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.style.display = 'none';
  overlay.appendChild(bubble);

  let active = null; // { char, kind, t, slot, floorGroup, text, prio }
  const tmp = new THREE.Vector3();

  function detach() {
    if (!active) return;
    active.char.visible = false;
    active.char.removeFromParent();
    opening.removeFromParent();
    bubble.style.display = 'none';
    active = null;
  }

  return {
    get busy() {
      return !!active;
    },
    /**
     * Tepki başlatır. floors: görsel kat nesneleri (0 = zemin). Başarılıysa true.
     */
    trigger(kind, floors, lean = 0) {
      const prio = PRIORITY[kind] ?? 0;
      if (active && prio <= active.prio) return false;
      if (floors.length < 2) return false;
      detach();
      const top = floors.length - 1;
      const lo = Math.max(1, top - 3);
      const hi = Math.max(1, top - 1);
      const fi = lo + Math.floor(Math.random() * (hi - lo + 1));
      const floor = floors[Math.min(fi, top)];
      const speakers = SPEAKER[kind];
      const type = speakers[Math.floor(Math.random() * speakers.length)];
      const char = chars[type];
      const list = floor.slots && floor.slots.length ? floor.slots : WINDOW_SLOTS;
      const wins = list.filter((s) => s.kind === 'window');
      const balc = list.find((s) => s.kind === 'balcony');
      const slot = type === 'dayi' && kind !== 'perfect' && balc
        ? balc
        : wins[Math.floor(Math.random() * wins.length)] || list[0];
      floor.group.add(char);
      char.visible = true;
      if (slot.kind === 'window') {
        opening.position.set(slot.x, slot.y + 0.05, CFG.floorD / 2 + 0.015);
        floor.group.add(opening);
      }
      active = { char, kind, t: 0, slot, floor, text: pick(kind, lean), prio, lean };
      bubble.textContent = active.text;
      bubble.className = `bubble ${type} ${kind}`;
      bubble.style.display = 'block';
      if (char.userData.model) {
        const [first, next] = KIND_CLIP[kind] || [CLIP.talk];
        const p = char.userData.person;
        if (next) p.play(first, 0.1, true, () => p.play(next, 0.3));
        else p.play(first, 0.1);
      }
      return true;
    },
    update(dt, time) {
      if (!active) return;
      active.t += dt;
      const { char, slot, t } = active;
      const out = t < 0.3 ? easeOutBack(t / 0.3) : t > DUR - 0.3 ? Math.max(0, (DUR - t) / 0.3) : 1;
      const isWin = slot.kind === 'window';
      if (char.userData.model) {
        updateModel(dt, out, isWin);
        if (t >= DUR) detach();
        return;
      }
      const z0 = isWin ? CFG.floorD / 2 - 0.45 : CFG.floorD / 2 - 0.2;
      const z1 = isWin ? CFG.floorD / 2 + 0.55 : slot.z;
      char.position.set(slot.x, isWin ? slot.y - 0.55 : slot.y + 0.6, z0 + (z1 - z0) * out);
      char.rotation.x = isWin ? 0.25 * out : 0;
      opening.material.opacity = Math.min(1, out * 1.5) * 0.95;
      const { armR, armL, head } = char.userData;
      const k = active.kind;
      head.rotation.z = Math.sin(time * 6) * 0.08;
      head.userData.mouth.scale.y = 1 + Math.abs(Math.sin(time * 18)) * 2.5;
      armL.rotation.set(0, 0, 0);
      if (k === 'perfect') {
        armR.rotation.z = 2.6 + Math.sin(time * 10) * 0.35; // el sallama
        armL.rotation.z = -2.6 - Math.sin(time * 10 + 1) * 0.35;
      } else if (k === 'sway') {
        // gösterme: düzeltme yönüne doğru
        const dir = active.lean > 0 ? -1 : 1;
        armR.rotation.z = dir > 0 ? 1.6 : 0.2;
        armL.rotation.z = dir < 0 ? -1.6 : -0.2;
      } else {
        armR.rotation.z = 2.3 + Math.sin(time * 14) * 0.4; // yumruk sallama
        armR.rotation.x = -0.4;
      }
      placeBubble(head, t);
      if (t >= DUR) detach();
    },
    clear: detach,
  };

  function updateModel(dt, out, isWin) {
    const { char, slot } = active;
    const p = char.userData.person;
    p.update(dt);
    const halfD = CFG.floorD / 2;
    if (isWin) {
      // Kalça içeride kalır, gövde pencereden dışarı eğilir; koyu açıklık düzlemi bacakları örter
      char.position.set(slot.x, slot.y - 0.33, halfD - 0.9 + 0.75 * out);
      char.rotation.x = 0.62 * out;
    } else {
      char.position.set(slot.x, slot.y - 0.1 + HIP * WIN_S, halfD - 0.6 + (slot.z - halfD + 0.6) * out);
      char.rotation.x = 0;
    }
    opening.material.opacity = Math.min(1, out * 1.5) * 0.95;
    placeBubble(p.head || char, active.t, 0.35);
  }

  function placeBubble(head, t, lift = 0.5) {
      head.getWorldPosition(tmp);
      tmp.y += lift;
      tmp.project(camera);
      const w = overlay.clientWidth;
      const h = overlay.clientHeight;
      if (tmp.z > 1) {
        bubble.style.display = 'none';
      } else {
        const bw = bubble.offsetWidth;
        const bh = bubble.offsetHeight;
        let x = (tmp.x * 0.5 + 0.5) * w - bw * 0.3;
        let y = (-tmp.y * 0.5 + 0.5) * h - bh - 14;
        x = Math.max(8, Math.min(w - bw - 8, x));
        y = Math.max(70, Math.min(h - bh - 8, y));
        bubble.style.display = t > 0.12 && t < DUR - 0.1 ? 'block' : 'none';
        bubble.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${Math.min(1, (t - 0.12) * 6).toFixed(2)})`;
      }
  }
}

function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
