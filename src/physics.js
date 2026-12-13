// Yıkılma fiziği (Rapier, Apache-2.0). Kule kinematik kalır; yalnız düşen katlar ve moloz dinamiktir.
// Rapier tembel yüklenir; hazır değilse game.js eski basit enkaz modeline döner.
import * as THREE from 'three';
import { CFG } from './config.js';
import { disposeFloor } from './floorModel.js';

let RAPIER = null;
let loading = null;

/** Rapier'i bir kez yükler (ayrı parça, wasm gömülü). Başarısızsa null döner. */
export function loadPhysics() {
  if (!loading) {
    loading = import('@dimforge/rapier3d-compat')
      .then(async (m) => {
        const R = m.default ?? m;
        await R.init();
        RAPIER = R;
        return R;
      })
      .catch((err) => {
        console.warn('Rapier yüklenemedi, basit enkaz kullanılacak', err);
        return null;
      });
  }
  return loading;
}

export const physicsReady = () => !!RAPIER;

const STEP = 1 / 60;
const CHUNKS = 90; // moloz havuzu

/**
 * Yıkılma dünyası. Her oyunda yeniden kurulur (reset → dispose).
 * onImpact(x, z, strength): yere/kütüğe sert çarpma (toz + ses için).
 */
export function createRubbleWorld(scene, onImpact) {
  const W = CFG.floorW;
  const H = CFG.floorH;
  const D = CFG.floorD;
  const world = new RAPIER.World({ x: 0, y: -CFG.gravity, z: 0 });
  world.timestep = STEP;

  // Zemin: geniş ince kutu, üst yüzü y=0
  world.createCollider(RAPIER.ColliderDesc.cuboid(200, 0.5, 200).setTranslation(0, -0.5, 0).setFriction(0.9));

  const floors = []; // { f, body, vyPrev, t }
  const stump = []; // sabit gövdeler (ayakta kalan katlar)
  let acc = 0;

  // Moloz: tek InstancedMesh, havuzdan gövde alır
  const chunkGeo = new THREE.BoxGeometry(1, 1, 1);
  const chunkMat = new THREE.MeshStandardMaterial({ color: 0xb9b2a6, roughness: 0.95 });
  const chunkMesh = new THREE.InstancedMesh(chunkGeo, chunkMat, CHUNKS);
  chunkMesh.castShadow = true;
  chunkMesh.receiveShadow = true;
  chunkMesh.frustumCulled = false;
  chunkMesh.count = 0;
  scene.add(chunkMesh);
  const chunks = []; // { body, s, t }
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const off = new THREE.Vector3();

  function setStump(list) {
    for (const b of stump) world.removeRigidBody(b);
    stump.length = 0;
    for (const s of list) {
      const b = world.createRigidBody(
        RAPIER.RigidBodyDesc.fixed()
          .setTranslation(s.x, s.y + H / 2, 0)
          .setRotation(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), s.rotZ))
      );
      world.createCollider(RAPIER.ColliderDesc.cuboid(W / 2, H / 2, D / 2).setFriction(0.8), b);
      stump.push(b);
    }
  }

  /** Katı dinamik gövde yapar. pos: grubun alt-orta noktası (dünya), rotZ: grubun z dönüşü. */
  function addFloor(f, pos, rotZ, vel, angVelZ, angVelX = 0) {
    q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rotZ);
    off.set(0, H / 2, 0).applyQuaternion(q);
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(pos.x + off.x, pos.y + off.y, pos.z + off.z)
        .setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })
        .setLinvel(vel.x, vel.y, vel.z)
        .setAngvel({ x: angVelX, y: 0, z: angVelZ })
        .setLinearDamping(0.05)
        .setAngularDamping(0.3)
        .setCcdEnabled(true)
    );
    // Hafif içe çekilmiş kutu: üst üste başlayan katlar birbirine kilitlenmesin
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(W / 2 - 0.05, H / 2 - 0.02, D / 2 - 0.05)
        .setFriction(0.5)
        .setRestitution(0.08)
        .setDensity(1),
      body
    );
    floors.push({ f, body, vyPrev: vel.y, t: 0 });
  }

  function spawnChunks(x, y, z, n, power) {
    for (let i = 0; i < n; i++) {
      let c;
      if (chunks.length >= CHUNKS) {
        c = chunks.shift();
        world.removeRigidBody(c.body);
      }
      const s = 0.25 + Math.random() * 0.45;
      const body = world.createRigidBody(
        RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(x + (Math.random() - 0.5) * W * 0.8, y + 0.3 + Math.random(), z + (Math.random() - 0.5) * D * 0.8)
          .setLinvel((Math.random() - 0.5) * 8 * power, 3 + Math.random() * 6 * power, (Math.random() - 0.5) * 8 * power)
          .setAngvel({ x: Math.random() * 6 - 3, y: Math.random() * 6 - 3, z: Math.random() * 6 - 3 })
          .setAngularDamping(0.5)
      );
      world.createCollider(RAPIER.ColliderDesc.cuboid(s / 2, s / 2, s / 2).setFriction(0.9).setRestitution(0.15), body);
      chunks.push({ body, s, t: 0 });
    }
  }

  function step(dt) {
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 4) {
      world.step();
      acc -= STEP;
      n++;
    }
    if (n === 4) acc = 0;

    for (let i = floors.length - 1; i >= 0; i--) {
      const d = floors[i];
      d.t += dt;
      const p = d.body.translation();
      const r = d.body.rotation();
      const lv = d.body.linvel();
      // Sert iniş: düşey hız bir anda kesildiyse çarpmıştır
      if (d.vyPrev < -7 && lv.y > d.vyPrev * 0.4) {
        const s = Math.min(1.6, -d.vyPrev / 12);
        onImpact(p.x, p.z, s, p.y);
        if (p.y < H * 1.5) spawnChunks(p.x, Math.max(0, p.y - H / 2), p.z, Math.round(4 + s * 5), s);
      }
      d.vyPrev = lv.y;
      q.set(r.x, r.y, r.z, r.w);
      off.set(0, -H / 2, 0).applyQuaternion(q);
      d.f.group.position.set(p.x + off.x, p.y + off.y, p.z + off.z);
      d.f.group.quaternion.copy(q);
      // 9 s sonra toprağa gömülerek kaybolur
      if (d.t > 9) d.f.group.position.y -= (d.t - 9) * 3;
      if (d.t > 10 || p.y < -20) {
        disposeFloor(d.f);
        world.removeRigidBody(d.body);
        floors.splice(i, 1);
      }
    }

    let k = 0;
    for (let i = chunks.length - 1; i >= 0; i--) {
      const c = chunks[i];
      c.t += dt;
      if (c.t > 7) {
        world.removeRigidBody(c.body);
        chunks.splice(i, 1);
      }
    }
    for (const c of chunks) {
      const p = c.body.translation();
      const r = c.body.rotation();
      const sink = c.t > 6 ? (c.t - 6) * 0.8 : 0;
      m4.compose(v.set(p.x, p.y - sink, p.z), q.set(r.x, r.y, r.z, r.w), sc.set(c.s, c.s, c.s));
      chunkMesh.setMatrixAt(k++, m4);
    }
    chunkMesh.count = k;
    chunkMesh.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    for (const d of floors) disposeFloor(d.f);
    floors.length = 0;
    chunks.length = 0;
    stump.length = 0;
    scene.remove(chunkMesh);
    chunkGeo.dispose();
    chunkMat.dispose();
    chunkMesh.dispose();
    world.free();
  }

  return {
    addFloor,
    setStump,
    step,
    dispose,
    get count() {
      return floors.length;
    },
    get chunkCount() {
      return chunks.length;
    },
    get bodyCount() {
      return world.bodies.len();
    },
  };
}
