// Oyun orkestrası: sahne, döngü, iniş, yıkılma, kamera, tepkiler.
import * as THREE from 'three';
import { CFG } from './config.js';
import {
  createTowerState,
  swingParams,
  bendScale,
  bendOffset,
  bendAngle,
  resolveLanding,
  stepSway,
  leanCollapsed,
} from './tower.js';
import { buildGroundFloor, animateHanging } from './floorMesh.js';
import { buildFloor, buildRoofCap, disposeFloor } from './floorModel.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createEnvironment } from './environment.js';
import { createCrane } from './crane.js';
import { createDust } from './dust.js';
import { createResidents } from './residents.js';
import { createStreetLife } from './streetLife.js';
import { reactionForLanding } from './lines.js';
import { alignPct, alignTier, nextSeries } from './alignment.js';
import { loadPhysics, physicsReady, createRubbleWorld } from './physics.js';
import { createPost } from './post.js';
import { assets } from './assets.js';
import * as audio from './audio.js';

const H = CFG.floorH;
const W = CFG.floorW;
const D = CFG.floorD;

export function createGame({ canvas, overlay, ui, bot = false, chaos = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // r187: PCFSoft kaldırıldı
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  // Cam ve metallere yansıma için ortam haritası
  const pmrem = new THREE.PMREMGenerator(renderer);
  if (assets.hdr) {
    // CC0 gök HDRI'si (Poly Haven): gerçek gökyüzü ışığı ve cam yansıması
    scene.environment = pmrem.fromEquirectangular(assets.hdr).texture;
    scene.environmentIntensity = 0.45;
  } else {
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
  }
  const roofCap = buildRoofCap();
  let quality = 3; // malzeme kalitesi (M3'te yükseltmeden gelecek)
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 2000);
  camera.position.set(0, 12, 45);

  const post = createPost(renderer, scene, camera, { quality: new URLSearchParams(location.search).get('q') || 'high' });
  const env = createEnvironment(scene);
  const crane = createCrane(scene);
  const dust = createDust(scene);
  const residents = createResidents(camera, overlay);
  const street = createStreetLife(scene);

  const ground = buildGroundFloor();
  scene.add(ground.group);

  // Hedef gölgesi: asılı katın düşey izdüşümü, kulenin tepesinde
  const marker = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshBasicMaterial({ color: 0x10141c, transparent: true, opacity: 0.28, depthWrite: false })
  );
  marker.rotation.x = -Math.PI / 2;
  marker.renderOrder = 2;
  scene.add(marker);

  // Lazer rehber: asılı katın ön köşelerinden kuleye inen iki düşey ışın
  const laserMat = new THREE.MeshBasicMaterial({
    color: 0x3dff7a,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  const laserCoreGeo = new THREE.BoxGeometry(0.05, 1, 0.05);
  const laserCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false });
  const lasers = [-1, 1].map(() => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.16), laserMat);
    m.renderOrder = 3;
    m.visible = false;
    // Beyaz çekirdek: renkli ışın kiremit/sıvayla karışmasın
    const core = new THREE.Mesh(laserCoreGeo, laserCoreMat);
    core.renderOrder = 4;
    core.position.z = 0.06;
    m.add(core);
    scene.add(m);
    return m;
  });
  const TIER_COLOR = { mukemmel: 0x3dff7a, orta: 0xffa62b, kotu: 0xff4b3e };

  // ---- Durum ----
  let tower;
  let vis; // görsel katlar, tower.floors ile hizalı
  let hanging; // { f, phase, x, y, vx, vy }
  let debris;
  let mode = 'title';
  let paused = false;
  let time = 0;
  let swingPhase = 0;
  let dropPhase = 0;
  let centerX = 0;
  let spawnTimer = 0;
  let swayCooldown = 0;
  let overTimer = -1;
  let camShake = 0;
  let botOffset = 0;
  let series = 1; // Jilet Serisi çarpanı
  let hitStop = 0; // mükemmel inişte kısa donma (s)
  let livePct = -1;
  let rubble = null; // Rapier yıkılma dünyası (tembel)
  let lastImpactSnd = 0;
  loadPhysics(); // arka planda yüklenir; ilk yıkılmaya kadar hazır olur
  let best = loadBest();
  const camTarget = new THREE.Vector3(0, 6, 0);
  const camPos = new THREE.Vector3(0, 12, 45);
  const stats = { floors: 0, misses: 0, perfects: 0, maxFloors: 0, games: 0 };
  const reactionsSeen = { perfect: 0, hard: 0, dust: 0, sway: 0, miss: 0, collapse: 0 };

  function reset() {
    if (roofCap) roofCap.removeFromParent(); // ortak çatı atılan katla gitmesin
    if (vis) for (let i = 1; i < vis.length; i++) disposeFloor(vis[i]);
    if (hanging) disposeFloor(hanging.f);
    if (debris) for (const d of debris) disposeFloor(d.f);
    if (rubble) {
      rubble.dispose();
      rubble = null;
    }
    residents.clear();
    dust.clear();
    tower = createTowerState();
    vis = [{ ...ground, shake: 0 }];
    hanging = null;
    debris = [];
    swingPhase = 0;
    dropPhase = 0;
    centerX = 0;
    spawnTimer = 0.2;
    swayCooldown = 0;
    overTimer = -1;
    stats.floors = 0;
    series = 1;
    hitStop = 0;
    livePct = -1;
    ui.update(tower, best);
    ui.series(series);
    ui.meter(-1);
  }

  function start() {
    reset();
    mode = 'playing';
    stats.games++;
    ui.showTitle(false);
    ui.showOver(false);
  }

  function spawnHanging() {
    const f = buildFloor(Math.random, quality, tower.floors.length);
    f.shake = 0;
    scene.add(f.group);
    if (roofCap) f.group.add(roofCap); // çatı her zaman en üstteki (asılı) kata biner
    hanging = { f, phase: 'hanging', x: 0, y: 0, vx: 0, vy: 0 };
    botOffset = pickBotOffset();
  }

  function pickBotOffset() {
    if (!chaos) return 0;
    const r = Math.random();
    if (r < 0.35) return 0;
    if (r < 0.45) return (Math.random() < 0.5 ? -1 : 1) * 5; // bilerek kaçır
    // Eğimi bazen artıran, bazen düzelten kayma
    return (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.6);
  }

  function topY() {
    return tower.floors.length * H;
  }
  function topWorldX() {
    const n = tower.floors.length;
    const top = tower.floors[n - 1];
    if (n === 1) return top.x;
    const yc = (n - 1) * H + H / 2;
    return top.x + bendOffset(tower.lean, yc, bendScale(n));
  }

  function hookState() {
    const n = tower.floors.length - 1;
    const { amp, omega } = swingParams(n);
    const x = centerX + amp * Math.sin(swingPhase);
    const v = amp * omega * Math.cos(swingPhase);
    const acc = -amp * omega * omega * Math.sin(swingPhase);
    const dh = THREE.MathUtils.lerp(CFG.dropHeightMin, CFG.dropHeightMax, 0.5 + 0.5 * Math.sin(dropPhase));
    return { x, v, acc, dh, omega };
  }

  function drop() {
    if (mode !== 'playing' || paused || !hanging || hanging.phase !== 'hanging') return;
    const hs = hookState();
    hanging.phase = 'falling';
    hanging.vx = hs.v * 0.25;
    hanging.vy = 0;
  }

  // ---- Fizik (Rapier) ----
  function getRubble() {
    if (!rubble && physicsReady()) rubble = createRubbleWorld(scene, onImpact);
    return rubble;
  }
  function onImpact(x, z, s) {
    dust.burstGround(x, z, Math.min(1.4, s));
    camShake = Math.max(camShake, Math.min(1, 0.35 * s));
    if (time - lastImpactSnd > 0.12) {
      lastImpactSnd = time;
      audio.playThud(1 + s * 0.5);
    }
  }
  // Ayakta kalan katlar (0..last) Rapier'de sabit kutu olur
  function stumpFrom(last) {
    const list = [];
    for (let i = 0; i <= last && i < vis.length; i++) {
      const g = vis[i].group;
      list.push({ x: g.position.x, y: g.position.y, rotZ: g.rotation.z });
    }
    return list;
  }

  // ---- İniş ----
  function land(impact) {
    const twx = topWorldX();
    const ty = topY();
    const info = resolveLanding(tower, hanging.x, twx, impact);
    const f = hanging.f;
    hanging = null;
    if (info.result === 'miss') {
      stats.misses++;
      const contact = Math.abs(info.dx) < W;
      const dir = Math.sign(info.dx) || 1;
      const rb = getRubble();
      if (rb) {
        // Fizikle: kat kulenin kenarına çarpıp kendi ağırlığıyla devrilir
        rb.setStump(stumpFrom(vis.length - 1));
        rb.addFloor(f, new THREE.Vector3(f.group.position.x, ty + 0.02, 0), f.group.rotation.z,
          new THREE.Vector3(dir * 0.6, -impact, 0), -dir * 0.4);
      } else debris.push({
        f,
        pos: new THREE.Vector3(f.group.position.x, ty, 0),
        vel: new THREE.Vector3(dir * (contact ? 2.5 : 1) + 0, contact ? 1 : -impact, 0),
        rotZ: f.group.rotation.z,
        angVel: contact ? -dir * 2.2 : -dir * 0.3,
        t: 0,
        grounded: false,
        delay: 0,
      });
      if (contact) dust.burstRing(twx + info.dx * 0.5, ty, W * 0.6, D, 0.6);
      audio.playFall();
      audio.playThud(0.4);
      react('miss');
      series = 1;
      ui.series(series);
      ui.alignResult(null);
      ui.flash(`Kat düştü! Can: ${Math.max(0, tower.lives)}`, 'bad');
      ui.update(tower, best);
      if (tower.over) beginEnd(2.5);
      else spawnTimer = CFG.nextFloorDelay + 0.4;
      return;
    }

    // Yerleşti
    vis.push(f);
    if (rubble && rubble.count > 0) rubble.setStump(stumpFrom(vis.length - 1));
    f.shake = 0;
    stats.floors = tower.floors.length - 1;
    stats.maxFloors = Math.max(stats.maxFloors, stats.floors);
    if (info.result === 'perfect') stats.perfects++;
    // Hizalama yüzdesi ve Jilet Serisi: seri çarpanı kat puanını büyütür
    const pct = alignPct(info.dx);
    const tier = alignTier(pct);
    info.pct = pct;
    info.tier = tier.key;
    const bonus = Math.round(info.gained * (series - 1));
    tower.score += bonus;
    info.gained += bonus;
    series = nextSeries(series, tier.key);
    stats.alignSum = (stats.alignSum || 0) + pct;
    stats.landed = (stats.landed || 0) + 1;
    if (tier.key === 'mukemmel') hitStop = 0.07;
    ui.series(series);
    ui.alignResult(tier, pct);
    const strength = info.jolt;
    // Sarsıntıyı aşağı ilet
    for (let i = vis.length - 1, k = 0; i >= 1 && k < 30; i--, k++) {
      vis[i].shake = Math.max(vis[i].shake || 0, strength * Math.pow(0.85, k));
    }
    camShake = Math.max(camShake, Math.min(1.2, strength * 0.5));
    const seamX = tower.floors[tower.floors.length - 1].x + bendOffset(tower.lean, ty, bendScale(tower.floors.length));
    dust.burstRing(seamX, ty, W, D, info.result === 'perfect' ? 0.25 : strength);
    audio.playThud(strength);
    if (info.result === 'perfect') {
      audio.playApplause();
      ui.flash(tower.combo > 1 ? `KUSURSUZ! x${tower.combo}` : 'KUSURSUZ!', 'good');
    } else if (tier.nearMiss) {
      ui.flash(`KIL PAYI! %${pct}`, 'near');
    }
    ui.popScore(info.gained, toScreen(seamX, ty + H));
    const kind = reactionForLanding(info);
    if (kind) {
      const chance = kind === 'perfect' ? 0.75 : 0.9;
      if (Math.random() < chance || bot) react(kind);
    }
    ui.update(tower, best);
    if (info.collapseAt >= 0) {
      collapse(info.collapseAt);
      return;
    }
    spawnTimer = CFG.nextFloorDelay;
  }

  function react(kind) {
    street.react(kind);
    if (residents.trigger(kind, vis, tower.lean)) {
      reactionsSeen[kind]++;
      audio.playPop();
    }
  }

  function collapse(at) {
    // at: destek katı; üstündekiler düşer
    const n = tower.floors.length;
    let sum = 0;
    for (let i = at + 1; i < n; i++) sum += tower.floors[i].x;
    const com = sum / Math.max(1, n - at - 1);
    const dir = Math.sign(com - tower.floors[at].x) || Math.sign(tower.lean) || 1;
    const rb = getRubble();
    if (rb) rb.setStump(stumpFrom(at));
    for (let i = at + 1, k = 0; i < vis.length; i++, k++) {
      const f = vis[i];
      if (rb) {
        // Üst kısım ağırlık merkezi yönünde devrilir; yukarıdakiler daha hızlı savrulur
        rb.addFloor(f, f.group.position.clone(), f.group.rotation.z,
          new THREE.Vector3(dir * (0.9 + k * 0.32), -0.5, (Math.random() - 0.5) * 0.8),
          -dir * (0.35 + k * 0.035), (Math.random() - 0.5) * 0.2);
        continue;
      }
      debris.push({
        f,
        pos: f.group.position.clone(),
        vel: new THREE.Vector3(dir * (1 + k * 0.35), 0, (Math.random() - 0.5) * 1.5),
        rotZ: f.group.rotation.z,
        angVel: -dir * (0.5 + k * 0.08 + Math.random() * 0.3),
        t: 0,
        grounded: false,
        delay: k * 0.04,
      });
    }
    vis.length = at + 1;
    tower.floors.length = at + 1;
    tower.over = true;
    audio.playCrash();
    camShake = 1.5;
    residents.clear();
    react('collapse');
    ui.flash('BİNA YIKILIYOR!', 'bad');
    beginEnd(rb ? 5 : 4); // moloz yere inip toz kalkana kadar
  }

  function beginEnd(delay) {
    mode = 'collapsing';
    overTimer = delay;
  }

  function endGame() {
    mode = 'over';
    const floors = stats.floors;
    if (tower.score > best) {
      best = tower.score;
      saveBest(best);
    }
    ui.showOver(true, { score: tower.score, floors, best });
    if (bot) setTimeout(() => window.__game && start(), 1500);
  }

  // ---- Güncelleme ----
  function update(dt) {
    time += dt;
    const n = tower.floors.length - 1;
    const wind = Math.sin(time * 0.3) * 0.6 + Math.sin(time * 1.1 + 1) * 0.4;

    if (mode === 'playing' || mode === 'collapsing') {
      // Vinç
      const { omega } = swingParams(n);
      swingPhase += omega * dt;
      dropPhase += 0.7 * dt;
      const top = tower.floors[tower.floors.length - 1];
      centerX += (top.x - centerX) * (1 - Math.exp(-1.5 * dt));

      stepSway(tower, dt, CFG, wind);
      swayCooldown -= dt;
      if (mode === 'playing') {
        if (Math.abs(tower.lean) > CFG.leanWarn && swayCooldown <= 0 && n >= 2) {
          swayCooldown = 5;
          react('sway');
          audio.playCreak(1);
        }
        if (leanCollapsed(tower) && n >= 2) {
          collapse(Math.max(0, Math.floor(n * 0.4)));
        }
      }

      if (mode === 'playing' && !hanging) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) spawnHanging();
      }
    }

    // Asılı / düşen kat
    const hs = hookState();
    const ty = topY();
    if (hanging) {
      const g = hanging.f.group;
      if (hanging.phase === 'hanging') {
        hanging.x = hs.x;
        hanging.y = ty + hs.dh;
        g.position.set(hanging.x, hanging.y, 0);
        g.rotation.z = THREE.MathUtils.clamp(-hs.acc * 0.004, -0.08, 0.08);
        if (bot && mode === 'playing') botThink(hs);
      } else {
        hanging.vy -= CFG.gravity * dt;
        hanging.x += hanging.vx * dt;
        hanging.y += hanging.vy * dt;
        g.rotation.z *= Math.exp(-4 * dt);
        g.position.set(hanging.x, hanging.y, 0);
        if (hanging.y <= ty) {
          hanging.y = ty;
          g.position.y = ty;
          land(-hanging.vy);
        }
      }
    }

    // Kule görseli (bükülme + titreme)
    const norm = bendScale(tower.floors.length);
    for (let i = 1; i < vis.length; i++) {
      const f = vis[i];
      const yc = i * H + H / 2;
      f.shake *= Math.exp(-2.5 * dt);
      const jit = (Math.random() - 0.5) * f.shake * 0.06;
      f.group.position.set(tower.floors[i].x + bendOffset(tower.lean, yc, norm) + jit, i * H, 0);
      f.group.rotation.z = -bendAngle(tower.lean, yc, norm);
    }

    // Çamaşır/perde/saksı (yalnız üstteki katlar)
    const windAmt = n >= CFG.windStartFloor ? Math.abs(wind) * 0.35 : 0.08;
    const from = Math.max(1, vis.length - 12);
    for (let i = 1; i < vis.length; i++) {
      const f = vis[i];
      const near = i >= from;
      for (const d of f.details) d.visible = near || d === f.details[0] || d === f.details[1];
      if (!near) continue;
      animateFloorDetails(f, windAmt + 0.06 + f.shake * 1.1);
    }
    if (hanging) animateFloorDetails(hanging.f, 0.25 + windAmt);

    // Enkaz
    if (rubble) rubble.step(dt);
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      if (d.delay > 0) {
        d.delay -= dt;
        continue;
      }
      d.t += dt;
      if (!d.grounded) {
        d.vel.y -= CFG.gravity * dt;
        d.pos.addScaledVector(d.vel, dt);
        d.rotZ += d.angVel * dt;
        if (d.pos.y <= 0) {
          d.pos.y = 0;
          d.grounded = true;
          dust.burstGround(d.pos.x, d.pos.z, 1);
          audio.playThud(1.5);
          camShake = Math.max(camShake, 0.6);
        }
      } else {
        d.vel.multiplyScalar(Math.exp(-3 * dt));
        d.pos.x += d.vel.x * dt;
        const target = Math.round(d.rotZ / (Math.PI / 2)) * (Math.PI / 2);
        d.rotZ += (target - d.rotZ) * (1 - Math.exp(-5 * dt));
        // Yan yatınca merkez yüksekliği W/2'ye oturur
        const side = Math.abs(Math.sin(d.rotZ));
        d.pos.y = side * (W / 2 - H / 2) * 0.5;
        if (d.t > 9) d.pos.y -= (d.t - 9) * 3;
      }
      d.f.group.position.copy(d.pos);
      d.f.group.rotation.z = d.rotZ;
      if (d.t > 10) {
        disposeFloor(d.f);
        debris.splice(i, 1);
      }
    }

    if (mode === 'collapsing') {
      overTimer -= dt;
      if (overTimer <= 0) endGame();
    }

    // Hedef gölgesi (yalnız asılıyken; yatay sürüklenme hesaba katılmaz, oyuncu bunu kendisi okur)
    marker.visible = !!hanging && hanging.phase === 'hanging';
    if (marker.visible) {
      marker.position.set(hanging.x, ty + 0.04, 0);
      const over = Math.abs(hanging.x - topWorldX()) <= CFG.perfectTol;
      marker.material.color.setHex(over ? 0x1e7a3c : 0x10141c);
      marker.material.opacity = over ? 0.45 : 0.28;
      const pct = alignPct(hanging.x - topWorldX());
      const tier = alignTier(pct);
      laserMat.color.setHex(TIER_COLOR[tier.key]);
      const h = Math.max(0.1, hanging.y - ty);
      for (let i = 0; i < 2; i++) {
        lasers[i].visible = true;
        lasers[i].scale.y = h;
        lasers[i].position.set(hanging.x + (i ? 1 : -1) * (W / 2 - 0.08), ty + h / 2, D / 2 + 0.1);
      }
      if (pct !== livePct) {
        livePct = pct;
        ui.meter(pct, tier);
      }
    } else {
      lasers[0].visible = lasers[1].visible = false;
      if (livePct !== -1) {
        livePct = -1;
        ui.meter(-1);
      }
    }

    // Vinç görseli
    const jibY = ty + CFG.dropHeightMax + H + 5;
    const hookY = (hanging && hanging.phase === 'hanging' ? hanging.y : ty + hs.dh) + H + 1.6;
    crane.update(jibY, hs.x, hookY, hanging && hanging.phase === 'hanging' ? hanging.f.group : null, W, D);

    dust.update(dt);
    residents.update(dt, time);
    street.update(dt);
    updateCamera(dt, n);
    env.update(dt, camera.position.y, Math.min(1, n / 30));
  }

  function animateFloorDetails(f, strength) {
    for (const c of f.cloths) animateHanging(c, time, strength);
    for (const c of f.curtains) animateHanging(c, time, strength * 0.6);
    if (f.pot) f.pot.rotation.z = Math.sin(time * 22) * f.shake * 0.25;
  }

  function botThink(hs) {
    const tf = Math.sqrt((2 * hs.dh) / CFG.gravity);
    const pred = hs.x + hs.v * 0.25 * tf;
    // Kule eğimi düzeltmesi (chaos değilse)
    let target = topWorldX() + botOffset;
    if (!chaos && tower.floors.length > 3) target -= tower.lean * 20;
    if (Math.abs(pred - target) < 0.12) drop();
  }

  function updateCamera(dt, n) {
    const aspect = camera.aspect;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    let target, pos;
    if (mode === 'title') {
      const a = time * 0.08;
      target = new THREE.Vector3(0, 8, 0);
      pos = new THREE.Vector3(Math.sin(a) * 45, 14, Math.cos(a) * 45);
    } else {
      const ty = topY();
      const tx = topWorldX() * 0.5;
      // Dikey: 3 kat aşağıdaki karakterden kancaya kadar (~22 m); yatay: vinç salınımı (±15 m)
      target = new THREE.Vector3(tx, Math.max(5, ty + 1.5), 0);
      const needHalfH = 12.5;
      const needHalfW = 15;
      const dist = Math.max(needHalfH / tanHalf, needHalfW / (tanHalf * aspect)) + 4;
      const az = 0.35 * Math.sin(time * 0.13);
      pos = new THREE.Vector3(
        tx + Math.sin(az) * dist,
        target.y + 8, // kuşbakışı: mahallenin çatıları ve iniş alanı görünsün
        Math.cos(az) * dist
      );
    }
    const k = 1 - Math.exp(-2.2 * dt);
    camTarget.lerp(target, k);
    camPos.lerp(pos, k);
    camShake *= Math.exp(-4 * dt);
    camera.position.copy(camPos);
    if (camShake > 0.01) {
      camera.position.x += (Math.random() - 0.5) * camShake * 0.8;
      camera.position.y += (Math.random() - 0.5) * camShake * 0.8;
    }
    camera.lookAt(camTarget);
  }

  const tmpV = new THREE.Vector3();
  function toScreen(x, y) {
    tmpV.set(x, y, D / 2).project(camera);
    return { x: (tmpV.x * 0.5 + 0.5) * overlay.clientWidth, y: (-tmpV.y * 0.5 + 0.5) * overlay.clientHeight };
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    post.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // ---- Döngü ----
  let last = performance.now();
  const fps = { frames: 0, acc: 0, avg: 0, samples: [] };
  function frame(now) {
    const raw = (now - last) / 1000;
    last = now;
    const dt = Math.min(0.05, raw);
    if (!paused) {
      // Sabit adımlı alt adımlar (fizik kararlılığı)
      let simDt = dt;
      if (hitStop > 0) {
        // Hit-stop: mükemmel inişte dünya bir anlığına donar (bot hızını bozmasın diye kısa)
        const used = Math.min(hitStop, simDt);
        hitStop -= used;
        simDt -= used;
      }
      const steps = Math.max(1, Math.ceil(simDt / (1 / 60)));
      if (simDt > 0) for (let i = 0; i < steps; i++) update(simDt / steps);
    }
    post.render(1 / 60);
    fps.frames++;
    fps.acc += raw;
    if (fps.acc >= 1) {
      const v = fps.frames / fps.acc;
      fps.samples.push(v);
      if (fps.samples.length > 120) fps.samples.shift();
      fps.avg = fps.samples.reduce((a, b) => a + b, 0) / fps.samples.length;
      fps.frames = 0;
      fps.acc = 0;
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setPaused(true);
  });

  function setPaused(p) {
    if (mode !== 'playing' && p) return;
    paused = p;
    ui.showPause(p);
  }

  reset();
  resize();
  requestAnimationFrame(frame);
  if (bot) start();

  const api = {
    start,
    drop,
    restart: start,
    get mode() {
      return mode;
    },
    get paused() {
      return paused;
    },
    togglePause: () => setPaused(!paused),
    // Test: rAF kısılsa bile simülasyonu sabit adımla ilerletir (görüntü sonda bir kez çizilir)
    simulate(seconds) {
      for (let t = 0; t < seconds; t += 1 / 60) update(1 / 60);
      post.render(1 / 60);
    },
    get tower() {
      return tower;
    },
    stats,
    get series() {
      return series;
    },
    reactionsSeen,
    fps,
    sceneFloorCount: () => vis.length,
    physics: () => (rubble ? { floors: rubble.count, chunks: rubble.chunkCount, bodies: rubble.bodyCount } : { ready: physicsReady() }),
    // Test: kırılma noktasını zorla (kabul ölçümü için)
    forceCollapse(at) {
      if (mode === 'playing' && at >= 0 && at < vis.length - 1) collapse(at);
    },
    // Test: tek karenin (güncelle + çiz) süresi, ms
    frameCost(n = 60) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const t0 = performance.now();
        update(1 / 60);
        post.render(1 / 60);
        renderer.getContext().finish();
        out.push(performance.now() - t0);
      }
      out.sort((a, b) => a - b);
      return { p50: out[Math.floor(n * 0.5)], p95: out[Math.floor(n * 0.95)], max: out[n - 1] };
    },
    post,
    street,
    scene,
    camera,
    get drawCalls() {
      return renderer.info.render.calls;
    },
    renderInfo: () => ({ ...renderer.info.memory, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
  };
  return api;
}

function loadBest() {
  try {
    return Number(localStorage.getItem('mahalleKulesi.best')) || 0;
  } catch {
    return 0;
  }
}
function saveBest(v) {
  try {
    localStorage.setItem('mahalleKulesi.best', String(v));
  } catch {
    /* gizli mod vb. */
  }
}
