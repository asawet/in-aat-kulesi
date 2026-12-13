// Tüm ayar değerleri tek yerde. Birimler: metre, saniye.
export const CFG = {
  floorW: 8,
  floorD: 6,
  floorH: 3,
  gravity: 20,

  perfectTol: 0.3,
  hardImpactSpeed: 17.5,
  dustOffsetRatio: 0.18,
  refImpactSpeed: 12,

  // Vinç
  swingAmpBase: 6.5,
  swingAmpPerFloor: 0.18,
  swingAmpMax: 11,
  swingOmegaBase: 1.15,
  swingOmegaPerFloor: 0.035,
  swingOmegaMax: 2.5,
  dropHeightMin: 5,
  dropHeightMax: 9,

  // Esneme
  bendNorm: 30,
  springK0: 6.0,
  springSoftenPerFloor: 0.07,
  damping: 1.1,
  comLeanGain: 0.06,
  impulseGain: 0.0015,
  windStartFloor: 10,
  windForce: 0.006,
  leanWarn: 0.045,
  leanCollapse: 0.09,

  lives: 3,
  scorePerFloor: 10,
  perfectBonus: 5,
  nextFloorDelay: 0.5,
};
