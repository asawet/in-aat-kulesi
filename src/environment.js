// Sokak, komşu binalar, arabalar, ağaçlar, gökyüzü, bulutlar, kuşlar ve ışık.
import * as THREE from 'three';
import { neighborTexture, cloudTexture } from './textures.js';

const DAY_TOP = new THREE.Color('#3f86d4');
const DAY_HOR = new THREE.Color('#cfe6fa');
const SUN_TOP = new THREE.Color('#2b2f6b');
const SUN_HOR = new THREE.Color('#ff9a5a');
const SUN_DAY = new THREE.Color('#fff4e0');
const SUN_SET = new THREE.Color('#ffa060');

export function createEnvironment(scene) {
  const env = { cars: [], clouds: [], flocks: [], t: 0 };

  // Gökyüzü
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: DAY_TOP.clone() },
      hor: { value: DAY_HOR.clone() },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 vP;
      void main(){ float h = clamp(vP.y*1.4+0.05,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.7)),1.0); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat);
  sky.frustumCulled = false;
  scene.add(sky);
  env.sky = sky;
  scene.fog = new THREE.Fog(DAY_HOR.clone(), 120, 700);

  // Işıklar
  const hemi = new THREE.HemisphereLight(0xdfefff, 0x6b5a45, 1.2);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(SUN_DAY.clone(), 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -30;
  sc.right = 30;
  sc.top = 30;
  sc.bottom = -30;
  sc.near = 1;
  sc.far = 200;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);
  env.sun = sun;
  env.hemi = hemi;

  // Zemin
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1600, 1600),
    new THREE.MeshStandardMaterial({ color: 0x8a9a6a, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const asphalt = new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.95 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 10), asphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, 17);
  road.receiveShadow = true;
  scene.add(road);
  const walkMat = new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: 0.95 });
  for (const z of [10.5, 23.5]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(400, 0.25, 3), walkMat);
    w.position.set(0, 0.12, z);
    w.receiveShadow = true;
    scene.add(w);
  }
  // Şerit çizgileri
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xf0ece0 });
  const dashGeo = new THREE.PlaneGeometry(2.4, 0.18);
  for (let x = -200; x < 200; x += 6) {
    const d = new THREE.Mesh(dashGeo, dashMat);
    d.rotation.x = -Math.PI / 2;
    d.position.set(x, 0.03, 17);
    scene.add(d);
  }
  // Bina önü avlu
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(40, 18), walkMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0, 0.015, 0);
  yard.receiveShadow = true;
  scene.add(yard);

  // Komşu binalar
  const colors = ['#d6b89a', '#c9a3a0', '#b6c7a2', '#a8bdd0', '#e0d3a8', '#cbb6d4', '#d9c6b0'];
  const spots = [
    [-24, -2, 5], [-38, 0, 7], [24, -2, 6], [38, -1, 4], [-30, -24, 9], [-6, -62, 6],
    [30, -24, 8], [-58, -6, 5], [58, -4, 6], [-30, 80, 4], [20, 85, 5], [-70, 60, 6],
    [70, 62, 7], [-5, 95, 3],
  ];
  for (const [x, z, floors] of spots) {
    const h = floors * 3;
    const w = 10 + Math.random() * 4;
    const d = 9 + Math.random() * 3;
    const tex = neighborTexture(colors[Math.floor(Math.random() * colors.length)]).clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, Math.round(w / 8)), floors);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
    const roof = new THREE.MeshStandardMaterial({ color: 0x8a4a3a, roughness: 0.9 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat, mat, roof, roof, mat, mat]);
    b.position.set(x, h / 2, z);
    b.castShadow = b.receiveShadow = true;
    scene.add(b);
  }

  // Ağaçlar
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f8a3c, roughness: 1, flatShading: true });
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.25, 2.4, 6);
  const leafGeo = new THREE.IcosahedronGeometry(1.6, 0);
  for (let x = -90; x <= 90; x += 9) {
    if (Math.abs(x) < 7) continue;
    for (const z of [10.8, 23.8]) {
      const tr = new THREE.Group();
      const t1 = new THREE.Mesh(trunkGeo, trunkMat);
      t1.position.y = 1.2;
      const l = new THREE.Mesh(leafGeo, leafMat);
      l.position.y = 3.2;
      l.scale.setScalar(0.8 + Math.random() * 0.5);
      t1.castShadow = l.castShadow = true;
      tr.add(t1, l);
      tr.position.set(x + Math.random() * 2, 0.25, z);
      scene.add(tr);
    }
  }

  // Arabalar
  const carColors = [0xd94141, 0xf2f2f2, 0x2f5fa8, 0x333333, 0xe0c341, 0x5aa36b];
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.3, 10);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.2, metalness: 0.5 });
  for (let i = 0; i < 10; i++) {
    const car = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: carColors[i % carColors.length], roughness: 0.4, metalness: 0.3 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 1.9), mat);
    body.position.y = 0.75;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 1.7), glassMat);
    cab.position.set(-0.2, 1.5, 0);
    body.castShadow = cab.castShadow = true;
    car.add(body, cab);
    for (const [wx, wz] of [[1.3, 0.9], [-1.3, 0.9], [1.3, -0.9], [-1.3, -0.9]]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.35, wz);
      car.add(w);
    }
    const dir = i % 2 ? 1 : -1;
    car.position.set(-150 + Math.random() * 300, 0, dir > 0 ? 19.2 : 14.8);
    car.rotation.y = dir > 0 ? 0 : Math.PI;
    car.userData.v = dir * (7 + Math.random() * 6);
    scene.add(car);
    env.cars.push(car);
  }

  // Bulutlar (yükseklerde)
  const cTex = cloudTexture();
  for (let i = 0; i < 40; i++) {
    const m = new THREE.SpriteMaterial({ map: cTex, transparent: true, depthWrite: false, opacity: 0.9, fog: false });
    const s = new THREE.Sprite(m);
    // Kameranın önündeki dilimi (z>0, |x|<70) boş bırak: bina görüşü kapanmasın
    let x, z;
    do {
      const a = Math.random() * Math.PI * 2;
      const r = 90 + Math.random() * 220;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
    } while (z > -20 && Math.abs(x) < 90);
    s.position.set(x, 50 + Math.random() * 110, z);
    const sz = 30 + Math.random() * 45;
    s.scale.set(sz, sz * 0.5, 1);
    s.userData.v = 1 + Math.random() * 2;
    scene.add(s);
    env.clouds.push(s);
  }

  // Kuş sürüleri
  const birdGeo = new THREE.BufferGeometry();
  birdGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, 0, -0.9, 0, 0.25, 0, 0, 0.4, 0, 0, 0, 0.9, 0, 0.25, 0, 0, 0.4], 3)
  );
  const birdMat = new THREE.MeshBasicMaterial({ color: 0x22242a, side: THREE.DoubleSide });
  for (let f = 0; f < 3; f++) {
    const flock = new THREE.Group();
    for (let b = 0; b < 9; b++) {
      const bird = new THREE.Mesh(birdGeo, birdMat);
      bird.position.set((b % 3) * 1.6 - Math.floor(b / 3) * 0.9, Math.random() * 0.8, Math.floor(b / 3) * 1.4);
      bird.userData.ph = Math.random() * 6;
      flock.add(bird);
    }
    flock.visible = false;
    flock.userData.active = false;
    scene.add(flock);
    env.flocks.push(flock);
  }

  env.update = (dt, camY, progress) => updateEnv(env, scene, dt, camY, progress);
  return env;
}

