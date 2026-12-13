import { describe, it, expect } from 'vitest';
import { alignPct, alignTier, nextSeries, SERIES_MAX } from '../src/alignment.js';
import { classifyLanding } from '../src/tower.js';
import { CFG } from '../src/config.js';

describe('hizalama', () => {
  it('yüzde sınırları', () => {
    expect(alignPct(0)).toBe(100);
    expect(alignPct(CFG.floorW / 2)).toBe(0);
    expect(alignPct(-0.4)).toBe(90);
    expect(alignPct(10)).toBe(0);
  });
  it('kademeler ve near-miss', () => {
    expect(alignTier(94).key).toBe('mukemmel');
    expect(alignTier(90).key).toBe('mukemmel');
    expect(alignTier(89).key).toBe('orta');
    expect(alignTier(87).nearMiss).toBe(true);
    expect(alignTier(70).nearMiss).toBe(false);
    expect(alignTier(59).key).toBe('kotu');
  });
  it('kusursuz oturuş eşiği mükemmel kademesiyle aynı', () => {
    // perfectTol içindeki her kayma ≥%90 olmalı
    expect(alignPct(CFG.perfectTol)).toBeGreaterThanOrEqual(90);
    expect(classifyLanding(CFG.perfectTol, 10).result).toBe('perfect');
  });
  it('Jilet Serisi', () => {
    let s = 1;
    for (let i = 0; i < 20; i++) s = nextSeries(s, 'mukemmel');
    expect(s).toBe(SERIES_MAX);
    expect(nextSeries(1.6, 'orta')).toBe(1.45);
    expect(nextSeries(1.0, 'orta')).toBe(1);
    expect(nextSeries(2.2, 'kotu')).toBe(1);
  });
});
