# STATUS — 2026-12-13

## Güncel hedef
SPEC v2 (Amasyalı Müteahhit). M1 görsel ✓, M2 hizalama ve his ✓. Sıradaki: M3 Rapier yıkılma.

## Bitenler
- Prototip: vinç → bırak → iniş, ağırlık merkezi yıkılması, esneme, rüzgâr, 3 can, mahalleli tepkileri, toz, sesler.
- M1: Blender kat modülleri (3 varyant + çatı, `tools/blender/build_floor.py` → `public/models/floors.glb`),
  Gemini ile üretilen dikişsiz dokular, sıva/tuğla/kir shader'ı, kiremit çatılı bitişik nizam mahalle, altın saat ışığı.
- M2 (`src/alignment.js`): hizalama yüzdesi ve kademe (MÜKEMMEL ≥90 / ORTA / KÖTÜ <60), canlı HUD metresi
  + "HİZALAMA: MÜKEMMEL (%94)" etiketi, Jilet Serisi ×1.0→×2.2 rozeti, lazer rehber (yeşil/turuncu/kırmızı),
  70 ms hit-stop, "KIL PAYI! %88" yazısı. Ses düğmesi mobilde 44 px.

## Son test sonuçları (kanıt)
- `npm test` 24/24, `npm run build` 0 uyarı (Opus).
- Bot `?bot=1` + `__game.simulate(60)`: 23 kat, 0 kaçırma, 23 mükemmel, seri ×2.2, 3600 adım 1.08 s'de (Opus).
- Chaos (120 s simülasyon, 5 oyun): üç kademe de görüldü; tepkiler mükemmel 6, sert 9, toz 13, sallantı 6, kaçırma 1, yıkılma 4; sahne = mantık kat sayısı.
- Mobil 390×844: HUD taşmıyor (374/374 px), ses düğmesi ≥44 px.
- Görsel QA (Neon-high, qa/m2-*.jpg): etiket okunmuyordu → koyu zemin; ibre sonucu eziyordu → düzeltildi;
  lazer silikti → kalınlaştı + beyaz çekirdek; mükemmel bölgesi + seri başlığı kontrastı artırıldı.
- Not: Chrome penceresi arka plandayken rAF ~1 FPS'e düşüyor (oyun hatası değil); FPS ölçümü ön planda yapılmalı.

## Bilinen eksikler
- Kıl payı (86–89) chaos botunda hiç tetiklenmedi; elle denenmeli.
- Enkaz katlar birbirinin içinden geçebilir (M3 Rapier çözecek).
- Ekonomi/₺, bahşiş, kontrat, menü yok (M4).
- Gerçek telefonda dokunmatik test yapılmadı.

## Onay bekleyenler
- Oyun adı: "Amasyalı Müteahhit: Toz Koparan" (sayfa başlığı hâlâ "Mahalle Kulesi").
- Kendi varlıklarımızın lisansı (öneri: CC BY 4.0 ya da "tüm hakları saklı").
- GitHub'a push / GitHub Pages yayını. Commit yazar alanında ad ve e-posta görünür.

## Kullanıcının denemesi gerekenler
1. `npm run dev` → http://localhost:5180 → alttaki metreye bakarak bırak: %90 eşiği adil mi?
2. Jilet Serisi ×2.2'ye çıkınca heyecan veriyor mu, rozet dikkat çekiyor mu?
3. Lazer çizgileri yardımcı mı, kalabalık mı?
4. Hit-stop (mükemmelde kısa donma) hissediliyor mu, rahatsız ediyor mu?

## Sıradaki adım
M3: `@dimforge/rapier3d-compat` lisansını doğrula (Apache-2.0) → yalnız yıkılma için dinamik gövdeler, moloz, test + bot + commit.
