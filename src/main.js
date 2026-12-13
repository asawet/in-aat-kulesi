import { createGame } from './game.js';
import { loadAssets } from './assets.js';
import { initAudio, setMuted, muted } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const bot = params.has('bot');
const chaos = params.has('chaos');

const ui = {
  update(tower, best) {
    $('floors').textContent = tower.floors.length - 1;
    $('score').textContent = tower.score;
    $('lives').textContent = '■'.repeat(Math.max(0, tower.lives)) + '□'.repeat(Math.max(0, 3 - tower.lives));
    $('best').textContent = Math.max(best, tower.score);
  },
  flash(text, kind) {
    const el = $('flash');
    el.textContent = text;
    el.className = '';
    void el.offsetWidth; // animasyonu yeniden başlat
    el.className = `show ${kind}`;
  },
  popScore(points, p) {
    if (!points) return;
    const el = document.createElement('div');
    el.className = 'pop';
    el.textContent = `+${points}`;
    el.style.left = `${p.x}px`;
    el.style.top = `${p.y}px`;
    $('overlay').appendChild(el);
    setTimeout(() => el.remove(), 1000);
  },
  // Canlı hizalama metresi: pct<0 gizler
  meter(pct, tier) {
    const box = $('align');
    if (pct < 0) {
      box.classList.remove('live');
      return;
    }
    box.classList.add('live');
    this._live = { pct, tier };
    if (box.classList.contains('result')) return; // sonuç gösterilirken ibreyi ezme
    box.dataset.tier = tier.key;
    $('alignNeedle').style.left = `${pct}%`;
    $('alignLabel').textContent = `HİZALAMA %${pct}`;
  },
  // İniş sonucu: "HİZALAMA: MÜKEMMEL (%94)"
  alignResult(tier, pct) {
    const box = $('align');
    clearTimeout(this._alignT);
    if (!tier) {
      box.classList.remove('result');
      return;
    }
    box.dataset.tier = tier.key;
    $('alignNeedle').style.left = `${pct}%`;
    $('alignLabel').textContent = `HİZALAMA: ${tier.label} (%${pct})`;
    box.classList.remove('result');
    void box.offsetWidth;
    box.classList.add('result');
    this._alignT = setTimeout(() => {
      box.classList.remove('result');
      if (this._live && box.classList.contains('live')) this.meter(this._live.pct, this._live.tier);
    }, 1300);
  },
  series(v) {
    $('series').textContent = `×${v.toFixed(2).replace(/0$/, '')}`;
    const b = $('seriesBox');
    b.classList.toggle('hot', v >= 1.6);
    b.classList.toggle('on', v > 1);
  },
  showTitle(v) {
    $('title').classList.toggle('hidden', !v);
  },
  showOver(v, r) {
    $('over').classList.toggle('hidden', !v);
    if (v && r) {
      $('overTitle').textContent = r.floors >= 10 ? 'Mahalle seninle gurur duyuyor!' : 'Şantiye kapandı!';
      $('overFloors').textContent = r.floors;
      $('overScore').textContent = r.score;
      $('overBest').textContent = r.best;
    }
  },
  showPause(v) {
    $('pause').classList.toggle('hidden', !v);
  },
};

const startBtn = $('startBtn');
startBtn.disabled = true;
startBtn.textContent = 'Yükleniyor… 0%';
try {
  await loadAssets((p) => (startBtn.textContent = `Yükleniyor… ${Math.round(p * 100)}%`));
} catch (err) {
  console.warn('Modeller yüklenemedi, yer tutucu kullanılıyor', err);
}
startBtn.disabled = false;
startBtn.textContent = 'Şantiyeye gir';
const game = createGame({ canvas: $('c'), overlay: $('overlay'), ui, bot, chaos });
window.__game = game;
if (bot) ui.showTitle(false);

function primary() {
  initAudio();
  if (game.paused) return game.togglePause();
  if (game.mode === 'title') return game.start();
  if (game.mode === 'over') return game.restart();
  game.drop();
}

$('startBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  initAudio();
  game.start();
});
$('againBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  initAudio();
  game.restart();
});
$('pause').addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  game.togglePause();
});
$('mute').addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  initAudio();
  setMuted(!muted);
  $('mute').textContent = muted ? '🔇' : '🔊';
});
$('c').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  primary();
});
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    primary();
  } else if (e.code === 'KeyP') {
    game.togglePause();
  } else if (e.code === 'KeyM') {
    initAudio();
    setMuted(!muted);
    $('mute').textContent = muted ? '🔇' : '🔊';
  }
});
