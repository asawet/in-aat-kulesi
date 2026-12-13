# STATUS — 2026-12-13

## Güncel hedef
Gerçekçilik turu (kullanıcı isteği: referans video + "kendini full kullan"). M1 ✓, M2 ✓, M3 ✓, R1–R3 ✓. Sıradaki: CC0 varlık indirme onayı → karakter/ağaç/HDRI; sonra M4 meta.

## Bitenler
- M2 hizalama: yüzde metresi, Jilet Serisi, lazer rehber, hit-stop, kıl payı (`src/alignment.js`).
- M3 Rapier (`src/physics.js`): yıkılmada dinamik katlar, beton moloz, kaçan kat devrilir; tembel yükleme, yedek basit model.
- R1–R3 gerçekçilik:
  - son işleme (`src/post.js`: N8AO, bloom, ACES, renk, vinyet, SMAA);
  - eskime shader'ı (`src/weathering.js`: akıntı, zemin kiri, solma);
  - Amasya panorama bandı (üretilmiş, puslu), dış kasaba halkası, uzak vinçler;
  - şantiye sahası (`src/site.js`); yaprak kartlı ağaçlar (`src/trees.js`), kümülüs bulutlar;
  - dükkânlı zemin katlar, pencere girintileri, çatıda güneş enerjisi/çanak/baca, avlular;
  - kat derzi + prefabrik "K-07" şablon numaraları; toprak tonlu palet.
- Gemini: video analizi `docs/video-analiz.md`, varlık araştırması `docs/varlik-arastirma.md`, görsel fark `docs/r1-gorsel-fark.md`, konsept görseller `qa/gen/konsept/`.

## Son test sonuçları (kanıt)
- `npm test` 24/24, `npm run build` 0 uyarı (Opus).
- Bot `simulate(60)`: 23 kat, 0 kaçırma, sahne = mantık (24/24). 45 kat p95 5.7 ms, yıkılmada 11.6 ms (post öncesi); post ile 24 katta p95 13.2 ms.
- Sızıntı: 8 oyun × yıkılma sonrası geometri 150–157 sabit, Rapier gövdeleri sabit (Opus).
- Chaos: üç hizalama kademesi + 6 tepki türü görüldü.
- Görsel QA: Neon-high (M2 HUD, R1 karşılaştırma) önerileri uygulandı.

## Bilinen eksikler
- **Çizim çağrısı kriteri aşılıyor:** 24 katta ~620 (sınır 400). AO geçişi sahneyi yeniden çiziyor; çözüm: oturan katları birleştirme / `?q=low`.
- Kıl payı (86–89) botta tetiklenmedi; elle denenmeli.
- Karakterler hâlâ basit prosedürel; ağaç/araba modelleri basit.
- Gemini görsel kotası doldu (yaklaşık 4.5 saat): sıva, akıntı maskesi ve bulut dokuları üretilemedi.

## Onay bekleyenler
- CC0 varlık indirme (Poly Haven HDRI ve dokular, Quaternius karakter ve ağaç, Kenney araba). Liste: `docs/varlik-arastirma.md`.
- Oyun adı ("Amasyalı Müteahhit: Toz Koparan"), kendi varlıklarımızın lisansı, push / GitHub Pages.

## Kullanıcının denemesi gerekenler
1. `npm run dev` → http://localhost:5180: yeni görünüm (dağlar, dükkânlar, şantiye) beğenildi mi?
2. Bir bina yıkılana kadar oyna: Rapier'li devrilme ve moloz tatmin edici mi?
3. Alttaki hizalama metresi ve Jilet Serisi heyecan veriyor mu?
4. Zayıf bir cihazda kasma varsa `?q=low` ile dene (son işleme kapalı).

## Sıradaki adım
Onay gelirse CC0 karakter/ağaç/HDRI entegrasyonu; gelmezse Blender'da karakterler (konsept: `qa/gen/konsept/karakter-*.png`), sonra performans (kat birleştirme) ve M4.
