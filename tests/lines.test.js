import { describe, it, expect } from 'vitest';
import { LINES, SPEAKER, createLinePicker, correctionWord, reactionForLanding } from '../src/lines.js';

describe('replikler', () => {
  it('her tepki türünde en az 3 replik ve konuşmacı var', () => {
    for (const k of Object.keys(LINES)) {
      expect(LINES[k].length).toBeGreaterThanOrEqual(3);
      expect(SPEAKER[k].length).toBeGreaterThan(0);
    }
  });
  it('aynı replik art arda gelmez', () => {
    const seq = [0, 0, 0, 0, 0.5, 0.5];
    let i = 0;
    const pick = createLinePicker(() => seq[i++ % seq.length]);
    const a = pick('dust');
    const b = pick('dust');
    expect(a).not.toBe(b);
  });
  it('sallantı yönü eğime göre', () => {
    expect(correctionWord(0.05)).toBe('sola');
    expect(correctionWord(-0.05)).toBe('sağa');
    const pick = createLinePicker(() => 0);
    expect(pick('sway', 0.05)).toContain('sola');
    expect(pick('sway', -0.05)).not.toContain('{dir}');
  });
  it('iniş → tepki önceliği', () => {
    expect(reactionForLanding({ result: 'miss' })).toBe('miss');
    expect(reactionForLanding({ result: 'placed', hard: true, dusty: true })).toBe('hard');
    expect(reactionForLanding({ result: 'placed', hard: false, dusty: true })).toBe('dust');
    expect(reactionForLanding({ result: 'perfect', hard: false, dusty: false })).toBe('perfect');
    expect(reactionForLanding({ result: 'perfect', hard: true, dusty: false })).toBe('perfect');
    expect(reactionForLanding({ result: 'placed', hard: false, dusty: false })).toBe(null);
  });
});
