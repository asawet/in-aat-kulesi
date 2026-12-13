import { describe, it, expect } from 'vitest';
import { CFG } from '../src/config.js';
import {
  createTowerState,
  classifyLanding,
  findCollapse,
  stepSway,
  resolveLanding,
  scoreLanding,
  leanCollapsed,
  swingParams,
} from '../src/tower.js';

describe('classifyLanding', () => {
  it('kusursuz, yerleşti, kaçtı sınırları', () => {
    expect(classifyLanding(0.2, 10).result).toBe('perfect');
    expect(classifyLanding(-0.3, 10).result).toBe('perfect');
    expect(classifyLanding(1.5, 10).result).toBe('placed');
    expect(classifyLanding(CFG.floorW / 2, 10).result).toBe('placed');
    expect(classifyLanding(CFG.floorW / 2 + 0.01, 10).result).toBe('miss');
  });
  it('sert ve tozlu bayrakları', () => {
    expect(classifyLanding(1, 18).hard).toBe(true);
    expect(classifyLanding(1, 12).hard).toBe(false);
    expect(classifyLanding(2, 10).dusty).toBe(true);
    expect(classifyLanding(1, 10).dusty).toBe(false);
  });
  it('sarsıntı kaymayla artar', () => {
    expect(classifyLanding(3, 12).jolt).toBeGreaterThan(classifyLanding(1, 12).jolt);
    expect(classifyLanding(0, 12).jolt).toBeLessThan(classifyLanding(1, 12).jolt);
  });
});

describe('findCollapse', () => {
  it('düz kule yıkılmaz', () => {
    const f = [{ x: 0 }, { x: 0 }, { x: 0.5 }, { x: -0.5 }];
    expect(findCollapse(f)).toBe(-1);
  });
  it('merdiven gibi kayan kule ağırlık merkezinden yıkılır', () => {
    // her kat 3 m sağa: tek tek kenarı aşmaz ama üst yük aşar
    const f = [{ x: 0 }, { x: 3 }, { x: 6 }, { x: 9 }];
    // 2. ve 3. katın ortak ağırlık merkezi (7.5) 1. katın kenarını (3+4) aşar
    expect(findCollapse(f)).toBe(1);
  });
  it('yalnız üst kısım taşarsa üstten yıkılır', () => {
    const f = [{ x: 0 }, { x: 0 }, { x: 0 }, { x: 3.5 }, { x: 7 }];
    expect(findCollapse(f)).toBe(2);
  });
});

describe('stepSway', () => {
  it('darbe sonrası sönümlenir', () => {
    const s = createTowerState();
    for (let i = 0; i < 5; i++) s.floors.push({ x: 0 });
    s.leanVel = 0.05;
    let peak = 0;
    for (let i = 0; i < 60 * 10; i++) {
      stepSway(s, 1 / 60);
      peak = Math.max(peak, Math.abs(s.lean));
    }
    expect(peak).toBeGreaterThan(0.005);
    expect(Math.abs(s.lean)).toBeLessThan(0.002);
  });
  it('kusursuz iniş sallanmayı yarıya indirir', () => {
    const s = createTowerState();
    s.leanVel = 0.04;
    resolveLanding(s, 0, 0, 10);
    expect(s.leanVel).toBeCloseTo(0.02);
  });
  it('kayık iniş, kayma yönünde darbe verir', () => {
    const s = createTowerState();
    resolveLanding(s, 2, 0, 15);
    expect(s.leanVel).toBeGreaterThan(0);
    const t = createTowerState();
    resolveLanding(t, -2, 0, 15);
    expect(t.leanVel).toBeLessThan(0);
  });
  it('kayık ağırlık merkezi kalıcı eğim yaratır', () => {
    const s = createTowerState();
    for (let i = 0; i < 5; i++) s.floors.push({ x: 2 });
    for (let i = 0; i < 60 * 20; i++) stepSway(s, 1 / 60);
    expect(s.lean).toBeGreaterThan(0.01);
    expect(leanCollapsed(s)).toBe(false);
  });
});

describe('resolveLanding + puan', () => {
  it('kusursuz iniş ortaya oturur ve kombo artar', () => {
    const s = createTowerState();
    const a = resolveLanding(s, 0.1, 0, 10);
    const b = resolveLanding(s, -0.2, 0, 10);
    expect(a.result).toBe('perfect');
    expect(s.floors[1].x).toBe(0);
    expect(s.combo).toBe(2);
    expect(b.gained).toBe(CFG.scorePerFloor + CFG.perfectBonus * 2);
  });
  it('3 kaçırmada oyun biter', () => {
    const s = createTowerState();
    resolveLanding(s, 10, 0, 10);
    resolveLanding(s, -10, 0, 10);
    expect(s.over).toBe(false);
    resolveLanding(s, 10, 0, 10);
    expect(s.over).toBe(true);
    expect(s.floors.length).toBe(1);
  });
  it('kaymış iniş komboyu sıfırlar', () => {
    const s = createTowerState();
    scoreLanding(s, 'perfect');
    scoreLanding(s, 'placed');
    expect(s.combo).toBe(0);
  });
  it('ağırlık merkezi taşınca yıkılma bildirilir', () => {
    const s = createTowerState();
    resolveLanding(s, 3, 0, 5);
    resolveLanding(s, 6, 3, 5);
    const r = resolveLanding(s, 9, 6, 5);
    expect(r.collapseAt).toBeGreaterThanOrEqual(0);
    expect(s.over).toBe(true);
  });
});

describe('swingParams', () => {
  it('yükseldikçe zorlaşır ama sınırlı', () => {
    expect(swingParams(20).omega).toBeGreaterThan(swingParams(0).omega);
    expect(swingParams(500).omega).toBe(CFG.swingOmegaMax);
    expect(swingParams(500).amp).toBe(CFG.swingAmpMax);
  });
});

describe('denge ölçeği', () => {
  it('en kötü tek iniş alçak binayı yıkmaz', () => {
    const s = createTowerState();
    s.floors.push({ x: 0 }, { x: 0 });
    resolveLanding(s, CFG.floorW / 2, 0, 19);
    let peak = 0;
    for (let i = 0; i < 60 * 4; i++) {
      stepSway(s, 1 / 60);
      peak = Math.max(peak, Math.abs(s.lean));
    }
    expect(peak).toBeLessThan(CFG.leanCollapse);
    expect(peak).toBeGreaterThan(CFG.leanWarn * 0.5);
  });
});
