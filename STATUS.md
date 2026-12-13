# STATUS — 2026-12-13

## Güncel hedef
Gerçekçilik turu. M1–M3 ✓, R1–R4 ✓. Sıradaki: kat birleştirme (çizim çağrısı), sonra M4 meta.

## Bitenler
- M2 hizalama: metre, Jilet Serisi, lazer, hit-stop, kıl payı. M3 Rapier yıkılma.
- R1–R3: son işleme, eskime shader'ı, Amasya panoraması, şantiye, dükkânlı zemin katlar, çatı kalabalığı.
- **R4 CC0 varlıklar** (kullanıcı onayıyla indirildi, lisanslar doğrulandı):
  - HDRI ortam ışığı (Poly Haven);
  - Kenney arabaları: instanced trafik + ~170 park etmiş araç, shader ile gerçekçi renk, basık oran;
  - Quaternius karakterleri: dayı (ekose gömlek, kır saç-sakal), teyze (yemeni, hırka, çiçekli etek), genç (kapüşonlu, kot);
  - pencereden sarkan karakterler artık iskeletli ve animasyonlu (dans, şaşırma, konuşma);
  - sokak hayatı: bariyerde izleyenler, kaldırımda yürüyenler, parkta bankta çay; olaylara tepki;
  - park çalıları ve çiçekler (Quaternius Nature).

## Son test sonuçları (kanıt)
- `npm test` 24/24, `npm run build` 0 uyarı; lisans: MIT/Apache/ISC/Zlib (Opus).
- Bot `simulate(60)`: 27 kat, 0 kaçırma, seri ×2.2; p95 4.6 ms (Opus).
- Çizim çağrısı: 3 katta 386 (önce 399), 27 katta 622; kat meshleri ~%90'ını oluşturuyor.
- Sızıntı: 4 oyun × yıkılma, geometri 184–189 sabit; konsol hatası yok.
- Sokak tepkisi: yıkılma → Hit_Chest → Crouch → idle; mükemmel → dans → idle (Opus).
- Görsel QA, Neon-high iki tur (`qa/r4-sahne.jpg`, `qa/r4-sokak.jpg`):
  - 1. tur: ağaçlar ve pastel arabalar "oyuncak" → ağaçlar geri alındı, arabalar yeniden boyandı;
  - 2. tur: Jump pozu, beyaz kaldırım → düzeltildi.

## Bilinen eksikler
- **Çizim çağrısı:** 27 katta 622 (sınır 400). Çözüm: oturan katları tek mesh'e birleştirme.
- Bazı dükkân tabelaları aynalı görünüyor ("FIRIN" → ters), `city.js` UV'si (R1'den kalma).
- Kenney arabaları yakında hâlâ stilize (camlar düz).
- Koni ve bariyerlerde temas gölgesi zayıf.
- Kıl payı (86–89) botta tetiklenmedi; elle denenmeli.
- İndirme boyutu: yaklaşık 6 MB yeni model + HDR. Meshopt sıkıştırma ile yarıya inebilir.
- Karakter paketi 129 MB indi (tahmin 5–15 MB'tı); yalnız `qa/indirilen/` altında, oyuna 0.7 MB'lık GLB'ler girdi.

## Onay bekleyenler
- Oyun adı ("Amasyalı Müteahhit: Toz Koparan"), kendi varlıklarımızın lisansı, push / GitHub Pages.

## Kullanıcının denemesi gerekenler
1. `npm run dev` → http://localhost:5180: pencereden sarkan dayı/teyze/genç ve bariyerdeki izleyiciler hoşuna gitti mi?
2. Mükemmel koyunca izleyiciler dans ediyor, bina yıkılınca irkilip çömeliyor. Zamanlama iyi mi?
3. Araba renkleri ve trafik yoğunluğu gerçekçi mi?
4. Zayıf cihazda kasma varsa `?q=low` dene.

## Sıradaki adım
Oturan katları birleştir (çizim çağrısı ≤400), tabela UV'si, GLB meshopt sıkıştırma; sonra M4 (ekonomi, harita menü, yükseltmeler).
