# Kararlar

- 2026-12-13 — Tür: kule dizme, platform: tarayıcı, görünüm: 3D — kullanıcı seçti — (reddedilen: inşaat simülasyonu, fizik bulmacası; Godot/Unity; 2D)
- 2026-12-13 — Konsept kaynağı `docs/konsept.md` (kullanıcının MD'si), Three.js + Blender kullanılacak — kullanıcı istedi
- 2026-12-13 — Fizik: kendi deterministik modelimiz (ağırlık merkezi + tek açılı yay-sönüm esneme) — test edilebilir, ayarlanabilir, kule dizmede gerçek rijit cisim kaotik ve haksız olur — (reddedilen: Rapier)
- 2026-12-13 — Oyun yerçekimi g=20 m/s², düşüş 5–9 m, sert düşüş eşiği 17.5 m/s — Carbon eleştirisi: 9.8 ile sert eşiğe ulaşılamıyordu
- 2026-12-13 — Esneme darbesi 0.0015·dx·hız (sqrt bölücüsü kaldırıldı) — ilk ayar 2 katta yıkıyordu; yüksek bina daha çok sallanmalı
- 2026-12-13 — Bükülme ölçeği = max(30 m, bina yüksekliği) — tepe kayması menzil dışına çıkmasın (Carbon)
- 2026-12-13 — Kusursuz iniş esneme hızını yarıya indirir — eğik binayı düzeltmenin ödüllü yolu, ölüm sarmalını kırar (Carbon)
- 2026-12-13 — Düşen kat, kancanın yatay hızının %25'ini alır — tam hız tahmin edilemez/haksız oluyordu
- 2026-12-13 — Tepki önceliği: yıkılma > sallantı > kaçırma = sert > toz > kusursuz; kusursuz + sert inişte övgü gelir — ödül hissi
- 2026-12-13 — Karakterler 1.5× ölçek, en üstten 1–3 kat aşağıda; kamera dikey ve yatay ihtiyaca göre mesafe alır — karakter, balon ve kanca aynı karede kalsın
- 2026-12-13 — Ses: WebAudio sentezi, dosya yok — lisans derdi yok, sıfır bütçe
- 2026-12-13 — Yer tutucu önce: final Blender modelleri kullanıcı prototipi onaylayınca — orkestrasyon kuralı
- 2026-12-13 — Kod lisansı MIT (`LICENSE`) — kendi varlıklarımızın lisansı kullanıcıya soruldu (bekliyor)
- 2026-12-13 — Asılı katın altında hedef gölgesi (tam hizada yeşil) — Neon görsel QA: hizalama ipucu yoktu; yatay sürüklenme gösterilmez, beceri payı kalır
