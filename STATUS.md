# STATUS — 2026-12-13

## Güncel hedef
Yer tutucu prototip hazır. Kullanıcı oynayıp onaylarsa sıradaki adım: Blender modelleri (kat, vinç, karakterler).

## Bitenler
- Ön deneme: Node 26, Vite 8, Three r187, Vitest çalışıyor; agy modelleri listede; Blender 5.3 MCP bağlı (ücretli üreticiler kapalı).
- SPEC.md yazıldı; Carbon eleştirisi uygulandı (`docs/spec-elestiri.md`).
- Oynanabilir döngü: sallanan vinç → bırak → iniş sınıflandırma (kusursuz / yerleşti / kaçtı), ağırlık merkezi yıkılması, esneme, rüzgâr, 3 can.
- Mahalleli tepkileri: teyze, dayı, genç; 5 tür + yıkılma; çizgi roman balonu; aynı replik art arda gelmez.
- Toz parçacıkları, dalgalanan çamaşır/perde, sallanan saksı, kamera sarsıntısı, hedef gölgesi.
- Manzara: sokak, arabalar, ağaçlar, komşu binalar → kuşlar (~8. kat) → bulutlar → gün batımı (30. kat).
- WebAudio sesleri: gümleme, alkış, düşüş, gıcırtı, pencere "tak"ı, çöküş.

## Son test sonuçları (kanıt)
- `npm test`: 20/20 geçti (Opus). `npm run build`: 0 uyarı, 0 hata.
- Bot `?bot=1`: 60 s'de 31 kat, 0 kaçırma, ortalama FPS 144 (1536×720, Chrome), konsol hatası yok (Opus).
- Bot `?bot=1&chaos=1`: 30 s'de 5 tepki türünün hepsi tetiklendi (kusursuz 1, sert 2, toz 2, sallantı 4, kaçırma 1).
- 10 hızlı yeniden başlatma + sekme gizleme: mantık = sahne kat sayısı, gizliyken donuyor, hata yok.
- Mobil 390×844 (iframe): bina, kanca, balon, HUD ekranda.
- Görsel QA (Neon-high, `qa/neon-gorsel.md`): hedef ipucu eksikti → eklendi; "KUSURSUZ" yazısı katı kapatıyordu → alta alındı.
- Lisans: tek bağımlılık three (MIT); `license-checker`daki "UNLICENSED" bizim private kök paketimiz.

## Bilinen eksikler
- Enkaz katlar birbirinin ve binanın içinden geçebilir; yere düşen kat basitçe yan yatar.
- Çok yükseklerde (30+) ufuk çizgisi düz ve boş görünüyor.
- Toz bulutu bazen konuşan karakterin önüne geçiyor.
- Gerçek bir telefonda dokunmatik test yapılmadı.

## Onay bekleyenler
- Prototip onayı → Blender'da final modeller (kat, vinç, 3 karakter).
- Kendi varlıklarımızın lisansı (öneri: CC BY 4.0 ya da "tüm hakları saklı").
- GitHub'a push / GitHub Pages'te yayın (asawet/oyunlar).

## Kullanıcının denemesi gerekenler
1. `npm run dev` → http://localhost:5180 → kendin oyna: zamanlama adil mi, kusursuz kolay mı/zor mu?
2. Bilerek kayık koy: dayı, teyze ve gencin tepkileri komik mi? Replikler sana uygun mu?
3. 10 kattan sonra sallantı ve rüzgâr hissi yeterli mi, fazla mı?
4. Ses (sağ üstteki düğme) rahatsız edici mi?
5. Telefonda aç (aynı ağdan `npm run dev -- --host`) ve dokunarak oyna.

## Sıradaki adım
Onaydan sonra: Blender'da prefabrik kat modeli (`blender-director` → `export-pipeline`), `.glb` olarak `public/models/`; ardından karakterler.
