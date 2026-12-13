// Saf oyun mantığı: Three.js'e bağımlı değil, başsız test edilir.
import { CFG } from './config.js';

export function createTowerState(cfg = CFG) {
  return {
    // floors[0] zemin kat (dükkân), x=0'da sabit
    floors: [{ x: 0 }],
    lean: 0,
    leanVel: 0,
    score: 0,
    combo: 0,
    lives: cfg.lives,
    misses: 0,
    over: false,
  };
}

/** Kat sayısına göre vinç salınımı. */
export function swingParams(n, cfg = CFG) {
  return {
    amp: Math.min(cfg.swingAmpBase + n * cfg.swingAmpPerFloor, cfg.swingAmpMax),
    omega: Math.min(cfg.swingOmegaBase + n * cfg.swingOmegaPerFloor, cfg.swingOmegaMax),
  };
}

/** Bükülme ölçeği: bina yüksekliği (en az bendNorm). */
export function bendScale(nFloors, cfg = CFG) {
  return Math.max(cfg.bendNorm, nFloors * cfg.floorH);
}
/** Yüksekliği y olan noktanın esneme kaynaklı yatay kayması. */
export function bendOffset(lean, y, norm = CFG.bendNorm) {
  return (lean * y * y) / (2 * norm);
}
export function bendAngle(lean, y, norm = CFG.bendNorm) {
  return (lean * y) / norm;
}

/**
 * İnişi sınıflandırır.
 * dx: düşen katın, alttaki katın o anki (bükülmüş) merkezine göre kayması.
 */
export function classifyLanding(dx, impactSpeed, cfg = CFG) {
  const adx = Math.abs(dx);
  const offsetRatio = adx / cfg.floorW;
  let result;
  if (adx <= cfg.perfectTol) result = 'perfect';
  else if (adx <= cfg.floorW / 2) result = 'placed';
  else result = 'miss';
  const jolt =
    result === 'perfect'
      ? (impactSpeed / cfg.refImpactSpeed) * 0.25
      : (impactSpeed / cfg.refImpactSpeed) * (0.4 + 2.5 * offsetRatio);
  return {
    result,
    offsetRatio,
    jolt,
    hard: impactSpeed > cfg.hardImpactSpeed,
    dusty: offsetRatio > cfg.dustOffsetRatio,
  };
}

/**
 * Ağırlık merkezi kontrolü. Yıkılmanın başladığı destek katının indeksini,
 * ya da -1 döndürür. floors[i].x mantıksal (esnemesiz) konumdur.
 */
export function findCollapse(floors, cfg = CFG) {
  const half = cfg.floorW / 2;
  let sum = 0;
  let count = 0;
  // Üstten aşağı: i katının üstündeki yükün ağırlık merkezi
  for (let i = floors.length - 1; i >= 1; i--) {
    sum += floors[i].x;
    count++;
    const com = sum / count;
    if (Math.abs(com - floors[i - 1].x) > half) return i - 1;
  }
  return -1;
}

/** Zemin kata göre toplam ağırlık merkezi kayması (zemin hariç). */
export function comOffset(floors) {
  if (floors.length < 2) return 0;
  let s = 0;
  for (let i = 1; i < floors.length; i++) s += floors[i].x - floors[0].x;
  return s / (floors.length - 1);
}

export function springK(n, cfg = CFG) {
  return cfg.springK0 / (1 + n * cfg.springSoftenPerFloor);
}

/** Esneme durumunu dt kadar ilerletir. wind: [-1,1] arası anlık rüzgâr. */
export function stepSway(state, dt, cfg = CFG, wind = 0) {
  const n = state.floors.length - 1;
  const k = springK(n, cfg);
  const eq = (cfg.comLeanGain * comOffset(state.floors)) / (cfg.floorW / 2);
  const windAcc = n >= cfg.windStartFloor ? wind * cfg.windForce * k : 0;
  const acc = -k * (state.lean - eq) - cfg.damping * state.leanVel + windAcc;
  state.leanVel += acc * dt;
  state.lean += state.leanVel * dt;
  return state.lean;
}

/** Oturan kattan gelen esneme darbesi. */
export function applyLandingImpulse(state, dx, impactSpeed, cfg = CFG) {
  // Yay yükseldikçe yumuşadığı için aynı darbe yüksek binayı daha çok sallar
  state.leanVel += cfg.impulseGain * dx * impactSpeed;
}

/** Puanı ve komboyu günceller; kazanılan puanı döndürür. */
export function scoreLanding(state, result, cfg = CFG) {
  if (result === 'miss') {
    state.combo = 0;
    return 0;
  }
  let gained = cfg.scorePerFloor;
  if (result === 'perfect') {
    state.combo += 1;
    gained += cfg.perfectBonus * state.combo;
  } else {
    state.combo = 0;
  }
  state.score += gained;
  return gained;
}

/**
 * Bir inişin tüm mantığını uygular. Görsel taraf, dönen nesneye bakarak efektleri seçer.
 * landX: katın dünyadaki x konumu; topWorldX: üst katın o anki bükülmüş x konumu.
 */
export function resolveLanding(state, landX, topWorldX, impactSpeed, cfg = CFG) {
  let dx = landX - topWorldX;
  const info = classifyLanding(dx, impactSpeed, cfg);
  const top = state.floors[state.floors.length - 1];
  const y = state.floors.length * cfg.floorH;
  if (info.result === 'perfect') dx = 0;
  if (info.result === 'miss') {
    state.misses += 1;
    state.lives -= 1;
    if (state.lives <= 0) state.over = true;
  } else {
    // Mantıksal konum = üst katın mantıksal konumu + kayma (esneme düşülmüş)
    const logicalX = top.x + dx;
    state.floors.push({ x: logicalX });
    if (info.result === 'perfect') state.leanVel *= 0.5;
    else applyLandingImpulse(state, dx, impactSpeed, cfg);
  }
  info.dx = dx;
  info.gained = scoreLanding(state, info.result, cfg);
  info.y = y;
  const c = info.result === 'miss' ? -1 : findCollapse(state.floors, cfg);
  info.collapseAt = c;
  if (c >= 0) state.over = true;
  return info;
}

/** Esneme sınırı aşıldı mı? */
export function leanCollapsed(state, cfg = CFG) {
  return Math.abs(state.lean) > cfg.leanCollapse;
}