const tmpC = new THREE.Color();

function updateEnv(env, scene, dt, camY, progress) {
  env.t += dt;
  // Gökyüzü: gündüz → gün batımı
  const p = THREE.MathUtils.smoothstep(progress, 0, 1);
  env.sky.material.uniforms.top.value.copy(DAY_TOP).lerp(SUN_TOP, p);
  env.sky.material.uniforms.hor.value.copy(DAY_HOR).lerp(SUN_HOR, p);
  scene.fog.color.copy(env.sky.material.uniforms.hor.value);
  env.sun.color.copy(SUN_DAY).lerp(SUN_SET, p);
  env.sun.intensity = 2.6 - p * 0.6;
  env.hemi.intensity = 1.2 - p * 0.2;
  env.hemi.color.set(0xdfefff).lerp(SUN_HOR, p * 0.35);
  // Güneş gün batımında alçalır ve yana kayar; cephe okunur kalsın diye önde kalır
  const el = THREE.MathUtils.lerp(1.0, 0.3, p);
  env.sun.position.set(30 + p * 50, camY + Math.sin(el) * 80, 60 - p * 25);
  env.sun.target.position.set(0, camY - 8, 0);
  env.sun.shadow.camera.updateProjectionMatrix();

  for (const car of env.cars) {
    car.position.x += car.userData.v * dt;
    if (car.position.x > 160) car.position.x = -160;
    if (car.position.x < -160) car.position.x = 160;
  }

  tmpC.set(0xffffff).lerp(new THREE.Color(0xffc49a), p);
  for (const c of env.clouds) {
    c.position.x += c.userData.v * dt;
    if (c.position.x > 300) c.position.x = -300;
    // Önden geçerken görüşü kapatmasın
    c.material.opacity = c.position.z > -20 && Math.abs(c.position.x) < 90 ? 0.25 : 0.9;
    c.material.color.copy(tmpC);
  }

  // Kuşlar: kamera ~25 m (≈ 8. kat) üstündeyken
  for (const flock of env.flocks) {
    if (!flock.userData.active) {
      if (camY > 32 && Math.random() < dt * 0.15) {
        flock.userData.active = true;
        flock.visible = true;
        const dir = Math.random() < 0.5 ? 1 : -1;
        flock.userData.v = dir * (6 + Math.random() * 4);
        flock.position.set(-dir * 90, camY + (Math.random() * 20 - 6), -20 + Math.random() * 40);
        flock.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      }
      continue;
    }
    flock.position.x += flock.userData.v * dt;
    flock.position.y += Math.sin(env.t * 0.7) * dt * 0.5;
    for (const b of flock.children) {
      b.scale.y = 1;
      b.rotation.z = Math.sin(env.t * 12 + b.userData.ph) * 0.5;
    }
    if (Math.abs(flock.position.x) > 100) {
      flock.userData.active = false;
      flock.visible = false;
    }
  }
}
