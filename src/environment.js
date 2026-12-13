// Sokak, komşu binalar, arabalar, ağaçlar, gökyüzü, bulutlar, kuşlar ve ışık.
import * as THREE from 'three';
import { cloudTexture } from './textures.js';
import { createCity } from './city.js';
import { createSite, createFarCrane } from './site.js';
import { assets } from './assets.js';

// Altın saat → gün batımı
const DAY_TOP = new THREE.Color('#1f62c9');
const DAY_HOR = new THREE.Color('#a9cdf0');
const SUN_TOP = new THREE.Color('#41689f');
const SUN_HOR = new THREE.Color('#f4bf92');
const SUN_DAY = new THREE.Color('#fff0d8');
const SUN_SET = new THREE.Color('#ff9a58');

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
  scene.fog = new THREE.Fog(DAY_HOR.clone(), 140, 950);

  // Işıklar
  const hemi = new THREE.HemisphereLight(0xa8ccff, 0x6f5d48, 0.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(SUN_DAY.clone(), 4.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -42;
  sc.right = 42;
  sc.top = 42;
  sc.bottom = -42;
  sc.near = 1;
  sc.far = 320;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);
  env.sun = sun;
  env.hemi = hemi;

  // Mahalle: zemin, yollar, binalar, ağaçlar, lambalar, arabalar
  env.city = createCity(scene);
  env.site = createSite(scene);
  createFarCrane(scene, -150, -175, 64, 0.7);
  createFarCrane(scene, 190, -120, 52, -1.1);

  // Ufuk: Amasya dağları ve kaya mezarları (üretilmiş panorama, gök kısmı saydam)
  if (assets.tex.panorama) {
    const t = assets.tex.panorama;
    t.wrapS = THREE.RepeatWrapping;
    const R = 420; // şehir kenarının (≈330 m) hemen arkası: arada sisli boşluk kalmasın
    const Hh = 120;
    const geo = new THREE.CylinderGeometry(R, R, Hh, 96, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      map: t,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      fog: true, // hava perspektifi: dağlar puslu, yakın şehirle aynı pus
    });
    const pano = new THREE.Mesh(geo, mat);
    pano.position.y = Hh / 2 - 14;
    // Görüntünün ortası (kaya mezarları) kameranın baktığı −z yönünde
    pano.rotation.y = Math.PI / 2;
    pano.renderOrder = -1;
    pano.frustumCulled = false;
    scene.add(pano);
    env.pano = pano;
  }

  // Bulutlar (yükseklerde)
  const cTex = [cloudTexture(0), cloudTexture(1), cloudTexture(2)];
  for (let i = 0; i < 40; i++) {
    const m = new THREE.SpriteMaterial({ map: cTex[i % 3], transparent: true, depthWrite: false, opacity: 0.95, fog: false });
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
  const p = THREE.MathUtils.smoothstep(progress, 0.45, 1.25);
  env.sky.material.uniforms.top.value.copy(DAY_TOP).lerp(SUN_TOP, p);
  env.sky.material.uniforms.hor.value.copy(DAY_HOR).lerp(SUN_HOR, p);
  scene.fog.color.copy(env.sky.material.uniforms.hor.value);
  env.sun.color.copy(SUN_DAY).lerp(SUN_SET, p);
  env.sun.intensity = 4.6 - p * 1.2;
  env.hemi.intensity = 0.6 - p * 0.08;
  env.hemi.color.set(0xa8ccff).lerp(SUN_HOR, p * 0.35);
  // Güneş gün batımında alçalır ve yana kayar; cephe okunur kalsın diye önde kalır
  const el = THREE.MathUtils.lerp(1.0, 0.3, p);
  // Alçak, sıcak güneş soldan-önden: uzun gölgeler ve okunur cephe
  env.sun.position.set(-75 + p * 20, camY + 30 + Math.sin(el) * 40, 70 - p * 20);
  env.sun.target.position.set(0, camY - 8, 0);
  env.sun.shadow.camera.updateProjectionMatrix();

  env.city.update(dt);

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
