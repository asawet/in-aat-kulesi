// Hizalama yüzdesi, kademe ve "Jilet Serisi" (saf, test edilir). SPEC v2 › Hizalama.
import { CFG } from './config.js';

export const SERIES_STEP = 0.15;
export const SERIES_MAX = 2.2;

/** Kayma (m) → hizalama yüzdesi 0..100. */
export function alignPct(dx, cfg = CFG) {
  const r = Math.abs(dx) / (cfg.floorW / 2);
  return Math.max(0, Math.round(100 * (1 - r)));
}

/** Yüzde → kademe bilgisi. */
export function alignTier(pct) {
  if (pct >= 90) return { key: 'mukemmel', label: 'MÜKEMMEL', rent: 1.5 };
  if (pct >= 60) return { key: 'orta', label: 'ORTA', rent: 1.0, nearMiss: pct >= 86 };
  return { key: 'kotu', label: 'KÖTÜ', rent: 0.45, repair: 0.15 };
}

/** Seri çarpanını günceller: mükemmel +0.15 (en çok 2.2), orta bir kademe düşer, kötü sıfırlar. */
export function nextSeries(series, tierKey) {
  if (tierKey === 'mukemmel') return Math.min(SERIES_MAX, +(series + SERIES_STEP).toFixed(2));
  if (tierKey === 'orta') return Math.max(1, +(series - SERIES_STEP).toFixed(2));
  return 1;
}
