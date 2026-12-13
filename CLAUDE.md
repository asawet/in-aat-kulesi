# Mahalle Kulesi — proje kuralları

Oturum başında sırayla oku: bu dosya → `STATUS.md` → `KARARLAR.md` → gerekirse `SPEC.md`.
Konsept kaynağı: `docs/konsept.md` (kullanıcının dosyası; kurallarına uyulur). Genel iş akışı: `oyun-orkestrasyon` skill'i.

## Teknoloji
- Three.js (r187) + Vite 8, düz JavaScript (ES modül). React yok, TypeScript yok.
- Fizik: kendi deterministik modelimiz (`src/tower.js`). Rapier yok (bkz. KARARLAR).
- Ses: WebAudio sentezi (`src/audio.js`), ses dosyası yok.
- Test: Vitest (yalnız `tests/`, saf mantık).
- 3D modeller (onaydan sonra): Blender 5.3 (MCP) → `.glb` → `public/models/`.

## Klasörler
- `src/config.js`: tüm ayar sayıları
- `src/tower.js`: iniş, ağırlık merkezi, esneme, puan (saf)
- `src/lines.js`: replikler ve tepki seçimi (saf)
- `src/game.js`: döngü, sahne, kamera, yıkılma, bot
- `src/floorMesh.js`: kat ve dükkân modelleri (şimdilik prosedürel yer tutucu)
- `src/environment.js`, `crane.js`, `dust.js`, `residents.js`, `textures.js`, `audio.js`
- `src/people.js` (iskeletli karakter + klipler), `streetLife.js` (sokak hayatı), `props.js` (CC0 modelleri instanced'a hazırlama)
- `tools/bl_*.py`: CC0 paketlerini GLB'ye çeviren Blender arka plan betikleri (`blender -b --factory-startup --python ...`)
- `qa/`: test ekran görüntüleri (git dışı)

## Komutlar
- `npm run dev` → http://localhost:5180
- `npm test`, `npm run build` (uyarı/hata sıfır olmalı)
- Bot: `/?bot=1` (kusursuza oynar), `/?bot=1&chaos=1` (kasıtlı kayık/kaçırma, tepkileri dener)
- Konsol API: `window.__game` → `stats`, `reactionsSeen`, `fps.avg`, `tower`, `sceneFloorCount()`, `restart()`, `drop()`

## Yasaklar
- Ücretli servis/üretici yok (Tripo, Hunyuan, Hyper3D, Meshy vb.).
- GPL/AGPL/LGPL ve lisanssız kod yok; CC-BY-NC/ND/SA varlık yok. Her dış varlık `CREDITS.md`'ye.
- Var olan bir oyunun adını, karakterini, görselini kopyalama.
- Kullanıcı onayı olmadan push / yayın yok.
